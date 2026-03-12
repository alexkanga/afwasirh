"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ShieldX, Home, ArrowLeft, LogIn } from "lucide-react";

export default function UnauthorizedPage() {
  const { data: session, status } = useSession();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 p-4">
      <div className="w-full max-w-md">
        {/* Error Icon */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-destructive/10 text-destructive mb-4">
            <ShieldX className="w-10 h-10" />
          </div>
        </div>

        {/* Unauthorized Card */}
        <Card className="shadow-lg border-slate-200 dark:border-slate-700 text-center">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl font-bold text-destructive">
              Access Denied
            </CardTitle>
            <CardDescription>
              You don&apos;t have permission to access this page
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {status === "authenticated" && session?.user ? (
              <div className="space-y-4">
                <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Logged in as
                  </p>
                  <p className="font-medium text-slate-900 dark:text-white">
                    {session.user.email}
                  </p>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                    Role:{" "}
                    <span className="font-medium text-primary">
                      {session.user.role.replace("_", " ")}
                    </span>
                  </p>
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  If you believe this is an error, please contact your system
                  administrator.
                </p>
              </div>
            ) : (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Please sign in to access this page.
              </p>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
              <Button variant="outline" className="flex-1" asChild>
                <Link href="/">
                  <Home className="mr-2 h-4 w-4" />
                  Go Home
                </Link>
              </Button>
              {status !== "authenticated" ? (
                <Button className="flex-1" asChild>
                  <Link href="/login">
                    <LogIn className="mr-2 h-4 w-4" />
                    Sign In
                  </Link>
                </Button>
              ) : (
                <Button className="flex-1" asChild>
                  <Link href="/dashboard">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Dashboard
                  </Link>
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Help Text */}
        <p className="mt-6 text-center text-sm text-slate-400">
          Need help? Contact{" "}
          <a
            href="mailto:support@company.com"
            className="text-primary hover:underline"
          >
            IT Support
          </a>
        </p>
      </div>
    </div>
  );
}
