import { useState, useRef, useEffect } from "react";
import { useAppStore, Message } from "@/stores/useAppStore";
import { mockRoomMessages, mockRooms } from "@/lib/mockData";
import ChatHeader from "@/components/layout/ChatHeader";
import MessageBubble from "@/components/chat/MessageBubble";
import MessageInput from "@/components/chat/MessageInput";
import OnlineUsers from "@/components/rooms/OnlineUsers";
import { ScrollArea } from "@/components/ui/scroll-area";

const RoomChat = () => {
  const { activeRoomId, nickname } = useAppStore();
  const [messages, setMessages] = useState<Message[]>(mockRoomMessages);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = (content: string) => {
    const msg: Message = {
      id: Date.now().toString(),
      content,
      sender: nickname,
      timestamp: new Date(),
      status: "sent",
    };
    setMessages((prev) => [...prev, msg]);
  };

  const room = mockRooms.find((r) => r.id === activeRoomId);
  if (!room) return null;

  return (
    <div className="flex flex-1 min-w-0">
      <div className="flex-1 flex flex-col min-w-0">
        <ChatHeader />
        <ScrollArea className="flex-1">
          <div className="p-4 space-y-4">
            {messages.map((msg) => (
              <MessageBubble
                key={msg.id}
                message={msg}
                isUser={msg.sender === nickname}
              />
            ))}
            <div ref={bottomRef} />
          </div>
        </ScrollArea>
        <MessageInput
          onSend={sendMessage}
          placeholder={`message #${room.name}...`}
        />
      </div>

      {/* Right Panel */}
      <div className="w-64 h-screen border-l border-border p-4 space-y-6 overflow-y-auto scrollbar-thin hidden lg:block">
        <OnlineUsers />
      </div>
    </div>
  );
};

export default RoomChat;
