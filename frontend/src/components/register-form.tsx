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

const registerSchema = z.object({
    name: z.string().min(2, "O nome deve ter pelo menos 2 caracteres."),
    email: z.string().email("Por favor, insira um e-mail válido."),
    password: z
        .string()
        .min(6, "A senha deve ter pelo menos 6 caracteres."),
    confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
    message: "As senhas não coincidem.",
    path: ["confirmPassword"],
});

export function RegisterForm() {
    const navigate = useNavigate();
    const { setUserAuth } = useUserStore();
    const [isLoading, setIsLoading] = useState(false);
    const fileUploadRef = useRef<FileUploadRef>(null);
    const { t } = useTranslation();
    const form = useForm<z.infer<typeof registerSchema>>({
        resolver: zodResolver(registerSchema),
        defaultValues: {
            name: "",
            email: "",
            password: "",
            confirmPassword: "",
        },
    });

    const onSubmit = async (data: z.infer<typeof registerSchema>) => {
        setIsLoading(true);
        try {
            const { confirmPassword, ...userData } = data;
            const file = fileUploadRef.current?.getFile() || undefined;
            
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
                error.response?.data?.message || 
                t("register.error")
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
                                    Foto de Perfil (Opcional)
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
                                                Nome Completo
                                            </FormLabel>
                                            <FormControl>
                                                <Input
                                                    placeholder="Seu nome completo"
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
                                                E-mail
                                            </FormLabel>
                                            <FormControl>
                                                <Input
                                                    type="email"
                                                    placeholder="seuemail@exemplo.com"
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
                                        <FormLabel>Senha</FormLabel>
                                        <FormControl>
                                            <Input
                                                type="password"
                                                placeholder="Mínimo 6 caracteres"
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
                                            Confirmar Senha
                                        </FormLabel>
                                        <FormControl>
                                            <Input
                                                type="password"
                                                placeholder="Digite a senha novamente"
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
                                ? "Criando conta..."
                                : "Criar Conta"}
                        </Button>
                    </form>
                </Form>
                <div className="mt-4 text-center text-sm">
                    Já tem uma conta?{" "}
                    <button
                        type="button"
                        onClick={() => navigate({ to: "/login" })}
                        className="text-blue-600 hover:text-blue-800 underline underline-offset-4"
                    >
                        Faça login aqui
                    </button>
                </div>
            </CardContent>
        </Card>
    );
}
