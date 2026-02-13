// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title AuthToken
 * @dev $AUTHΞ - The native utility token for the AUTHΞR platform
 * Features:
 * - Tipping and rewarding authors
 * - Staking for supporting creators
 * - Governance voting power
 * - NFT marketplace transactions
 */
contract AuthToken is ERC20, ERC20Burnable, Ownable {
    
    // Maximum supply: 1 billion tokens
    uint256 public constant MAX_SUPPLY = 1_000_000_000 * 10**18;
    
    // Reward distribution contract address
    address public rewardDistributor;
    
    // Treasury address for platform operations
    address public treasury;
    
    event RewardDistributorSet(address indexed distributor);
    event TreasurySet(address indexed treasury);
    event TokensRewarded(address indexed recipient, uint256 amount, string reason);
    
    constructor(address _treasury) ERC20("AUTHER Token", "AUTH") Ownable(msg.sender) {
        require(_treasury != address(0), "Invalid treasury address");
        treasury = _treasury;
        
        // Mint initial supply to treasury
        _mint(_treasury, MAX_SUPPLY);
    }
    
    /**
     * @dev Set the reward distributor contract address
     */
    function setRewardDistributor(address _rewardDistributor) external onlyOwner {
        require(_rewardDistributor != address(0), "Invalid address");
        rewardDistributor = _rewardDistributor;
        emit RewardDistributorSet(_rewardDistributor);
    }
    
    /**
     * @dev Set the treasury address
     */
    function setTreasury(address _treasury) external onlyOwner {
        require(_treasury != address(0), "Invalid address");
        treasury = _treasury;
        emit TreasurySet(_treasury);
    }
    
    /**
     * @dev Distribute rewards from treasury
     * Only callable by reward distributor
     */
    function distributeReward(
        address recipient,
        uint256 amount,
        string memory reason
    ) external {
        require(msg.sender == rewardDistributor, "Only distributor can reward");
        require(recipient != address(0), "Invalid recipient");
        require(amount > 0, "Amount must be greater than 0");
        
        _transfer(treasury, recipient, amount);
        emit TokensRewarded(recipient, amount, reason);
    }
    
    /**
     * @dev Get circulating supply (total supply - treasury balance)
     */
    function circulatingSupply() public view returns (uint256) {
        return totalSupply() - balanceOf(treasury);
    }
}
