import { useAppStore } from "@/stores/useAppStore";
import AppSidebar from "@/components/layout/AppSidebar";
import AuthPage from "@/pages/AuthPage";
import AIChat from "@/pages/AIChat";
import RoomChat from "@/pages/RoomChat";
import MoodPage from "@/pages/MoodPage";

const Index = () => {
  const { isAuthenticated, activeView, activeRoomId } = useAppStore();

  if (!isAuthenticated) return <AuthPage />;

  const renderContent = () => {
    if (activeView === "room-chat" && activeRoomId) return <RoomChat />;
    if (activeView === "mood") return <MoodPage />;
    return <AIChat />;
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <AppSidebar />
      {renderContent()}
    </div>
  );
};

export default Index;
