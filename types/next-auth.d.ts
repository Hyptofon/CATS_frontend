import NextAuth from "next-auth";
import { UserRole } from "./index";

declare module "next-auth" {
    interface Session {
        accessToken?: string;
        user: {
            id?: string;
            email?: string | null;
            name?: string | null;
            image?: string | null;
            role?: UserRole;
        }
    }

    interface User {
        id: string;
        role?: UserRole;
        accessToken?: string;
    }
}

declare module "next-auth/jwt" {
    interface JWT {
        role?: UserRole;
        accessToken?: string;
    }
}
