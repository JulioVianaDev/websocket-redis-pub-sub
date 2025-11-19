import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/inicio/")({
    component: Inicio,
    loader: async () => {
        return {
            title: "Dashboard",
        };
    },
});

function Inicio() {
    return <div>Inicio</div>;
}
