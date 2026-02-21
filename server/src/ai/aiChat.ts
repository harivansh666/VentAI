import { GoogleGenAI } from "@google/genai";
import * as wrappers from "langsmith/wrappers";
import type { GenerateContentParams } from "../types/generateContentParams";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

const geminiClient = new GoogleGenAI({ apiKey: GEMINI_API_KEY as string });

// Wrap the Gemini client to enable LangSmith tracing
const client = wrappers.wrapSDK(geminiClient, {
  tags: ["gemini", "typescript"],
  metadata: {
    integration: "google-genai",
  },
});

// Make a traced call - tracing happens automatically
export const generateContentfun = async ({
  prompt,
  personality = "COMFORT",
  rooms = "",
}: GenerateContentParams): Promise<string> => {
  try {
    console.log(`Generating content with ${personality} personality...`);

    const response = await client.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        maxOutputTokens: 1000,
      },
      contents: [prompt, rooms],
    });

    const text = response.text;
    if (!text) {
      throw new Error("AI response text is empty or undefined");
    }

    return text;
  } catch (error) {
    console.error("Error generating content:", error);
    throw error;
  }
};
