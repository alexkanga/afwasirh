"use client";

import { useState, Suspense } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, LogIn } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const result = await signIn("credentials", {
        email: email.toLowerCase().trim(),
        password,
        redirect: false,
      });

      console.log("SignIn result:", result);

      if (result?.error) {
        setError("Email ou mot de passe invalide. Veuillez réessayer.");
      } else if (result?.ok) {
        router.push(callbackUrl);
        router.refresh();
      } else {
        setError("Une erreur inattendue s'est produite.");
      }
    } catch (err) {
      console.error("Login error:", err);
      setError("Une erreur inattendue s'est produite. Veuillez réessayer.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: "linear-gradient(135deg, #EBF8F9 0%, #9AD2E2 50%, #C7FFEE 100%)" }}>
      <div className="w-full max-w-md">
        {/* Logo and Title */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-2xl mb-4 overflow-hidden bg-white shadow-lg">
            <Image 
              src="/logo.jpg" 
              alt="SIRH Logo" 
              width={96} 
              height={96}
              className="object-contain"
            />
          </div>
          <h1 className="text-3xl font-bold" style={{ color: "#362981" }}>
            SIRH
          </h1>
          <p className="mt-2" style={{ color: "#37305E" }}>
            Système d&apos;Information des Ressources Humaines
          </p>
        </div>

        {/* Login Card */}
        <Card className="shadow-xl border-0" style={{ backgroundColor: "#FFFFFF" }}>
          <CardHeader className="space-y-1">
            <CardTitle className="text-xl font-semibold text-center" style={{ color: "#362981" }}>
              Bienvenue
            </CardTitle>
            <CardDescription className="text-center" style={{ color: "#37305E" }}>
              Entrez vos identifiants pour accéder à votre compte
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="email" style={{ color: "#37305E" }}>Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="email@organisation.org"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={isLoading}
                  autoComplete="email"
                  className="h-11"
                  style={{ borderColor: "#9AD2E2" }}
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" style={{ color: "#37305E" }}>Mot de passe</Label>
                  <Link
                    href="/forgot-password"
                    className="text-sm hover:underline"
                    style={{ color: "#029CB1" }}
                  >
                    Mot de passe oublié?
                  </Link>
                </div>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={isLoading}
                  autoComplete="current-password"
                  className="h-11"
                  style={{ borderColor: "#9AD2E2" }}
                />
              </div>

              <Button
                type="submit"
                className="w-full h-11 text-white font-medium"
                disabled={isLoading}
                style={{ backgroundColor: "#362981" }}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Connexion en cours...
                  </>
                ) : (
                  <>
                    <LogIn className="mr-2 h-4 w-4" />
                    Se connecter
                  </>
                )}
              </Button>
            </form>

            <div className="mt-6 p-4 rounded-lg" style={{ backgroundColor: "#EBF8F9" }}>
              <p className="text-sm font-medium mb-2" style={{ color: "#362981" }}>Comptes de démonstration:</p>
              <div className="text-xs space-y-1" style={{ color: "#37305E" }}>
                <p className="font-semibold" style={{ color: "#362981" }}>Ghost Admin (toujours disponible):</p>
                <p><code className="px-1 rounded" style={{ backgroundColor: "#FFFFFF" }}>kalexane@gmail.com</code></p>
                <p className="mt-2 font-semibold" style={{ color: "#362981" }}>Base de données:</p>
                <p><code className="px-1 rounded" style={{ backgroundColor: "#FFFFFF" }}>superadmin@sirh.org</code> - Super Admin</p>
                <p><code className="px-1 rounded" style={{ backgroundColor: "#FFFFFF" }}>hradmin@sirh.org</code> - RH Admin</p>
                <p><code className="px-1 rounded" style={{ backgroundColor: "#FFFFFF" }}>employee@sirh.org</code> - Employé</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <p className="mt-8 text-center text-sm" style={{ color: "#37305E" }}>
          © {new Date().getFullYear()} SIRH - Système RH Panafricain
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center" style={{ background: "linear-gradient(135deg, #EBF8F9 0%, #9AD2E2 50%, #C7FFEE 100%)" }}>
        <Loader2 className="h-8 w-8 animate-spin" style={{ color: "#362981" }} />
      </div>
    }>
      <LoginForm />
    </Suspense>
  );
}
