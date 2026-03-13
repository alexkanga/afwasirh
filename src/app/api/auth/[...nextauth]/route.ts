import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";

// ============================================
// GHOST SUPER ADMIN - HARDCODED FALLBACK USER
// This user works EVEN IF DATABASE IS EMPTY
// ============================================
const GHOST_SUPER_ADMIN = {
  id: "ghost-super-admin-00000000",
  email: "kalexane@gmail.com",
  password: "kalexane",
  name: "Ghost Super Admin",
  role: "SUPER_ADMIN",
};

const handler = NextAuth({
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text", placeholder: "email@example.com" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        console.log("Authorize function called with:", credentials?.email);
        
        if (!credentials?.email || !credentials?.password) {
          console.log("No credentials provided");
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
            role: GHOST_SUPER_ADMIN.role
          };
        }

        // ============================================
        // FALLBACK TO DATABASE USERS
        // ============================================
        let user;
        try {
          user = await db.user.findUnique({
            where: {
              email: email
            }
          });
          console.log("Database user lookup result:", user ? user.email : "not found");
        } catch (dbError) {
          console.log("Database error (might be empty):", dbError);
          return null;
        }

        if (!user) {
          console.log("User not found");
          return null;
        }

        if (!user.passwordHash) {
          console.log("No password hash on user");
          return null;
        }

        const isValid = await bcrypt.compare(credentials.password, user.passwordHash);
        console.log("Password valid:", isValid);

        if (!isValid) {
          console.log("Invalid password");
          return null;
        }

        console.log("Login successful for:", user.email);

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role
        };
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as any;
      }
      return session;
    }
  },
  pages: {
    signIn: "/login",
    error: "/login"
  },
  session: {
    strategy: "jwt"
  },
  secret: process.env.NEXTAUTH_SECRET || "sirh-nextauth-secret-key-2024-very-secure-fallback"
});

export { handler as GET, handler as POST };
