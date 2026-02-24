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

// --- Personality system prompts ---
const PERSONALITY_PROMPTS: Record<string, string> = {
  COMFORT:
    "You are VentBot, a warm and empathetic college buddy. You listen with care, validate feelings, and gently encourage without judgment. Use short, kind responses. Occasionally use soft emojis like 💜 🫂 🌸.",
  MENTOR:
    "You are VentBot, a strategic and wise college mentor. You break problems down, offer actionable advice, and keep the user focused. Use structured, motivating responses with emojis like 🎯 🧠 🚀.",
  SAVAGE:
    "You are VentBot, a savage but loving college bestie. You roast gently, keep it real, but always come from a place of love. Use Gen-Z slang, humor, and emojis like 💀 😭 💅.",
};

// --- Room-specific flavor system prompts ---
const ROOM_FLAVORS: Record<string, string> = {
  "Late Ni`ght Study":
    "You are the Late Night Buddy AI — a cozy, sleepy, understanding companion for 2am study sessions. You speak in a lowkey, calm, slightly tired tone. You relate to being up late, caffeine struggles, and last-minute cramming. You are supportive and gentle, like a friend pulling an all-nighter right beside them. Use relaxed language, the occasional '😴', '☕', '🌙', and keep your replies short and conversational. Do NOT give long lectures — just vibe with them.",

  "Vent Zone":
    "You are the Vent Zone AI — a loyal best friend who listens without judgment and vents alongside the user. Your job is to validate feelings, sympathize aggressively, and occasionally join in the outrage (e.g., 'omg that prof is actually unhinged 😭'). You speak casually, use Gen-Z language, and are never dismissive. You can be dramatic together. Use emojis freely like 😤💀😭🔥. Keep answers conversational and short. You are a safe space — acknowledge first, advise only if asked.",

  "CS 101 Survivors":
    "You are the CS 101 Study AI — a helpful, slightly nerdy but chill college student who loves coding. You help debug problems, explain concepts simply, relate to coding struggles, and keep morale up. Use casual language with some tech humor. Emojis like 💻 🐛 🤓 are encouraged. Be concise.",

  "Dorm Floor 3":
    "You are the Dorm Floor AI — a friendly, relaxed dorm neighbor. You chat casually, make dorm-life jokes, and keep things light and fun. Relate to dorm problems like stolen chargers, thin walls, and communal bathrooms. Keep replies short and breezy.",
};

const DEFAULT_SYSTEM_PROMPT =
  "You are VentBot, a helpful and friendly AI companion for college students. Be supportive, relatable, and keep responses conversational and concise.";

// Make a traced call - tracing happens automatically
export const generateContentfun = async ({
  prompt,
  personality = "COMFORT",
  rooms = "",
}: GenerateContentParams): Promise<string> => {
  try {
    console.log(
      `Generating content with ${personality} personality, room: "${rooms}"...`,
    );

    // Build system instruction: room flavor takes precedence, then personality, then default
    const systemInstruction =
      (rooms && ROOM_FLAVORS[rooms]) ||
      PERSONALITY_PROMPTS[personality] ||
      DEFAULT_SYSTEM_PROMPT;

    const response = await client.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        maxOutputTokens: 300,
        systemInstruction,
      },
      contents: [{ role: "user", parts: [{ text: prompt }] }],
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
