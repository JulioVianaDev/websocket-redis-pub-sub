import { createFileRoute } from "@tanstack/react-router";
import { LoginForm } from "@/components/login-form";
import useSocketNest from "@/api/useSocketNest";

export const Route = createFileRoute("/login/")({
    component: RouteComponent,
    context: () => ({
        hideLayout: true,
    }),
});

function RouteComponent() {
    return (
        <div className="w-full min-h-screen pt-8 flex justify-center items-center">
            <div className="max-lg:w-2/3 md:w-1/2 w-full">
                <LoginForm />
            </div>
        </div>
    );
}
