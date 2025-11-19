import { ReactNode, useEffect } from "react";
import { useTrialStore } from "@/zustand/trial.store";
import { useUserStore } from "@/zustand/user.store";
import { useGetMyEnterprisesQuery } from "@/hooks/query/enterprise/enterprise.query";
import { useGetTrialByEnterpriseAndUserQuery } from "@/hooks/query/trial/trial.query";
import { useCreateTrialMutation } from "@/hooks/query/trial/trial.query";
import { TrialBlockingPanel } from "./trial-blocking-panel";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertCircle, CheckCircle2, Clock, Lock, Sparkles, Zap } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useTranslation } from "@/contexts/TranslationsContext";

interface TrialVerificationGuardProps {
    children: ReactNode;
}

export function TrialVerificationGuard({ children }: TrialVerificationGuardProps) {
    const { t } = useTranslation();
    const { userAuth } = useUserStore();
    const {
        currentTrial,
        setCurrentTrial,
        enterpriseId,
        setEnterpriseId,
        setHasActiveTrial,
        setHasExpiredTrial,
        setCanStartTrial,
    } = useTrialStore();

    // Get user's enterprises
    const { data: enterprisesData } = useGetMyEnterprisesQuery({
        page: 1,
        pageSize: 10,
        includeInactive: false,
    });

    // Determine current enterprise (first one if single, or from store)
    const currentEnterpriseId =
        enterpriseId ||
        (enterprisesData?.data?.length === 1 ? enterprisesData.data[0].id : null);

    // Get trial data
    const { data: trialData, isLoading: isLoadingTrial } =
        useGetTrialByEnterpriseAndUserQuery({
            enterpriseId: currentEnterpriseId || "",
        });

    // Get enterprise to check payment status
    const currentEnterprise = enterprisesData?.data?.find(
        (e) => e.id === currentEnterpriseId,
    );

    // Update store when data changes
    useEffect(() => {
        if (currentEnterpriseId) {
            setEnterpriseId(currentEnterpriseId);
        }
    }, [currentEnterpriseId, setEnterpriseId]);

    useEffect(() => {
        if (!isLoadingTrial && trialData) {
            setCurrentTrial(trialData);

            const now = new Date();
            const expiresAt = new Date(trialData.expiresAt);

            const isExpired = expiresAt < now || trialData.status === "EXPIRED";
            const isActive = trialData.status === "ACTIVE" && expiresAt >= now;

            setHasActiveTrial(isActive);
            setHasExpiredTrial(isExpired);
            setCanStartTrial(false);
        } else if (!isLoadingTrial && !trialData && currentEnterpriseId && userAuth?.id) {
            setCurrentTrial(null);
            setHasActiveTrial(false);
            setHasExpiredTrial(false);
            setCanStartTrial(true);
        }
    }, [
        trialData,
        isLoadingTrial,
        currentEnterpriseId,
        userAuth?.id,
        setCurrentTrial,
        setHasActiveTrial,
        setHasExpiredTrial,
        setCanStartTrial,
    ]);

    // Check if user has access (PAID or active trial)
    const hasAccess =
        currentEnterprise?.paymentStatus === "PAID" ||
        (currentTrial &&
            currentTrial.status === "ACTIVE" &&
            new Date(currentTrial.expiresAt) >= new Date());

    // Show loading state
    if (!userAuth?.id || !currentEnterpriseId || isLoadingTrial) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-lg">{t("enterprise.loading")}</div>
            </div>
        );
    }

    // If user has access (PAID or active trial), show children
    if (hasAccess) {
        return <>{children}</>;
    }

    // Otherwise, show blocking panel
    return (
        <TrialBlockingPanel
            enterpriseId={currentEnterpriseId}
            trial={currentTrial}
            canStartTrial={!trialData && currentEnterprise?.paymentStatus === "NOT_PAID"}
            hasExpiredTrial={
                !!trialData &&
                (new Date(trialData.expiresAt) < new Date() ||
                    trialData.status === "EXPIRED")
            }
        />
    );
}

