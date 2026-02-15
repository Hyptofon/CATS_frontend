"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { invitationsApi, getApiErrorMessage } from "@/lib/api";
import { InvitationDto, UserRole } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function VerifyInvitePage() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const token = searchParams.get("token");

    const [isLoading, setIsLoading] = useState(true);
    const [invitation, setInvitation] = useState<InvitationDto | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!token) {
            setError("Токен запрошення відсутній.");
            setIsLoading(false);
            return;
        }

        const verifyToken = async () => {
            try {
                const data = await invitationsApi.verify(token);
                setInvitation(data);
            } catch (err) {
                setError(getApiErrorMessage(err));
            } finally {
                setIsLoading(false);
            }
        };

        verifyToken();
    }, [token]);

    const handleLogin = () => {
        // Redirect to login page or directly trigger Google auth if supported directly
        router.push("/login");
    };

    if (isLoading) {
        return (
            <div className="flex h-screen items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="flex h-screen items-center justify-center p-4 bg-muted/20">
            <Card className="w-full max-w-md">
                <CardHeader className="text-center">
                    <CardTitle>Запрошення в CATS</CardTitle>
                    <CardDescription>
                        Система обліку тари та продуктів
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {error ? (
                        <div className="rounded-md bg-destructive/15 p-4 text-sm text-destructive font-medium text-center">
                            {error}
                        </div>
                    ) : invitation ? (
                        <div className="flex flex-col gap-4 text-center">
                            <div className="rounded-md bg-green-50 p-4 border border-green-200">
                                <p className="text-green-800 font-medium">Електронна пошта підтверджена!</p>
                                <p className="text-sm text-green-700 mt-1">{invitation.email}</p>
                            </div>
                            <p className="text-muted-foreground">
                                Вас запрошено з роллю: <span className="font-semibold text-foreground">{invitation.role === UserRole.Admin ? "Адміністратор" : "Оператор"}</span>
                            </p>
                            <p className="text-sm text-muted-foreground">
                                Будь ласка, увійдіть через Google, щоб активувати свій акаунт.
                            </p>
                        </div>
                    ) : null}
                </CardContent>
                <CardFooter className="flex justify-center">
                    {error ? (
                        <Button variant="outline" onClick={() => router.push("/login")}>
                            Повернутися до входу
                        </Button>
                    ) : (
                        <Button onClick={handleLogin} className="w-full">
                            Увійти через Google
                        </Button>
                    )}
                </CardFooter>
            </Card>
        </div>
    );
}
