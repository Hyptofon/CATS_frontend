"use client";

import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Sparkles } from "lucide-react";

export default function LoginPage() {
    const handleLogin = () => {
        signIn("google", { callbackUrl: "/containers" });
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-background">
            {/* Rich gradient mesh background — shows the multi-color sweep */}
            <div className="absolute inset-0 bg-[linear-gradient(160deg,#f8faff_0%,#eef4fb_25%,#e8f4f0_50%,#f5f0ff_75%,#f8faff_100%)] dark:bg-[linear-gradient(160deg,#0A0E17_0%,#0d1420_40%,#161B26_100%)]" />

            {/* Extra decorative gradient streaks for light mode */}
            <div className="absolute top-0 left-0 right-0 h-[60%] bg-gradient-to-b from-primary/[0.03] to-transparent pointer-events-none dark:from-primary/[0.02]" />
            <div className="absolute bottom-0 left-0 right-0 h-[40%] bg-gradient-to-t from-violet-500/[0.02] to-transparent pointer-events-none dark:from-violet-500/[0.01]" />

            {/* Floating gradient orbs — BIGGER for light mode impact */}
            <div className="login-orb login-orb-1" />
            <div className="login-orb login-orb-2" />
            <div className="login-orb login-orb-3" />

            {/* Login Card — Premium glass with luxury shadow */}
            <Card className="w-full max-w-md relative z-10 glass border-primary/10 dark:border-primary/15 shadow-[var(--luxury-shadow-elevated)] dark:shadow-neon animate-fade-in-scale">
                {/* Gradient accent top line — thicker, bolder */}
                <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#0891b2] via-[#06b6d4] to-[#22d3ee] rounded-t-xl" />

                <CardHeader className="text-center pt-10 pb-4">
                    {/* Logo with gradient ring background */}
                    <div className="mx-auto mb-5 relative">
                        <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-background/80 backdrop-blur-sm shadow-lg shadow-primary/20 animate-pulse-glow ring-2 ring-primary/20 overflow-hidden">
                            <img src="/logo.png" alt="CATS" loading="eager" className="w-14 h-14 object-contain drop-shadow-lg transition-transform duration-500 hover:scale-110 hover:rotate-3" />
                        </div>
                        {/* Sparkle decoration */}
                        <Sparkles className="absolute -top-1 -right-1 w-4 h-4 text-primary/60 animate-icon-bounce" />
                    </div>
                    <CardTitle className="text-4xl font-extrabold gradient-text-animated tracking-tight">CATS</CardTitle>
                    <CardDescription className="text-sm mt-2 font-medium">
                        Container Accounting & Tracking System
                    </CardDescription>
                </CardHeader>

                <CardContent className="space-y-6 pb-10 px-8">
                    <div className="text-center text-sm text-muted-foreground">
                        Увійдіть, щоб отримати доступ до системи обліку тари.
                    </div>

                    {/* Thick gradient divider */}
                    <div className="h-[2px] bg-gradient-to-r from-transparent via-primary/20 to-transparent" />

                    {/* Google Sign-In button — premium feel */}
                    <Button
                        variant="outline"
                        className="w-full py-7 text-base font-semibold flex items-center justify-center gap-3 group rounded-xl border-2 hover:border-primary/40 hover:shadow-[var(--luxury-shadow-hover)] dark:hover:shadow-neon/30 transition-all duration-300 hover:-translate-y-0.5"
                        onClick={handleLogin}
                    >
                        <svg className="h-5 w-5 transition-transform duration-300 group-hover:scale-110" viewBox="0 0 24 24">
                            <path
                                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                                fill="#4285F4"
                            />
                            <path
                                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                                fill="#34A853"
                            />
                            <path
                                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                                fill="#FBBC05"
                            />
                            <path
                                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                                fill="#EA4335"
                            />
                        </svg>
                        Sign in with Google
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
}
