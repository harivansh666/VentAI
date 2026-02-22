CREATE INDEX "ai_chat_history_user_id_idx" ON "ai_chat_history" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "ai_chat_history_user_personality_idx" ON "ai_chat_history" USING btree ("user_id","personality");--> statement-breakpoint
CREATE INDEX "messages_room_id_idx" ON "messages" USING btree ("room_id");--> statement-breakpoint
CREATE INDEX "messages_sender_id_idx" ON "messages" USING btree ("sender_id");--> statement-breakpoint
CREATE INDEX "messages_recipient_id_idx" ON "messages" USING btree ("recipient_id");--> statement-breakpoint
CREATE INDEX "messages_dm_idx" ON "messages" USING btree ("sender_id","recipient_id","created_at");