import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "@/contexts/TranslationsContext";

export const Route = createFileRoute("/inicio/")({
    component: Inicio,
    loader: async () => {
        return {
            title: "Dashboard",
        };
    },
});

function Inicio() {
    const { t } = useTranslation();
    return <div>{t("inicio.title")}</div>;
}
