import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useTranslation } from "@/contexts/TranslationsContext";

export const Route = createFileRoute("/chat/")({
    component: ChatIndex,
});

function ChatIndex() {
    const navigate = useNavigate();
    const { t } = useTranslation();
    
    return (
        <div className="flex items-center justify-center h-full">
            <div className="text-center">
                <h2 className="text-2xl font-semibold mb-2">{t("chat.index.title")}</h2>
                <p className="text-muted-foreground">
                    {t("chat.index.description")}
                </p>
            </div>
        </div>
    );
}
