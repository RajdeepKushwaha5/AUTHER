// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "./AuthToken.sol";

/**
 * @title RewardDistribution
 * @dev Handles automatic reward distribution for user engagement
 * Rewards are distributed for:
 * - Story views and reads
 * - Claps and comments received
 * - NFT minting
 * - Staking participation
 */
contract RewardDistribution is Ownable {
    
    AuthToken public authToken;
    
    // Reward amounts (in wei, 18 decimals)
    uint256 public rewardPerView = 1 * 10**16;      // 0.01 AUTH per view
    uint256 public rewardPerRead = 5 * 10**16;      // 0.05 AUTH per full read
    uint256 public rewardPerClap = 2 * 10**16;      // 0.02 AUTH per clap
    uint256 public rewardPerComment = 1 * 10**17;   // 0.1 AUTH per comment
    uint256 public rewardPerMint = 10 * 10**18;     // 10 AUTH per NFT mint
    
    // Minimum balance required in treasury
    uint256 public minimumTreasuryBalance = 1_000_000 * 10**18; // 1M AUTH
    
    // Tracking to prevent double-rewards
    mapping(bytes32 => bool) public actionRewarded;
    
    // Authorized backend servers that can trigger rewards
    mapping(address => bool) public authorizedServers;
    
    event RewardDistributed(
        address indexed recipient,
        uint256 amount,
        string actionType,
        bytes32 actionId
    );
    
    event RewardAmountUpdated(string actionType, uint256 newAmount);
    event ServerAuthorized(address indexed server);
    event ServerRevoked(address indexed server);
    
    modifier onlyAuthorized() {
        require(
            authorizedServers[msg.sender] || msg.sender == owner(),
            "Not authorized"
        );
        _;
    }
    
    constructor(address _authToken) Ownable(msg.sender) {
        require(_authToken != address(0), "Invalid token address");
        authToken = AuthToken(_authToken);
    }
    
    /**
     * @dev Authorize a backend server to distribute rewards
     */
    function authorizeServer(address server) external onlyOwner {
        require(server != address(0), "Invalid address");
        authorizedServers[server] = true;
        emit ServerAuthorized(server);
    }
    
    /**
     * @dev Revoke server authorization
     */
    function revokeServer(address server) external onlyOwner {
        authorizedServers[server] = false;
        emit ServerRevoked(server);
    }
    
    /**
     * @dev Distribute reward for a specific action
     * @param recipient Address to receive reward
     * @param actionType Type of action ("VIEW", "READ", "CLAP", etc.)
     * @param actionId Unique identifier for the action
     */
    function distributeReward(
        address recipient,
        string memory actionType,
        bytes32 actionId
    ) external onlyAuthorized {
        require(recipient != address(0), "Invalid recipient");
        require(!actionRewarded[actionId], "Action already rewarded");
        
        uint256 rewardAmount = getRewardAmount(actionType);
        require(rewardAmount > 0, "Invalid action type");
        
        // Check treasury has enough balance
        uint256 treasuryBalance = authToken.balanceOf(authToken.treasury());
        require(
            treasuryBalance >= minimumTreasuryBalance + rewardAmount,
            "Insufficient treasury balance"
        );
        
        // Mark as rewarded
        actionRewarded[actionId] = true;
        
        // Distribute reward through token contract
        authToken.distributeReward(recipient, rewardAmount, actionType);
        
        emit RewardDistributed(recipient, rewardAmount, actionType, actionId);
    }
    
    /**
     * @dev Get reward amount for an action type
     */
    function getRewardAmount(string memory actionType) public view returns (uint256) {
        bytes32 actionHash = keccak256(abi.encodePacked(actionType));
        
        if (actionHash == keccak256(abi.encodePacked("VIEW"))) {
            return rewardPerView;
        } else if (actionHash == keccak256(abi.encodePacked("READ"))) {
            return rewardPerRead;
        } else if (actionHash == keccak256(abi.encodePacked("CLAP"))) {
            return rewardPerClap;
        } else if (actionHash == keccak256(abi.encodePacked("COMMENT"))) {
            return rewardPerComment;
        } else if (actionHash == keccak256(abi.encodePacked("MINT"))) {
            return rewardPerMint;
        }
        
        return 0;
    }
    
    /**
     * @dev Update reward amounts
     */
    function setRewardAmount(string memory actionType, uint256 newAmount) external onlyOwner {
        bytes32 actionHash = keccak256(abi.encodePacked(actionType));
        
        if (actionHash == keccak256(abi.encodePacked("VIEW"))) {
            rewardPerView = newAmount;
        } else if (actionHash == keccak256(abi.encodePacked("READ"))) {
            rewardPerRead = newAmount;
        } else if (actionHash == keccak256(abi.encodePacked("CLAP"))) {
            rewardPerClap = newAmount;
        } else if (actionHash == keccak256(abi.encodePacked("COMMENT"))) {
            rewardPerComment = newAmount;
        } else if (actionHash == keccak256(abi.encodePacked("MINT"))) {
            rewardPerMint = newAmount;
        } else {
            revert("Invalid action type");
        }
        
        emit RewardAmountUpdated(actionType, newAmount);
    }
    
    /**
     * @dev Update minimum treasury balance
     */
    function setMinimumTreasuryBalance(uint256 newMinimum) external onlyOwner {
        minimumTreasuryBalance = newMinimum;
    }
}
