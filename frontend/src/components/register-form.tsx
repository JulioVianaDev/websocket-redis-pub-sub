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
import { CreateUserBodyRequest } from "@global-types/body-requests/user.body-request";
import { useNavigate } from "@tanstack/react-router";
import { useState, useRef } from "react";
import { toast } from "sonner";
import { registerUserAction } from "@/hooks/action/auth/auth.action";
import { FileUpload, FileUploadRef } from "@/components/file-upload";
import { useUserStore } from "@/zustand/user.store";
import { useTranslation } from "@/contexts/TranslationsContext";

const registerSchema = (t: (key: string) => string) =>
    z
        .object({
            name: z.string().min(2, t("register.validation.nameMin")),
            email: z
                .string()
                .email(t("register.validation.emailRequired")),
            password: z
                .string()
                .min(6, t("register.validation.passwordMin")),
            confirmPassword: z.string(),
        })
        .refine((data) => data.password === data.confirmPassword, {
            message: t("register.validation.passwordsMatch"),
            path: ["confirmPassword"],
        });

export function RegisterForm() {
    const navigate = useNavigate();
    const { setUserAuth } = useUserStore();
    const [isLoading, setIsLoading] = useState(false);
    const fileUploadRef = useRef<FileUploadRef>(null);
    const { t } = useTranslation();
    const schema = registerSchema(t);
    const form = useForm<z.infer<typeof schema>>({
        resolver: zodResolver(schema),
        defaultValues: {
            name: "",
            email: "",
            password: "",
            confirmPassword: "",
        },
    });

    const onSubmit = async (data: z.infer<typeof schema>) => {
        setIsLoading(true);
        try {
            const { confirmPassword, ...userData } = data;
            const file =
                fileUploadRef.current?.getFile() || undefined;

            const registerData: CreateUserBodyRequest = {
                ...userData,
                file,
            };

            const response = await registerUserAction(registerData);

            const authUser = {
                id: response.id,
                token: response.token,
                user: response.user,
            };

            setUserAuth(authUser);
            toast.success(t("register.success"));
            navigate({ to: "/inicio" });
        } catch (error: any) {
            toast.error(
                error.response?.data?.message || t("register.error"),
            );
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-2xl">
                    {t("register.title")}
                </CardTitle>
                <CardDescription>
                    {t("register.description")}
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form
                        onSubmit={form.handleSubmit(onSubmit)}
                        className="space-y-4"
                    >
                        <div className="grid grid-cols-2 gap-4">
                            <FormItem>
                                <FormLabel>
                                    {t("register.form.profilePhoto")}
                                </FormLabel>
                                <FormControl>
                                    <FileUpload
                                        ref={fileUploadRef}
                                        accept="image/*"
                                        maxSize={5 * 1024 * 1024} // 5MB
                                        size="md"
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>

                            <div className="flex flex-col gap-6">
                                <FormField
                                    control={form.control}
                                    name="name"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>
                                                {t(
                                                    "register.form.fullName",
                                                )}
                                            </FormLabel>
                                            <FormControl>
                                                <Input
                                                    placeholder={t(
                                                        "register.form.fullNamePlaceholder",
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
                                    name="email"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>
                                                {t(
                                                    "register.form.email",
                                                )}
                                            </FormLabel>
                                            <FormControl>
                                                <Input
                                                    type="email"
                                                    placeholder={t(
                                                        "register.form.emailPlaceholder",
                                                    )}
                                                    {...field}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <FormField
                                control={form.control}
                                name="password"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>
                                            {t(
                                                "register.form.password",
                                            )}
                                        </FormLabel>
                                        <FormControl>
                                            <Input
                                                type="password"
                                                placeholder={t(
                                                    "register.form.passwordPlaceholder",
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
                                name="confirmPassword"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>
                                            {t(
                                                "register.form.confirmPassword",
                                            )}
                                        </FormLabel>
                                        <FormControl>
                                            <Input
                                                type="password"
                                                placeholder={t(
                                                    "register.form.confirmPasswordPlaceholder",
                                                )}
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                        <Button
                            type="submit"
                            className="w-full"
                            disabled={isLoading}
                        >
                            {isLoading
                                ? t("register.form.buttonLoading")
                                : t("register.form.button")}
                        </Button>
                    </form>
                </Form>
                <div className="mt-4 text-center text-sm">
                    {t("register.form.hasAccount")}{" "}
                    <button
                        type="button"
                        onClick={() => navigate({ to: "/login" })}
                        className="text-blue-600 hover:text-blue-800 underline underline-offset-4"
                    >
                        {t("register.form.loginHere")}
                    </button>
                </div>
            </CardContent>
        </Card>
    );
}
