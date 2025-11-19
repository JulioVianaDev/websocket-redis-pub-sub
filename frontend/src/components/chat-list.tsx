import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "@tanstack/react-router";
import { useSocketV1 } from "@/api/socket";
import { getChatsAction } from "@/hooks/action/chat/chat.action";
import { IChatWithLatestMessage } from "@global-types/chat";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Plus, MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { socket } from "@/api/socket";
import { useTranslation } from "@/contexts/TranslationsContext";

export function ChatList() {
    const navigate = useNavigate();
    const location = useLocation();
    const { t } = useTranslation();
    const [chats, setChats] = useState<IChatWithLatestMessage[]>([]);
    const [newChatName, setNewChatName] = useState("");
    const [isCreating, setIsCreating] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    // Load chats on mount
    useEffect(() => {
        loadChats();
    }, []);

    // Listen for new chats
    useSocketV1("chat:created", (data: IChatWithLatestMessage) => {
        setChats((prev) => [data, ...prev]);
    }, []);

    // Listen for chat updates (when new message is sent)
    useSocketV1("chat:updated", (data: IChatWithLatestMessage) => {
        setChats((prev) => {
            const index = prev.findIndex((chat) => chat.id === data.id);
            if (index !== -1) {
                const updated = [...prev];
                updated[index] = data;
                // Move to top
                updated.unshift(updated.splice(index, 1)[0]);
                return updated;
            }
            return [data, ...prev];
        });
    }, []);

    const loadChats = async () => {
        try {
            const response = await getChatsAction();
            setChats(response.data);
        } catch (error) {
            console.error("Error loading chats:", error);
        }
    };

    const handleCreateChat = async () => {
        if (!newChatName.trim() || isCreating) return;

        setIsCreating(true);
        try {
            const socketInstance = socket.instance;
            if (socketInstance) {
                socketInstance.emit("chat:create", { name: newChatName.trim() });
                setNewChatName("");
            }
        } catch (error) {
            console.error("Error creating chat:", error);
        } finally {
            setIsCreating(false);
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") {
            handleCreateChat();
        }
    };

    const currentChatId = location.pathname.split("/chat/")[1];

    return (
        <div className="flex flex-col h-full">
            <div className="p-2 border-b">
                <div className="flex gap-2">
                    <Input
                        ref={inputRef}
                        placeholder={t("chat.list.createPlaceholder")}
                        value={newChatName}
                        onChange={(e) => setNewChatName(e.target.value)}
                        onKeyPress={handleKeyPress}
                        className="flex-1"
                    />
                    <Button
                        size="icon"
                        onClick={handleCreateChat}
                        disabled={!newChatName.trim() || isCreating}
                    >
                        <Plus className="h-4 w-4" />
                    </Button>
                </div>
            </div>
            <div className="flex-1 overflow-y-auto">
                {chats.length === 0 ? (
                    <div className="p-4 text-center text-muted-foreground text-sm">
                        {t("chat.list.empty")}
                    </div>
                ) : (
                    <div className="p-2 space-y-1">
                        {chats.map((chat) => (
                            <button
                                key={chat.id}
                                onClick={() => navigate({ to: `/chat/${chat.id}` })}
                                className={cn(
                                    "w-full text-left p-2 rounded-md hover:bg-accent transition-colors",
                                    currentChatId === chat.id && "bg-accent"
                                )}
                            >
                                <div className="flex items-center gap-2">
                                    <MessageCircle className="h-4 w-4 flex-shrink-0 text-primary" />
                                    <div className="flex-1 min-w-0">
                                        <div className="font-medium text-sm text-primary truncate">
                                            {chat.name}
                                        </div>
                                        {chat.latestMessage && (
                                            <div className="text-xs text-muted-foreground truncate">
                                                {chat.latestMessage.user?.name}: {chat.latestMessage.content}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

