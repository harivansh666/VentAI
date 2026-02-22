import {
  pgTable,
  serial,
  text,
  timestamp,
  integer,
  boolean,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";

export const users = pgTable(
  "users",
  {
    id: serial("id").primaryKey(),
    nickname: text("nickname").notNull(),
    email: text("email").notNull().unique(),
    password: text("password").notNull(),
    avatar: text("avatar"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => ({
    emailIdx: uniqueIndex("users_email_idx").on(table.email),
  }),
);

export const rooms = pgTable("rooms", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  emoji: text("emoji"),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const messages = pgTable(
  "messages",
  {
    id: serial("id").primaryKey(),
    content: text("content").notNull(),
    senderId: integer("sender_id").references(() => users.id),
    recipientId: integer("recipient_id").references(() => users.id),
    userId: integer("user_id").references(() => users.id),
    roomId: integer("room_id").references(() => rooms.id),
    isAI: boolean("is_ai").default(false),
    personality: text("personality"), // comfort, mentor, savage
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    roomIdIdx: index("messages_room_id_idx").on(table.roomId),
    senderIdIdx: index("messages_sender_id_idx").on(table.senderId),
    recipientIdIdx: index("messages_recipient_id_idx").on(table.recipientId),
    // Composite index for "get DMs between two users sorted by time"
    dmConversationIdx: index("messages_dm_idx").on(
      table.senderId,
      table.recipientId,
      table.createdAt,
    ),
  }),
);

export const moodLogs = pgTable("mood_logs", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  mood: integer("mood").notNull(), // 1-5
  emoji: text("emoji"),
  note: text("note"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const aiChatHistory = pgTable(
  "ai_chat_history",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id")
      .references(() => users.id)
      .notNull(),
    userPrompt: text("user_prompt").notNull(),
    botResponse: text("bot_response").notNull(),
    personality: text("personality").notNull(),
    moodAtTime: integer("mood_at_time"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    userIdx: index("ai_chat_history_user_id_idx").on(table.userId),
    userPersonalityIdx: index("ai_chat_history_user_personality_idx").on(
      table.userId,
      table.personality,
    ),
  }),
);
