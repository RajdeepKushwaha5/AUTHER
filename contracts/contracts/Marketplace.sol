// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/IERC721.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "./StoryNFT.sol";
import "./AuthToken.sol";

/**
 * @title Marketplace
 * @dev NFT marketplace for buying, selling, and bidding on Story NFTs
 * Features:
 * - List NFTs for sale
 * - Make and accept bids
 * - Automatic royalty distribution
 * - Platform fee collection
 */
contract Marketplace is ReentrancyGuard, Ownable {
    
    StoryNFT public storyNFT;
    AuthToken public authToken;
    
    // Platform fee (basis points, e.g., 200 = 2%)
    uint256 public platformFee = 200;
    address public feeRecipient;
    
    uint256 public listingCount;
    
    struct Listing {
        uint256 listingId;
        uint256 tokenId;
        address seller;
        uint256 price;
        bool isActive;
    }
    
    struct Bid {
        uint256 bidId;
        uint256 listingId;
        address bidder;
        uint256 amount;
        bool isActive;
    }
    
    mapping(uint256 => Listing) public listings;
    mapping(uint256 => Bid[]) public listingBids;
    mapping(uint256 => bool) public isTokenListed;
    
    event Listed(
        uint256 indexed listingId,
        uint256 indexed tokenId,
        address indexed seller,
        uint256 price
    );
    
    event BidPlaced(
        uint256 indexed listingId,
        uint256 indexed bidId,
        address indexed bidder,
        uint256 amount
    );
    
    event Sold(
        uint256 indexed listingId,
        uint256 indexed tokenId,
        address seller,
        address buyer,
        uint256 price
    );
    
    event ListingCancelled(uint256 indexed listingId);
    
    constructor(
        address _storyNFT,
        address _authToken,
        address _feeRecipient
    ) Ownable(msg.sender) {
        require(_storyNFT != address(0), "Invalid NFT address");
        require(_authToken != address(0), "Invalid token address");
        require(_feeRecipient != address(0), "Invalid fee recipient");
        
        storyNFT = StoryNFT(_storyNFT);
        authToken = AuthToken(_authToken);
        feeRecipient = _feeRecipient;
    }
    
    /**
     * @dev List an NFT for sale
     */
    function listNFT(uint256 tokenId, uint256 price) external nonReentrant {
        require(price > 0, "Price must be greater than 0");
        require(storyNFT.ownerOf(tokenId) == msg.sender, "Not token owner");
        require(!isTokenListed[tokenId], "Token already listed");
        require(
            storyNFT.getApproved(tokenId) == address(this) ||
            storyNFT.isApprovedForAll(msg.sender, address(this)),
            "Marketplace not approved"
        );
        
        listingCount++;
        uint256 listingId = listingCount;
        
        listings[listingId] = Listing({
            listingId: listingId,
            tokenId: tokenId,
            seller: msg.sender,
            price: price,
            isActive: true
        });
        
        isTokenListed[tokenId] = true;
        
        emit Listed(listingId, tokenId, msg.sender, price);
    }
    
    /**
     * @dev Buy an NFT directly
     */
    function buyNFT(uint256 listingId) external nonReentrant {
        Listing storage listing = listings[listingId];
        
        require(listing.isActive, "Listing not active");
        require(msg.sender != listing.seller, "Cannot buy your own NFT");
        
        // Transfer tokens from buyer to this contract
        require(
            authToken.transferFrom(msg.sender, address(this), listing.price),
            "Token transfer failed"
        );
        
        // Calculate fees and royalties
        (uint256 sellerAmount, uint256 royaltyAmount, uint256 feeAmount) = 
            _calculatePayments(listing.tokenId, listing.price);
        
        // Get royalty info
        (address royaltyReceiver, ) = storyNFT.royaltyInfo(listing.tokenId, listing.price);
        
        // Distribute payments
        if (royaltyAmount > 0 && royaltyReceiver != address(0)) {
            authToken.transfer(royaltyReceiver, royaltyAmount);
        }
        if (feeAmount > 0) {
            authToken.transfer(feeRecipient, feeAmount);
        }
        authToken.transfer(listing.seller, sellerAmount);
        
        // Transfer NFT
        storyNFT.safeTransferFrom(listing.seller, msg.sender, listing.tokenId);
        
        // Update listing
        listing.isActive = false;
        isTokenListed[listing.tokenId] = false;
        
        emit Sold(listingId, listing.tokenId, listing.seller, msg.sender, listing.price);
    }
    
    /**
     * @dev Place a bid on a listing
     */
    function placeBid(uint256 listingId, uint256 amount) external nonReentrant {
        Listing storage listing = listings[listingId];
        
        require(listing.isActive, "Listing not active");
        require(msg.sender != listing.seller, "Cannot bid on your own NFT");
        require(amount > 0, "Bid must be greater than 0");
        
        // Transfer bid amount to escrow
        require(
            authToken.transferFrom(msg.sender, address(this), amount),
            "Token transfer failed"
        );
        
        uint256 bidId = listingBids[listingId].length;
        
        listingBids[listingId].push(Bid({
            bidId: bidId,
            listingId: listingId,
            bidder: msg.sender,
            amount: amount,
            isActive: true
        }));
        
        emit BidPlaced(listingId, bidId, msg.sender, amount);
    }
    
    /**
     * @dev Accept a bid
     */
    function acceptBid(uint256 listingId, uint256 bidId) external nonReentrant {
        Listing storage listing = listings[listingId];
        
        require(listing.isActive, "Listing not active");
        require(listing.seller == msg.sender, "Not listing owner");
        
        Bid storage bid = listingBids[listingId][bidId];
        require(bid.isActive, "Bid not active");
        
        // Calculate payments
        (uint256 sellerAmount, uint256 royaltyAmount, uint256 feeAmount) = 
            _calculatePayments(listing.tokenId, bid.amount);
        
        // Get royalty info
        (address royaltyReceiver, ) = storyNFT.royaltyInfo(listing.tokenId, bid.amount);
        
        // Distribute payments (funds already in contract from bid)
        if (royaltyAmount > 0 && royaltyReceiver != address(0)) {
            authToken.transfer(royaltyReceiver, royaltyAmount);
        }
        if (feeAmount > 0) {
            authToken.transfer(feeRecipient, feeAmount);
        }
        authToken.transfer(listing.seller, sellerAmount);
        
        // Transfer NFT
        storyNFT.safeTransferFrom(listing.seller, bid.bidder, listing.tokenId);
        
        // Update states
        listing.isActive = false;
        isTokenListed[listing.tokenId] = false;
        bid.isActive = false;
        
        // Refund other bids
        _refundOtherBids(listingId, bidId);
        
        emit Sold(listingId, listing.tokenId, listing.seller, bid.bidder, bid.amount);
    }
    
    /**
     * @dev Cancel a listing
     */
    function cancelListing(uint256 listingId) external {
        Listing storage listing = listings[listingId];
        
        require(listing.isActive, "Listing not active");
        require(listing.seller == msg.sender, "Not listing owner");
        
        listing.isActive = false;
        isTokenListed[listing.tokenId] = false;
        
        // Refund all bids
        _refundAllBids(listingId);
        
        emit ListingCancelled(listingId);
    }
    
    /**
     * @dev Calculate payment distribution
     */
    function _calculatePayments(uint256 tokenId, uint256 price) 
        internal 
        view 
        returns (uint256 sellerAmount, uint256 royaltyAmount, uint256 feeAmount) 
    {
        // Platform fee
        feeAmount = (price * platformFee) / 10000;
        
        // Royalty
        (, uint256 royalty) = storyNFT.royaltyInfo(tokenId, price);
        royaltyAmount = royalty;
        
        // Seller amount
        sellerAmount = price - feeAmount - royaltyAmount;
    }
    
    /**
     * @dev Refund bids except the accepted one
     */
    function _refundOtherBids(uint256 listingId, uint256 acceptedBidId) internal {
        Bid[] storage bids = listingBids[listingId];
        
        for (uint256 i = 0; i < bids.length; i++) {
            if (i != acceptedBidId && bids[i].isActive) {
                authToken.transfer(bids[i].bidder, bids[i].amount);
                bids[i].isActive = false;
            }
        }
    }
    
    /**
     * @dev Refund all bids
     */
    function _refundAllBids(uint256 listingId) internal {
        Bid[] storage bids = listingBids[listingId];
        
        for (uint256 i = 0; i < bids.length; i++) {
            if (bids[i].isActive) {
                authToken.transfer(bids[i].bidder, bids[i].amount);
                bids[i].isActive = false;
            }
        }
    }
    
    /**
     * @dev Update platform fee (only owner)
     */
    function setPlatformFee(uint256 newFee) external onlyOwner {
        require(newFee <= 1000, "Fee cannot exceed 10%");
        platformFee = newFee;
    }
    
    /**
     * @dev Update fee recipient (only owner)
     */
    function setFeeRecipient(address newRecipient) external onlyOwner {
        require(newRecipient != address(0), "Invalid address");
        feeRecipient = newRecipient;
    }
    
    /**
     * @dev Get all bids for a listing
     */
    function getListingBids(uint256 listingId) external view returns (Bid[] memory) {
        return listingBids[listingId];
    }
}
