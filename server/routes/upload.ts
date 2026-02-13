import { RequestHandler } from "express";
import prisma from "../lib/prisma";

/**
 * POST /api/upload
 * Upload image (avatar or cover) - expects base64 data
 */
export const uploadImage: RequestHandler = async (req, res) => {
  try {
    const { userId } = req.auth;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const { image, type } = req.body; // type: 'avatar' | 'cover'

    if (!image) {
      return res.status(400).json({ error: "No image provided" });
    }

    // For now, we'll store the base64 image directly
    // In production, you'd upload to a service like Pinata/IPFS, Cloudinary, or S3
    
    // Validate base64 format
    if (!image.startsWith('data:image/')) {
      return res.status(400).json({ error: "Invalid image format" });
    }

    // Check file size (max 5MB for base64)
    const sizeInBytes = (image.length * 3) / 4;
    const sizeInMB = sizeInBytes / (1024 * 1024);
    
    if (sizeInMB > 5) {
      return res.status(400).json({ error: "Image size must be less than 5MB" });
    }

    // Return the image URL (in this case, the base64 data itself)
    // In production, this would be a URL from your storage service
    const imageUrl = image;

    res.json({ 
      url: imageUrl,
      message: "Image uploaded successfully" 
    });
  } catch (error) {
    console.error("Error uploading image:", error);
    res.status(500).json({ error: "Failed to upload image" });
  }
};
