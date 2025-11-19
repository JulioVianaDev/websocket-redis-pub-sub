import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { IAuthLoginResponse } from "@global-types/responses/auth.response";
import { ILoginBodyRequest } from "@global-types/body-requests/auth.body-request";
import { useNavigate } from "@tanstack/react-router";
import { useUserStore } from "@/zustand/user.store";
import { loginUserAction } from "@/hooks/action/auth/auth.action";
import { useState } from "react";
import { toast } from "sonner";
import { useTranslation } from "@/contexts/TranslationsContext";

const loginSchema = (t: (key: string) => string) =>
    z.object({
        email: z.string().email(t("login.validation.emailRequired")),
        password: z
            .string()
            .min(6, t("login.validation.passwordMin")),
    });

export function LoginForm() {
    const { setUserAuth } = useUserStore();
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    const { t } = useTranslation();
    const schema = loginSchema(t);
    const form = useForm<z.infer<typeof schema>>({
        resolver: zodResolver(schema),
        defaultValues: {
            email: "",
            password: "",
        },
    });

    const onSubmit = async (data: ILoginBodyRequest) => {
        setIsLoading(true);
        try {
            const response: IAuthLoginResponse = await loginUserAction(data);
            
            // Map response to AuthUser format
            const authUser = {
                id: response.id,
                token: response.token,
                user: response.user,
            };
            
            setUserAuth(authUser);
            toast.success(t("login.success"));
            navigate({ to: "/inicio" });
        } catch (error: any) {
            toast.error(
                error.response?.data?.message || 
                t("login.error")
            );
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-2xl">
                    {t("login.title")}
                </CardTitle>
                <CardDescription>
                    {t("login.description")}
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form
                        onSubmit={form.handleSubmit(onSubmit)}
                        className="space-y-6"
                    >
                        <FormField
                            control={form.control}
                            name="email"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>
                                        {t("login.form.email")}
                                    </FormLabel>
                                    <FormControl>
                                        <Input
                                            placeholder={t(
                                                "login.form.emailPlaceholder",
                                            )}
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="password"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>
                                        {t("login.form.password")}
                                    </FormLabel>
                                    <FormControl>
                                        <Input
                                            type="password"
                                            placeholder={t(
                                                "login.form.passwordPlaceholder",
                                            )}
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <Button
                            type="submit"
                            className="w-full"
                            disabled={isLoading}
                        >
                            {isLoading
                                ? t("login.form.buttonLoading")
                                : t("login.form.button")}
                        </Button>
                    </form>
                </Form>

                <div className="mt-6 text-center text-sm">
                    {t("login.form.noAccount")}{" "}
                    <button
                        type="button"
                        onClick={() => navigate({ to: "/register" })}
                        className="text-blue-600 hover:text-blue-800 underline underline-offset-4"
                    >
                        {t("login.form.createAccount")}
                    </button>
                </div>
            </CardContent>
        </Card>
    );
}
