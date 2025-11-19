import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertCircle, CheckCircle2, Clock, Lock, Sparkles, Zap, CreditCard, ArrowRight } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useTranslation } from "@/contexts/TranslationsContext";
import { useTrialStore } from "@/zustand/trial.store";
import { useCreateTrialMutation } from "@/hooks/query/trial/trial.query";
import { useUserStore } from "@/zustand/user.store";
import { format } from "date-fns";
import { ITrialEntity } from "@global-types/trial";

interface TrialBlockingPanelProps {
    enterpriseId: string;
    trial: ITrialEntity | null;
    canStartTrial: boolean;
    hasExpiredTrial: boolean;
}

export function TrialBlockingPanel({
    enterpriseId,
    trial,
    canStartTrial,
    hasExpiredTrial,
}: TrialBlockingPanelProps) {
    const { t } = useTranslation();
    const { userAuth } = useUserStore();
    const { openDialog } = useTrialStore();
    const createTrialMutation = useCreateTrialMutation();

    const handleStartTrial = async () => {
        if (!enterpriseId || !userAuth?.id) return;

        try {
            await createTrialMutation.mutateAsync({
                enterpriseId,
            });
        } catch (error) {
            console.error("Error starting trial:", error);
        }
    };

    const handleUpgrade = () => {
        // TODO: Navigate to upgrade/pricing page
        openDialog();
    };

    return (
        <div className="flex items-center justify-center min-h-[calc(100vh-200px)] p-4">
            <Card className="max-w-2xl w-full">
                <CardHeader className="text-center pb-4">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mx-auto mb-4">
                        <Lock className="h-8 w-8 text-primary" />
                    </div>
                    <CardTitle className="text-3xl">
                        {hasExpiredTrial
                            ? t("enterprise.trial.expiredTrial")
                            : t("enterprise.trial.trialBlocked.title") || "Trial Necessário"}
                    </CardTitle>
                    <CardDescription className="text-lg mt-2">
                        {hasExpiredTrial
                            ? t("enterprise.trial.expiredDescription")
                            : canStartTrial
                              ? t("enterprise.trial.canStartDescription")
                              : t("enterprise.trial.trialBlocked.description") ||
                                "Esta funcionalidade requer um trial ativo ou plano pago."}
                    </CardDescription>
                </CardHeader>

                <CardContent className="space-y-6">
                    {hasExpiredTrial && trial && (
                        <Alert variant="destructive">
                            <AlertCircle className="h-4 w-4" />
                            <AlertTitle>{t("enterprise.trial.expiredTrial")}</AlertTitle>
                            <AlertDescription>
                                {t("enterprise.trial.trialExpiredOn")}{" "}
                                {format(new Date(trial.expiresAt), "dd 'de' MMMM 'de' yyyy", {
                                    locale: t("common.language") === "pt-BR" ? require("date-fns/locale/pt-BR").ptBR : require("date-fns/locale/en-US").enUS,
                                })}
                                . {t("enterprise.trial.toContinue")}
                            </AlertDescription>
                        </Alert>
                    )}

                    {canStartTrial && (
                        <Alert>
                            <Clock className="h-4 w-4" />
                            <AlertTitle>{t("enterprise.trial.startTrialTitle")}</AlertTitle>
                            <AlertDescription>
                                <div className="space-y-2 mt-2">
                                    <p>
                                        {t("enterprise.trial.trialFeatures.title")}{" "}
                                        <strong>{t("enterprise.trial.trialFeatures.daysFree")}</strong>.{" "}
                                        {t("enterprise.trial.trialFeatures.noCommitment")}
                                    </p>
                                </div>
                            </AlertDescription>
                        </Alert>
                    )}

                    {/* Features list */}
                    <div className="grid md:grid-cols-2 gap-4">
                        <div className="flex gap-3 items-start">
                            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                                <Zap className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                                <h4 className="font-semibold mb-1">
                                    {t("enterprise.trial.trialFeatures.fullAccess")}
                                </h4>
                                <p className="text-sm text-muted-foreground">
                                    {t("enterprise.trial.trialBlocked.features.fullAccess") ||
                                        "Acesse todas as funcionalidades durante o período de teste."}
                                </p>
                            </div>
                        </div>

                        <div className="flex gap-3 items-start">
                            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                                <Sparkles className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                                <h4 className="font-semibold mb-1">
                                    {t("enterprise.trial.trialFeatures.support")}
                                </h4>
                                <p className="text-sm text-muted-foreground">
                                    {t("enterprise.trial.trialBlocked.features.support") ||
                                        "Suporte completo durante o período de teste."}
                                </p>
                            </div>
                        </div>

                        <div className="flex gap-3 items-start">
                            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                                <CreditCard className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                                <h4 className="font-semibold mb-1">
                                    {t("enterprise.trial.trialFeatures.noCard")}
                                </h4>
                                <p className="text-sm text-muted-foreground">
                                    {t("enterprise.trial.trialBlocked.features.noCard") ||
                                        "Não é necessário cartão de crédito para iniciar."}
                                </p>
                            </div>
                        </div>

                        <div className="flex gap-3 items-start">
                            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                                <CheckCircle2 className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                                <h4 className="font-semibold mb-1">
                                    {t("enterprise.trial.trialFeatures.cancelAnytime")}
                                </h4>
                                <p className="text-sm text-muted-foreground">
                                    {t("enterprise.trial.trialBlocked.features.cancelAnytime") ||
                                        "Cancele quando quiser, sem compromisso."}
                                </p>
                            </div>
                        </div>
                    </div>
                </CardContent>

                <CardFooter className="flex flex-col sm:flex-row gap-3 justify-center">
                    {canStartTrial && (
                        <>
                            <Button
                                variant="outline"
                                onClick={() => window.history.back()}
                                className="w-full sm:w-auto"
                            >
                                {t("enterprise.trial.later")}
                            </Button>
                            <Button
                                onClick={handleStartTrial}
                                disabled={createTrialMutation.isPending}
                                className="w-full sm:w-auto gap-2"
                            >
                                {createTrialMutation.isPending ? (
                                    <>
                                        <Clock className="h-4 w-4 animate-spin" />
                                        {t("enterprise.trial.starting")}
                                    </>
                                ) : (
                                    <>
                                        <Sparkles className="h-4 w-4" />
                                        {t("enterprise.trial.startFreeTrial")}
                                    </>
                                )}
                            </Button>
                        </>
                    )}

                    {hasExpiredTrial && (
                        <>
                            <Button
                                variant="outline"
                                onClick={() => window.history.back()}
                                className="w-full sm:w-auto"
                            >
                                {t("enterprise.trial.later")}
                            </Button>
                            <Button
                                onClick={handleUpgrade}
                                className="w-full sm:w-auto gap-2"
                            >
                                <CreditCard className="h-4 w-4" />
                                {t("enterprise.trial.upgrade")}
                                <ArrowRight className="h-4 w-4" />
                            </Button>
                        </>
                    )}

                    {!canStartTrial && !hasExpiredTrial && (
                        <Button
                            onClick={handleUpgrade}
                            className="w-full sm:w-auto gap-2"
                        >
                            <CreditCard className="h-4 w-4" />
                            {t("enterprise.trial.trialBlocked.viewPlans") ||
                                "Ver Planos Disponíveis"}
                            <ArrowRight className="h-4 w-4" />
                        </Button>
                    )}
                </CardFooter>
            </Card>
        </div>
    );
}

