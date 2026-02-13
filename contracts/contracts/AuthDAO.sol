// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "./AuthToken.sol";

/**
 * @title AuthDAO
 * @dev Decentralized Autonomous Organization for AUTHΞR platform governance
 * Token holders can create and vote on proposals
 */
contract AuthDAO is Ownable {
    
    AuthToken public authToken;
    
    // Minimum tokens required to create a proposal
    uint256 public proposalThreshold = 10_000 * 10**18; // 10,000 AUTH
    
    // Voting period duration
    uint256 public votingPeriod = 7 days;
    
    // Quorum percentage (basis points)
    uint256 public quorumPercent = 1000; // 10%
    
    uint256 public proposalCount;
    
    enum ProposalStatus { Active, Passed, Rejected, Executed, Cancelled }
    
    struct Proposal {
        uint256 id;
        address proposer;
        string title;
        string description;
        uint256 votesFor;
        uint256 votesAgainst;
        uint256 createdAt;
        uint256 votingEndsAt;
        ProposalStatus status;
        bool executed;
    }
    
    mapping(uint256 => Proposal) public proposals;
    mapping(uint256 => mapping(address => bool)) public hasVoted;
    mapping(uint256 => mapping(address => uint256)) public votingPower;
    
    event ProposalCreated(
        uint256 indexed proposalId,
        address indexed proposer,
        string title,
        string description
    );
    
    event VoteCast(
        uint256 indexed proposalId,
        address indexed voter,
        bool support,
        uint256 votingPower
    );
    
    event ProposalExecuted(uint256 indexed proposalId);
    event ProposalCancelled(uint256 indexed proposalId);
    
    constructor(address _authToken) Ownable(msg.sender) {
        require(_authToken != address(0), "Invalid token address");
        authToken = AuthToken(_authToken);
    }
    
    /**
     * @dev Create a new proposal
     */
    function createProposal(
        string memory title,
        string memory description
    ) external returns (uint256) {
        uint256 balance = authToken.balanceOf(msg.sender);
        require(balance >= proposalThreshold, "Insufficient tokens to propose");
        
        proposalCount++;
        uint256 proposalId = proposalCount;
        
        proposals[proposalId] = Proposal({
            id: proposalId,
            proposer: msg.sender,
            title: title,
            description: description,
            votesFor: 0,
            votesAgainst: 0,
            createdAt: block.timestamp,
            votingEndsAt: block.timestamp + votingPeriod,
            status: ProposalStatus.Active,
            executed: false
        });
        
        emit ProposalCreated(proposalId, msg.sender, title, description);
        
        return proposalId;
    }
    
    /**
     * @dev Cast a vote on a proposal
     */
    function vote(uint256 proposalId, bool support) external {
        Proposal storage proposal = proposals[proposalId];
        
        require(proposal.id != 0, "Proposal does not exist");
        require(block.timestamp < proposal.votingEndsAt, "Voting period ended");
        require(!hasVoted[proposalId][msg.sender], "Already voted");
        
        uint256 voterPower = authToken.balanceOf(msg.sender);
        require(voterPower > 0, "No voting power");
        
        hasVoted[proposalId][msg.sender] = true;
        votingPower[proposalId][msg.sender] = voterPower;
        
        if (support) {
            proposal.votesFor += voterPower;
        } else {
            proposal.votesAgainst += voterPower;
        }
        
        emit VoteCast(proposalId, msg.sender, support, voterPower);
    }
    
    /**
     * @dev Finalize a proposal after voting period
     */
    function finalizeProposal(uint256 proposalId) external {
        Proposal storage proposal = proposals[proposalId];
        
        require(proposal.id != 0, "Proposal does not exist");
        require(block.timestamp >= proposal.votingEndsAt, "Voting period not ended");
        require(proposal.status == ProposalStatus.Active, "Proposal already finalized");
        
        uint256 totalVotes = proposal.votesFor + proposal.votesAgainst;
        uint256 requiredQuorum = (authToken.circulatingSupply() * quorumPercent) / 10000;
        
        if (totalVotes >= requiredQuorum && proposal.votesFor > proposal.votesAgainst) {
            proposal.status = ProposalStatus.Passed;
        } else {
            proposal.status = ProposalStatus.Rejected;
        }
    }
    
    /**
     * @dev Execute a passed proposal (only owner for now)
     */
    function executeProposal(uint256 proposalId) external onlyOwner {
        Proposal storage proposal = proposals[proposalId];
        
        require(proposal.status == ProposalStatus.Passed, "Proposal not passed");
        require(!proposal.executed, "Proposal already executed");
        
        proposal.executed = true;
        proposal.status = ProposalStatus.Executed;
        
        emit ProposalExecuted(proposalId);
    }
    
    /**
     * @dev Cancel a proposal (only proposer or owner)
     */
    function cancelProposal(uint256 proposalId) external {
        Proposal storage proposal = proposals[proposalId];
        
        require(
            msg.sender == proposal.proposer || msg.sender == owner(),
            "Not authorized"
        );
        require(proposal.status == ProposalStatus.Active, "Cannot cancel");
        
        proposal.status = ProposalStatus.Cancelled;
        
        emit ProposalCancelled(proposalId);
    }
    
    /**
     * @dev Update governance parameters (only owner)
     */
    function setProposalThreshold(uint256 newThreshold) external onlyOwner {
        proposalThreshold = newThreshold;
    }
    
    function setVotingPeriod(uint256 newPeriod) external onlyOwner {
        votingPeriod = newPeriod;
    }
    
    function setQuorumPercent(uint256 newQuorum) external onlyOwner {
        require(newQuorum > 0 && newQuorum <= 10000, "Invalid quorum");
        quorumPercent = newQuorum;
    }
    
    /**
     * @dev Get proposal details
     */
    function getProposal(uint256 proposalId) external view returns (Proposal memory) {
        return proposals[proposalId];
    }
}
