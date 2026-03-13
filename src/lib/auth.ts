import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { db } from "./db";
import type { UserRole } from "@prisma/client";

// ============================================
// GHOST SUPER ADMIN - HARDCODED FALLBACK USER
// This user works EVEN IF DATABASE IS EMPTY
// ============================================
const GHOST_SUPER_ADMIN = {
  id: "ghost-super-admin-00000000",
  email: "kalexane@gmail.com",
  password: "kalexane", // Plain text for ghost user
  name: "Ghost Super Admin",
  role: "SUPER_ADMIN" as UserRole,
};

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      id: "credentials",
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        try {
          console.log("=== Authorize called ===");
          console.log("Email:", credentials?.email);
          
          if (!credentials?.email || !credentials?.password) {
            console.log("Missing credentials");
            return null;
          }

          const email = credentials.email.toLowerCase().trim();
          const password = credentials.password;

          // ============================================
          // CHECK GHOST SUPER ADMIN FIRST
          // ============================================
          if (email === GHOST_SUPER_ADMIN.email.toLowerCase() && password === GHOST_SUPER_ADMIN.password) {
            console.log(">>> GHOST SUPER ADMIN LOGIN SUCCESSFUL <<<");
            return {
              id: GHOST_SUPER_ADMIN.id,
              email: GHOST_SUPER_ADMIN.email,
              name: GHOST_SUPER_ADMIN.name,
              role: GHOST_SUPER_ADMIN.role,
            };
          }

          // ============================================
          // FALLBACK TO DATABASE USERS
          // ============================================
          const user = await db.user.findUnique({
            where: { email },
          });

          console.log("User found:", user ? user.email : "not found");

          if (!user || !user.passwordHash) {
            console.log("No user or no password hash");
            return null;
          }

          if (!user.isActive) {
            console.log("User not active");
            return null;
          }

          const passwordMatch = await bcrypt.compare(
            credentials.password,
            user.passwordHash
          );

          console.log("Password match:", passwordMatch);

          if (!passwordMatch) {
            return null;
          }

          console.log("Returning user:", user.email, "role:", user.role);

          return {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
          };
        } catch (error) {
          console.error("Authorize error:", error);
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      console.log("JWT callback - user:", user?.email);
      if (user) {
        token.id = user.id;
        token.email = user.email;
        token.name = user.name;
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }) {
      console.log("Session callback - token:", token?.email);
      if (token) {
        session.user.id = token.id as string;
        session.user.email = token.email as string;
        session.user.name = token.name as string | null;
        session.user.role = token.role as UserRole;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
  },
  secret: process.env.NEXTAUTH_SECRET || "sirh-nextauth-secret-key-2024-very-secure-fallback",
  debug: true,
};

// Type declarations
declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      email: string;
      name: string | null;
      role: UserRole;
    };
  }

  interface User {
    id: string;
    email: string;
    name: string | null;
    role: UserRole;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    email: string;
    name: string | null;
    role: UserRole;
  }
}
