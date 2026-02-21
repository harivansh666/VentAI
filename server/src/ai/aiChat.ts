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
export const generateContent = async ({
  prompt,
  personality = "COMFORT",
}: GenerateContentParams) => {
  console.log(`Generating content with ${personality} personality...`);

  const response = await client.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
  });
  console.log(response.text);
};
