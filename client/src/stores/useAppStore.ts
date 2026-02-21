import { create } from "zustand";

export type Personality = "comfort" | "mentor" | "savage";

export interface Message {
  id: string;
  content: string;
  sender: "user" | "ai" | string;
  timestamp: Date;
  isAI?: boolean;
  personality?: Personality;
  status?: "sending" | "sent" | "failed";
}

export interface Room {
  id: string;
  name: string;
  emoji: string;
  members: number;
  unread: number;
  lastMessage?: string;
}

export interface MoodEntry {
  date: string;
  mood: number; // 1-5
  emoji: string;
}

interface AppState {
  // Auth
  nickname: string;
  avatar: string;
  isAuthenticated: boolean;
  setAuth: (nickname: string, avatar: string) => void;
  logout: () => void;

  // Personality
  personality: Personality;
  setPersonality: (p: Personality) => void;

  // Active view
  activeView: "ai-chat" | "room-chat" | "mood" | "friends-chat" | "meme-swipe";
  setActiveView: (
    v: "ai-chat" | "room-chat" | "mood" | "friends-chat" | "meme-swipe",
  ) => void;

  // Active room / friend
  activeRoomId: string | null;
  setActiveRoomId: (id: string | null) => void;
  activeFriendId: string | null;
  setActiveFriendId: (id: string | null) => void;

  // Typing
  isAITyping: boolean;
  setIsAITyping: (v: boolean) => void;

  // Sidebar
  sidebarOpen: boolean;
  setSidebarOpen: (v: boolean) => void;

  // Midnight mode
  isMidnight: boolean;
  checkMidnight: () => void;
}

const AVATARS = [
  "😎",
  "🤖",
  "👻",
  "🦊",
  "🐸",
  "🌸",
  "⚡",
  "🔥",
  "💀",
  "🎭",
  "🧠",
  "🌙",
  "🎯",
  "🫠",
  "🤡",
  "👽",
  "🦄",
  "🍄",
];

export const getRandomAvatar = () =>
  AVATARS[Math.floor(Math.random() * AVATARS.length)];

export const useAppStore = create<AppState>((set) => ({
  nickname: "",
  avatar: "",
  isAuthenticated: false,
  setAuth: (nickname, avatar) =>
    set({ nickname, avatar, isAuthenticated: true }),
  logout: () => set({ nickname: "", avatar: "", isAuthenticated: false }),

  personality: "comfort",
  setPersonality: (p) => set({ personality: p }),

  activeView: "ai-chat",
  setActiveView: (v) => set({ activeView: v }),

  activeRoomId: null,
  setActiveRoomId: (id) => set({ activeRoomId: id }),
  activeFriendId: null,
  setActiveFriendId: (id) => set({ activeFriendId: id }),

  isAITyping: false,
  setIsAITyping: (v) => set({ isAITyping: v }),

  sidebarOpen: true,
  setSidebarOpen: (v) => set({ sidebarOpen: v }),

  isMidnight: false,
  checkMidnight: () => {
    const hour = new Date().getHours();
    set({ isMidnight: hour >= 0 && hour < 5 });
  },
}));
