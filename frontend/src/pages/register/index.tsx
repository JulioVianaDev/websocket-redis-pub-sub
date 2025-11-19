import { createFileRoute } from "@tanstack/react-router";
import { RegisterForm } from "@/components/register-form";

export const Route = createFileRoute("/register/")({
    component: RouteComponent,
    context: () => ({
        hideLayout: true,
    }),
});

function RouteComponent() {
    return (
        <div className="w-full min-h-screen pt-8 flex justify-center items-center">
            <div className="max-lg:w-2/3 md:w-1/2 w-full">
                <RegisterForm />
            </div>
        </div>
    );
}
