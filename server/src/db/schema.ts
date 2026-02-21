import {
  pgTable,
  serial,
  text,
  timestamp,
  integer,
  boolean,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  nickname: text("nickname").notNull(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  avatar: text("avatar"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const rooms = pgTable("rooms", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  emoji: text("emoji"),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  content: text("content").notNull(),
  senderId: integer("sender_id").references(() => users.id),
  userId: integer("user_id").references(() => users.id),
  roomId: integer("room_id").references(() => rooms.id),
  isAI: boolean("is_ai").default(false),
  personality: text("personality"), // comfort, mentor, savage
  createdAt: timestamp("created_at").defaultNow(),
});

export const moodLogs = pgTable("mood_logs", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  mood: integer("mood").notNull(), // 1-5
  emoji: text("emoji"),
  note: text("note"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const aiChatHistory = pgTable("ai_chat_history", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .references(() => users.id)
    .notNull(),
  userPrompt: text("user_prompt").notNull(),
  botResponse: text("bot_response").notNull(),
  personality: text("personality").notNull(),
  moodAtTime: integer("mood_at_time"),
  createdAt: timestamp("created_at").defaultNow(),
});
