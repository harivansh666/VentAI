import { useState, useRef, useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import { useAppStore, Message } from "@/stores/useAppStore";
import { getAIResponse, getCheerUp } from "@/lib/mockData";
import ChatHeader from "@/components/layout/ChatHeader";
import MessageBubble from "@/components/chat/MessageBubble";
import MessageInput from "@/components/chat/MessageInput";
import TypingIndicator from "@/components/chat/TypingIndicator";
import PersonalitySwitcher from "@/components/ai/PersonalitySwitcher";
import CheerUpButton from "@/components/ai/CheerUpButton";
import MoodChartCard from "@/components/mood/MoodChartCard";
import { ScrollArea } from "@/components/ui/scroll-area";
import axiosInstance from "@/config/axios";

const AIChat = () => {
  const { personality, nickname, isAITyping, setIsAITyping } = useAppStore();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      content: `hey ${nickname || "friend"}! 👋 i'm VentBot, your anonymous college buddy. vent away — no judgments here. 💜`,
      sender: "VentBot",
      timestamp: new Date(),
      isAI: true,
      personality: "comfort",
    },
  ]);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isAITyping]);

  useEffect(() => {
    axiosInstance
      .get("/ai-history")
      .then((res: any) => {
        if (res.data.messages && res.data.messages.length > 0) {
          const mappedMessages: Message[] = res.data.messages.map((m: any) => ({
            id: m.id.toString(),
            content: m.content,
            sender: m.isAI ? "VentBot" : "user",
            timestamp: new Date(m.createdAt),
            isAI: m.isAI,
            personality: m.personality,
          }));
          setMessages(mappedMessages);
        }
      })
      .catch((err) => {
        console.error("Failed to load AI history:", err);
      });
  }, []);

  const sendMessage = async (content: string) => {
    const userMsg: Message = {
      id: Date.now().toString(),
      content,
      sender: "user",
      timestamp: new Date(),
      status: "sent",
    };
    setMessages((prev) => [...prev, userMsg]);

    setIsAITyping(true);

    try {
      const response = await axiosInstance.post("/ai-chat", {
        prompt: content,
        personality,
      });
      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        content: response.data.aiResponse,
        sender: "VentBot",
        timestamp: new Date(),
        isAI: true,
        personality,
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (error) {
      console.log(error);
    } finally {
      setIsAITyping(false);
    }
  };

  const handleCheerUp = async () => {
    setIsAITyping(true);
    const joke = await getCheerUp();
    const aiMsg: Message = {
      id: Date.now().toString(),
      content: joke,
      sender: "VentBot",
      timestamp: new Date(),
      isAI: true,
      personality,
    };
    setMessages((prev) => [...prev, aiMsg]);
    setIsAITyping(false);
  };

  return (
    <div className="flex flex-1 min-w-0">
      {/* Chat Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <ChatHeader />
        <ScrollArea className="flex-1">
          <div className="p-4 space-y-4">
            {messages.map((msg) => (
              <MessageBubble
                key={msg.id}
                message={msg}
                personality={msg.personality || personality}
                isUser={msg.sender === "user"}
              />
            ))}
            <AnimatePresence>
              {isAITyping && <TypingIndicator />}
            </AnimatePresence>
            <div ref={bottomRef} />
          </div>
        </ScrollArea>
        <MessageInput
          onSend={sendMessage}
          disabled={isAITyping}
          placeholder="vent away..."
        />
      </div>

      {/* Right Panel */}
      <div className="w-64 h-screen border-l border-border p-4 space-y-6 overflow-y-auto scrollbar-thin hidden lg:block">
        <PersonalitySwitcher />
        <CheerUpButton onClick={handleCheerUp} disabled={isAITyping} />
        <MoodChartCard />
      </div>
    </div>
  );
};

export default AIChat;
