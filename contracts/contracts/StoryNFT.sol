// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Royalty.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title StoryNFT
 * @dev NFT contract for AUTHΞR platform stories
 * Features:
 * - Proof of authorship with immutable IPFS references
 * - Automatic royalty distribution on secondary sales
 * - Support for collaborative ownership
 * - Metadata stored on IPFS
 */
contract StoryNFT is ERC721URIStorage, ERC721Royalty, Ownable {
    uint256 private _tokenIds;
    
    // Mapping from token ID to IPFS content hash
    mapping(uint256 => string) private _contentHashes;
    
    // Mapping from token ID to author wallet
    mapping(uint256 => address) private _authors;
    
    // Mapping from token ID to collaborators and their shares
    mapping(uint256 => Collaborator[]) private _collaborators;
    
    // Mapping from token ID to mint timestamp
    mapping(uint256 => uint256) private _mintTimestamps;
    
    struct Collaborator {
        address wallet;
        uint96 sharePercent; // Out of 10000 (100.00%)
        string role;
    }
    
    event StoryMinted(
        uint256 indexed tokenId,
        address indexed author,
        string contentHash,
        string metadataURI
    );
    
    event CollaboratorAdded(
        uint256 indexed tokenId,
        address indexed collaborator,
        uint96 sharePercent,
        string role
    );
    
    constructor() ERC721("AUTHER Story NFT", "AUTHSTORY") Ownable(msg.sender) {}
    
    /**
     * @dev Mint a new story NFT
     * @param to Address to receive the NFT
     * @param metadataURI IPFS URI for metadata
     * @param contentHash IPFS hash of the story content
     * @param royaltyRecipient Address to receive royalties
     * @param royaltyPercent Royalty percentage (basis points, e.g., 1000 = 10%)
     */
    function mintStory(
        address to,
        string memory metadataURI,
        string memory contentHash,
        address royaltyRecipient,
        uint96 royaltyPercent
    ) public returns (uint256) {
        _tokenIds++;
        uint256 newTokenId = _tokenIds;
        
        _safeMint(to, newTokenId);
        _setTokenURI(newTokenId, metadataURI);
        _setTokenRoyalty(newTokenId, royaltyRecipient, royaltyPercent);
        
        _contentHashes[newTokenId] = contentHash;
        _authors[newTokenId] = msg.sender;
        _mintTimestamps[newTokenId] = block.timestamp;
        
        emit StoryMinted(newTokenId, msg.sender, contentHash, metadataURI);
        
        return newTokenId;
    }
    
    /**
     * @dev Add a collaborator to a story NFT
     * @param tokenId The token ID
     * @param collaborator Address of the collaborator
     * @param sharePercent Their revenue share (out of 10000)
     * @param role Their role (e.g., "Co-Author", "Illustrator")
     */
    function addCollaborator(
        uint256 tokenId,
        address collaborator,
        uint96 sharePercent,
        string memory role
    ) public {
        require(ownerOf(tokenId) == msg.sender, "Only owner can add collaborators");
        require(collaborator != address(0), "Invalid collaborator address");
        require(sharePercent > 0 && sharePercent <= 10000, "Invalid share percent");
        
        _collaborators[tokenId].push(Collaborator({
            wallet: collaborator,
            sharePercent: sharePercent,
            role: role
        }));
        
        emit CollaboratorAdded(tokenId, collaborator, sharePercent, role);
    }
    
    /**
     * @dev Get content hash for a token
     */
    function getContentHash(uint256 tokenId) public view returns (string memory) {
        _requireOwned(tokenId);
        return _contentHashes[tokenId];
    }
    
    /**
     * @dev Get author of a token
     */
    function getAuthor(uint256 tokenId) public view returns (address) {
        _requireOwned(tokenId);
        return _authors[tokenId];
    }
    
    /**
     * @dev Get all collaborators for a token
     */
    function getCollaborators(uint256 tokenId) public view returns (Collaborator[] memory) {
        _requireOwned(tokenId);
        return _collaborators[tokenId];
    }
    
    /**
     * @dev Get mint timestamp
     */
    function getMintTimestamp(uint256 tokenId) public view returns (uint256) {
        _requireOwned(tokenId);
        return _mintTimestamps[tokenId];
    }
    
    /**
     * @dev Get total number of minted stories
     */
    function totalMinted() public view returns (uint256) {
        return _tokenIds;
    }
    
    // The following functions are overrides required by Solidity
    
    function tokenURI(uint256 tokenId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (string memory)
    {
        return super.tokenURI(tokenId);
    }
    
    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721URIStorage, ERC721Royalty)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}
