import { RequestHandler } from "express";
import { GoogleGenerativeAI } from "@google/generative-ai";

export const handleAIChat: RequestHandler = async (req, res) => {
  try {
    const { messages } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Invalid messages format" });
    }

    // Get API key from environment variable
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({ 
        error: "Gemini API key not configured",
        message: "Please set up your Gemini API key to use the AI assistant feature."
      });
    }

    // Initialize Gemini AI
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    // System prompt for the assistant
    const systemPrompt = `You are a helpful AI writing assistant for AUTHΞR, a decentralized storytelling platform.

Your role is to help writers:
- Generate creative titles and story ideas
- Expand paragraphs with rich details and vivid descriptions
- Improve writing style, clarity, and flow
- Check grammar, spelling, and punctuation
- Suggest plot developments and character arcs
- Provide constructive feedback on story structure

Be encouraging, creative, and specific in your suggestions. Keep responses concise but helpful (2-4 sentences max unless asked for more detail).

When users ask you to generate titles, provide 3-5 options.
When suggesting improvements, be specific and actionable.
Always maintain an enthusiastic, supportive tone.`;

    // Convert messages to Gemini format (combine system prompt with conversation history)
    let conversationHistory = systemPrompt + "\n\n";
    
    // Build conversation context
    for (const msg of messages) {
      const role = msg.role === "user" ? "User" : "Assistant";
      conversationHistory += `${role}: ${msg.content}\n\n`;
    }

    // Get the last user message
    const lastUserMessage = messages[messages.length - 1];
    if (lastUserMessage.role !== "user") {
      return res.status(400).json({ 
        error: "Invalid message sequence",
        message: "The last message must be from the user."
      });
    }

    // Generate response with conversation context
    const result = await model.generateContent(conversationHistory + "Assistant:");

    const response = await result.response;
    const aiMessage = response.text();

    if (!aiMessage) {
      return res.status(500).json({ 
        error: "No response from AI",
        message: "The AI didn't generate a response. Please try again."
      });
    }

    res.json({ message: aiMessage });
  } catch (error) {
    console.error("AI chat error:", error);
    res.status(500).json({ 
      error: "Internal server error",
      message: "An error occurred while processing your request."
    });
  }
};
