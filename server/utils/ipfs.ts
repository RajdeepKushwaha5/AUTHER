import pinataSDK from "@pinata/sdk";
import FormData from "form-data";
import axios from "axios";

const pinata = new pinataSDK({
  pinataApiKey: process.env.PINATA_API_KEY!,
  pinataSecretApiKey: process.env.PINATA_SECRET_KEY!,
});

const PINATA_JWT = process.env.PINATA_JWT!;
const PINATA_GATEWAY = process.env.VITE_PINATA_GATEWAY || "https://gateway.pinata.cloud";

interface IPFSUploadResult {
  ipfsHash: string;
  url: string;
  size: number;
}

interface NFTMetadata {
  name: string;
  description: string;
  image: string;
  external_url?: string;
  attributes: Array<{
    trait_type: string;
    value: string | number;
  }>;
  properties: {
    author: string;
    authorAddress: string;
    publishedAt: string;
    contentHash: string;
    category?: string;
    tags?: string[];
    readTime?: number;
  };
}

/**
 * Upload text content to IPFS using Pinata
 */
export async function uploadTextToIPFS(
  content: string,
  filename: string = "content.txt"
): Promise<IPFSUploadResult> {
  try {
    const result = await pinata.pinJSONToIPFS(
      { content },
      {
        pinataMetadata: {
          name: filename,
        },
      }
    );

    return {
      ipfsHash: result.IpfsHash,
      url: `${PINATA_GATEWAY}/ipfs/${result.IpfsHash}`,
      size: result.PinSize,
    };
  } catch (error) {
    console.error("Error uploading text to IPFS:", error);
    throw new Error("Failed to upload content to IPFS");
  }
}

/**
 * Upload JSON metadata to IPFS
 */
export async function uploadMetadataToIPFS(
  metadata: NFTMetadata
): Promise<IPFSUploadResult> {
  try {
    const result = await pinata.pinJSONToIPFS(metadata, {
      pinataMetadata: {
        name: `${metadata.name} - Metadata`,
      },
    });

    return {
      ipfsHash: result.IpfsHash,
      url: `${PINATA_GATEWAY}/ipfs/${result.IpfsHash}`,
      size: result.PinSize,
    };
  } catch (error) {
    console.error("Error uploading metadata to IPFS:", error);
    throw new Error("Failed to upload metadata to IPFS");
  }
}

/**
 * Upload image file to IPFS (for cover images)
 */
export async function uploadImageToIPFS(
  imageBuffer: Buffer,
  filename: string
): Promise<IPFSUploadResult> {
  try {
    const formData = new FormData();
    formData.append("file", imageBuffer, filename);

    const response = await axios.post(
      "https://api.pinata.cloud/pinning/pinFileToIPFS",
      formData,
      {
        headers: {
          ...formData.getHeaders(),
          Authorization: `Bearer ${PINATA_JWT}`,
        },
      }
    );

    return {
      ipfsHash: response.data.IpfsHash,
      url: `${PINATA_GATEWAY}/ipfs/${response.data.IpfsHash}`,
      size: response.data.PinSize,
    };
  } catch (error) {
    console.error("Error uploading image to IPFS:", error);
    throw new Error("Failed to upload image to IPFS");
  }
}

/**
 * Generate NFT metadata for a story
 */
export function generateNFTMetadata(
  post: {
    title: string;
    excerpt?: string;
    content: string;
    coverImage?: string;
    slug: string;
    publishedAt?: Date;
    readTime: number;
    tags?: Array<{ tag: { name: string } }>;
  },
  author: {
    name?: string;
    username: string;
    wallet?: { address: string };
  },
  contentHash: string,
  coverImageHash?: string
): NFTMetadata {
  return {
    name: post.title,
    description: post.excerpt || `A story by ${author.name || author.username}`,
    image: coverImageHash
      ? `${PINATA_GATEWAY}/ipfs/${coverImageHash}`
      : post.coverImage || "",
    external_url: `https://auther.io/post/${post.slug}`,
    attributes: [
      {
        trait_type: "Author",
        value: author.name || author.username,
      },
      {
        trait_type: "Published Date",
        value: post.publishedAt?.toISOString() || new Date().toISOString(),
      },
      {
        trait_type: "Read Time",
        value: post.readTime,
      },
      {
        trait_type: "Word Count",
        value: post.content.split(/\s+/).length,
      },
    ],
    properties: {
      author: author.name || author.username,
      authorAddress: author.wallet?.address || "",
      publishedAt: post.publishedAt?.toISOString() || new Date().toISOString(),
      contentHash: contentHash,
      tags: post.tags?.map((t) => t.tag.name) || [],
      readTime: post.readTime,
    },
  };
}

/**
 * Upload complete story to IPFS (content + metadata)
 */
export async function uploadStoryToIPFS(
  post: {
    title: string;
    excerpt?: string;
    content: string;
    coverImage?: string;
    slug: string;
    publishedAt?: Date;
    readTime: number;
    tags?: Array<{ tag: { name: string } }>;
  },
  author: {
    name?: string;
    username: string;
    wallet?: { address: string };
  },
  coverImageBuffer?: Buffer
): Promise<{
  contentHash: string;
  metadataHash: string;
  coverImageHash?: string;
  metadataUrl: string;
}> {
  try {
    // 1. Upload content
    const contentResult = await uploadTextToIPFS(
      post.content,
      `${post.slug}-content.txt`
    );

    // 2. Upload cover image if provided
    let coverImageHash: string | undefined;
    if (coverImageBuffer) {
      const imageResult = await uploadImageToIPFS(
        coverImageBuffer,
        `${post.slug}-cover.jpg`
      );
      coverImageHash = imageResult.ipfsHash;
    }

    // 3. Generate and upload metadata
    const metadata = generateNFTMetadata(
      post,
      author,
      contentResult.ipfsHash,
      coverImageHash
    );

    const metadataResult = await uploadMetadataToIPFS(metadata);

    return {
      contentHash: contentResult.ipfsHash,
      metadataHash: metadataResult.ipfsHash,
      coverImageHash,
      metadataUrl: metadataResult.url,
    };
  } catch (error) {
    console.error("Error uploading story to IPFS:", error);
    throw new Error("Failed to upload story to IPFS");
  }
}

/**
 * Retrieve content from IPFS
 */
export async function getFromIPFS(ipfsHash: string): Promise<any> {
  try {
    const response = await axios.get(`${PINATA_GATEWAY}/ipfs/${ipfsHash}`);
    return response.data;
  } catch (error) {
    console.error("Error retrieving from IPFS:", error);
    throw new Error("Failed to retrieve content from IPFS");
  }
}

/**
 * Test Pinata connection
 */
export async function testPinataConnection(): Promise<boolean> {
  try {
    await pinata.testAuthentication();
    console.log("✅ Pinata connection successful");
    return true;
  } catch (error) {
    console.error("❌ Pinata connection failed:", error);
    return false;
  }
}
