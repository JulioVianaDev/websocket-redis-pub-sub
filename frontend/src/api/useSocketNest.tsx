// import { EVENTS } from "@src/constants/socket";
import { useSocketV1 } from "./socket";
// import { CustomerServiceOldSocketEvent } from "@core/@types/socket/old-socket";

export default function useSocketNest() {
    // Handle test events
    useSocketV1(
        "test",
        async (event: any) => {
            console.log("pelo geral", event);
            return;
        },
        [],
    );

    // Handle socket connection errors
    useSocketV1(
        "error",
        async (error: any) => {
            console.error("Socket connection error:", error);
            if (
                error.message === "User not found" ||
                error.message === "Invalid token"
            ) {
                // User is not authenticated or user doesn't exist
                console.log(
                    "Redirecting to login due to authentication failure",
                );
                // You might want to redirect to login page here
            }
        },
        [],
    );

    return <></>;
}
