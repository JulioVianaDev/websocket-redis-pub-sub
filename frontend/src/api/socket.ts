import { useEffect } from "react";
import io2, { Socket } from "socket.io-client";

// Singleton socket instance
let socketInstance: Socket | null = null;
let isInitializing = false;
let initializationPromise: Promise<Socket> | null = null;

// Function to get or create socket instance
const getSocket = (): Socket | null => {
    // Return existing connected socket
    if (socketInstance?.connected) {
        return socketInstance;
    }

    // If we're already initializing, return the existing instance
    if (isInitializing && socketInstance) {
        return socketInstance;
    }

    return null;
};

// Function to initialize socket connection (async)
const initializeSocket = async (): Promise<Socket> => {
    // If already connected, return immediately
    if (socketInstance?.connected) {
        return socketInstance;
    }

    // If initialization is in progress, wait for it
    if (initializationPromise) {
        return initializationPromise;
    }

    // Start initialization
    initializationPromise = new Promise((resolve) => {
        if (isInitializing) {
            // Wait a bit and resolve with the instance
            setTimeout(() => resolve(socketInstance!), 100);
            return;
        }

        isInitializing = true;

        // Disconnect existing socket if it exists but is not connected
        if (socketInstance && !socketInstance.connected) {
            console.log("🔄 Cleaning up old socket connection");
            socketInstance.removeAllListeners();
            socketInstance.disconnect();
            socketInstance = null;
        }

        // Get token from localStorage
        let token = "";
        try {
            const user = localStorage.getItem("user");
            const parsedUser = JSON.parse(user || "{}");
            token = parsedUser?.token || "";
        } catch (error) {
            console.error(
                "❌ Error getting auth token for socket:",
                error,
            );
        }

        if (!token) {
            console.warn(
                "⚠️ No authentication token found, skipping socket connection",
            );
            isInitializing = false;
            initializationPromise = null;
            return;
        }

        // Create new socket connection with autoConnect: false
        socketInstance = io2(`${import.meta.env.VITE_NESTJS_URL}`, {
            query: { token },
            transports: ["websocket"],
            autoConnect: false, // Don't auto-connect
            reconnection: true,
            reconnectionDelay: 2000,
            reconnectionDelayMax: 10000,
            reconnectionAttempts: 3,
        });

        // Add connection event listeners
        socketInstance.on("connect", () => {
            console.log(
                "✅ Socket connected successfully:",
                socketInstance?.id,
            );
        });

        socketInstance.on("disconnect", (reason) => {
            console.log("👋 Socket disconnected:", reason);
        });

        socketInstance.on("connect_error", (error) => {
            console.error(
                "❌ Socket connection error:",
                error.message,
            );
        });

        socketInstance.on("reconnect_attempt", (attempt) => {
            console.log(`🔄 Reconnection attempt ${attempt}`);
        });

        socketInstance.on("reconnect_failed", () => {
            console.error(
                "❌ Failed to reconnect after maximum attempts",
            );
        });

        // Manually connect
        socketInstance.connect();

        // Wait for connection or timeout
        const connectionTimeout = setTimeout(() => {
            isInitializing = false;
            initializationPromise = null;
            if (socketInstance) {
                resolve(socketInstance);
            }
        }, 5000);

        socketInstance.once("connect", () => {
            clearTimeout(connectionTimeout);
            isInitializing = false;
            initializationPromise = null;
            resolve(socketInstance!);
        });

        socketInstance.once("connect_error", () => {
            clearTimeout(connectionTimeout);
            isInitializing = false;
            initializationPromise = null;
            if (socketInstance) {
                resolve(socketInstance);
            }
        });
    });

    return initializationPromise;
};

// Export socket getter (lazy initialization)
export const socket = {
    get instance() {
        return getSocket();
    },
    disconnect: () => {
        if (socketInstance) {
            console.log("🔌 Manually disconnecting socket");
            socketInstance.removeAllListeners();
            socketInstance.disconnect();
            socketInstance = null;
            isInitializing = false;
            initializationPromise = null;
        }
    },
};

export const useSocketV1 = (
    event: string,
    callback: (...args: any[]) => void,
    dps: React.DependencyList | undefined,
) => {
    useEffect(() => {
        let mounted = true;

        const setupListener = async () => {
            try {
                const socketConnection = await initializeSocket();

                if (!mounted) return;

                if (socketConnection) {
                    socketConnection.on(event, callback);
                }
            } catch (error) {
                console.error(
                    "Error setting up socket listener:",
                    error,
                );
            }
        };

        setupListener();

        return () => {
            mounted = false;
            const socketConnection = getSocket();
            if (socketConnection) {
                socketConnection.off(event, callback);
            }
        };
    }, dps);

    return null;
};
