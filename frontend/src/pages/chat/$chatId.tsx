import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect, useRef } from "react";
import { useSocketV1 } from "@/api/socket";
import { socket } from "@/api/socket";
import { getMessagesAction, getChatByIdAction } from "@/hooks/action/chat/chat.action";
import { IMessage, IChatWithLatestMessage } from "@global-types/chat";
import { useUserStore } from "@/zustand/user.store";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Send } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { useTranslation } from "@/contexts/TranslationsContext";

export const Route = createFileRoute("/chat/$chatId")({
    component: ChatPage,
});

function ChatPage() {
    const { chatId } = Route.useParams();
    const { userAuth } = useUserStore();
    const { t } = useTranslation();
    const [messages, setMessages] = useState<IMessage[]>([]);
    const [chat, setChat] = useState<IChatWithLatestMessage | null>(null);
    const [messageContent, setMessageContent] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const messagesContainerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const isUserScrollingRef = useRef(false);
    const shouldScrollRef = useRef(true);

    // Load chat and messages
    useEffect(() => {
        loadChatData();
    }, [chatId]);

    // Listen for new messages
    useSocketV1(
        "message:received",
        (data: IMessage) => {
            if (data.chatId === chatId) {
                setMessages((prev) => {
                    // Check if we should auto-scroll (user is near bottom)
                    const container = messagesContainerRef.current;
                    if (container) {
                        const isNearBottom =
                            container.scrollHeight - container.scrollTop - container.clientHeight < 100;
                        shouldScrollRef.current = isNearBottom || data.userId === userAuth?.id;
                    }
                    return [...prev, data];
                });
            }
        },
        [chatId, userAuth?.id]
    );

    // Listen for chat updates
    useSocketV1(
        "chat:updated",
        (data: IChatWithLatestMessage) => {
            if (data.id === chatId) {
                setChat(data);
            }
        },
        [chatId]
    );

    // Scroll to bottom only when needed
    useEffect(() => {
        if (shouldScrollRef.current && messages.length > 0) {
            // Use requestAnimationFrame to avoid scroll during render
            requestAnimationFrame(() => {
                messagesEndRef.current?.scrollIntoView({ behavior: "auto" });
            });
        }
    }, [messages.length]);

    const loadChatData = async () => {
        setIsLoading(true);
        try {
            const [chatData, messagesData] = await Promise.all([
                getChatByIdAction(chatId),
                getMessagesAction(chatId),
            ]);
            setChat(chatData);
            setMessages(messagesData.data);
            // Scroll to bottom after loading
            setTimeout(() => {
                shouldScrollRef.current = true;
                messagesEndRef.current?.scrollIntoView({ behavior: "auto" });
            }, 100);
        } catch (error) {
            console.error("Error loading chat data:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSendMessage = async () => {
        if (!messageContent.trim()) return;

        const content = messageContent.trim();
        setMessageContent("");
        
        // Prevent scroll animation when sending
        shouldScrollRef.current = true;
        
        const socketInstance = socket.instance;
        if (socketInstance) {
            socketInstance.emit("message:send", {
                chatId: chatId,
                content: content,
            });
        }
        
        // Focus input after a brief delay to avoid rerender issues
        setTimeout(() => {
            inputRef.current?.focus();
        }, 0);
    };

    const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    const isMyMessage = (message: IMessage) => {
        return message.userId === userAuth?.id;
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="text-muted-foreground">{t("chat.detail.loading")}</div>
            </div>
        );
    }

    if (!chat) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="text-muted-foreground">{t("chat.detail.notFound")}</div>
            </div>
        );
    }

    return (
        <>
            <div className="flex flex-col h-full overflow-hidden relative">
                {/* Messages - Scrollable area (ONLY this area scrolls) */}
                <div
                    ref={messagesContainerRef}
                    className={cn(
                        "flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-4 pb-12 space-y-4",
                        "[&::-webkit-scrollbar]:w-2",
                        "[&::-webkit-scrollbar-track]:bg-transparent",
                        "[&::-webkit-scrollbar-thumb]:bg-primary",
                        "[&::-webkit-scrollbar-thumb]:rounded-full",
                        "[&::-webkit-scrollbar-thumb]:hover:bg-primary/80",
                        "scrollbar-thin scrollbar-track-transparent scrollbar-thumb-primary"
                    )}
                    style={{
                        height: "70vh",
                        maxHeight: "70vh",
                    }}
                    onScroll={() => {
                        // Track if user is manually scrolling
                        const container =
                            messagesContainerRef.current;
                        if (container) {
                            const isNearBottom =
                                container.scrollHeight -
                                    container.scrollTop -
                                    container.clientHeight <
                                100;
                            shouldScrollRef.current = isNearBottom;
                        }
                    }}
                >
                    {messages.length === 0 ? (
                        <div className="flex items-center justify-center h-full text-muted-foreground">
                            {t("chat.detail.noMessages")}
                        </div>
                    ) : (
                        messages.map((message) => {
                            const isMine = isMyMessage(message);
                            const userName = message.user?.name || t("chat.detail.unknownUser");
                            const userImage = message.user?.imageUrl || null;
                            const userInitials = userName.substring(0, 2).toUpperCase();
                            
                            return (
                                <div
                                    key={message.id}
                                    className={cn(
                                        "flex gap-2",
                                        isMine
                                            ? "justify-end"
                                            : "justify-start",
                                    )}
                                >
                                    {!isMine && (
                                        <Avatar className="h-8 w-8 flex-shrink-0">
                                            <AvatarImage
                                                src={userImage || undefined}
                                                alt={userName}
                                            />
                                            <AvatarFallback>
                                                {userInitials}
                                            </AvatarFallback>
                                        </Avatar>
                                    )}
                                    <div className="flex flex-col max-w-[70%]">
                                        <div className="text-xs font-semibold mb-1 px-1">
                                            {userName}
                                        </div>
                                        <div
                                            className={cn(
                                                "rounded-lg p-3",
                                                isMine
                                                    ? "bg-primary text-primary-foreground"
                                                    : "bg-muted",
                                            )}
                                        >
                                            <div className="text-sm">
                                                {message.content}
                                            </div>
                                            <div
                                                className={cn(
                                                    "text-xs mt-1",
                                                    isMine
                                                        ? "text-primary-foreground/70"
                                                        : "text-muted-foreground",
                                                )}
                                            >
                                                {format(
                                                    new Date(
                                                        message.createdAt,
                                                    ),
                                                    "HH:mm",
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                    {isMine && (
                                        <Avatar className="h-8 w-8 flex-shrink-0">
                                            <AvatarImage
                                                src={userImage || undefined}
                                                alt={userName}
                                            />
                                            <AvatarFallback>
                                                {userInitials}
                                            </AvatarFallback>
                                        </Avatar>
                                    )}
                                </div>
                            );
                        })
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Message Input - Fixed at bottom (NOT scrollable, absolutely positioned) */}
            </div>
            <div
                className="absolute bottom-0 left-0 right-0 border-t p-4 bg-background z-10"
                style={{
                    height: "80px",
                    overflow: "hidden",
                }}
            >
                <div className="flex gap-2 h-full items-center">
                    <Input
                        ref={inputRef}
                        placeholder={t("chat.detail.inputPlaceholder")}
                        value={messageContent}
                        onChange={(e) =>
                            setMessageContent(e.target.value)
                        }
                        onKeyPress={handleKeyPress}
                        className="flex-1"
                    />
                    <Button
                        size="icon"
                        onClick={handleSendMessage}
                        disabled={!messageContent.trim()}
                    >
                        <Send className="h-4 w-4" />
                    </Button>
                </div>
            </div>
        </>
    );
}
