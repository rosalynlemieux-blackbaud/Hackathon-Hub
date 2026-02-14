import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { useLocation, useSearch } from "wouter";
import { Loader2 } from "lucide-react";
import authLogo from "@assets/1766075907147-by9d299twl9_1771104806071.png";

export default function AuthPage() {
  const { login, register, isLoggingIn, isRegistering, user } = useAuth();
  const [, setLocation] = useLocation();
  const search = useSearch();
  const params = new URLSearchParams(search);
  const [mode, setMode] = useState<"login" | "register">(
    params.get("tab") === "register" ? "register" : "login"
  );

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");

  const error = params.get("error");
  const errorMessages: Record<string, string> = {
    missing_config: "Blackbaud login is not configured yet.",
    missing_email: "Could not retrieve your email from Blackbaud.",
    login_failed: "Session creation failed. Please try again.",
    blackbaud_failed: "Blackbaud authentication failed. Please try again.",
  };

  if (user) {
    setLocation("/");
    return null;
  }

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    login({ email, password });
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    register({ email, password, name });
  };

  const handleBlackbaudLogin = () => {
    const origin = encodeURIComponent(window.location.pathname || "/");
    window.location.href = `/api/auth/blackbaud/start?origin=${origin}`;
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-teal" />

      <div className="absolute top-10 right-10 w-96 h-96 rounded-full opacity-40 pointer-events-none"
        style={{ background: "radial-gradient(circle, hsl(174 72% 56% / 0.6), transparent)" }} />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] rounded-full opacity-50 pointer-events-none"
        style={{ background: "radial-gradient(circle, hsl(186 85% 75% / 0.5), transparent)" }} />

      <div className="absolute top-20 left-1/4 w-8 h-8 rotate-45 bg-teal/40 rounded-sm pointer-events-none" />
      <div className="absolute bottom-32 right-1/3 w-6 h-6 rotate-45 bg-cyan/50 rounded-sm pointer-events-none" />
      <div className="absolute top-1/3 right-1/4 w-5 h-5 rotate-45 bg-lime/60 rounded-sm pointer-events-none" />
      <div className="absolute bottom-1/4 left-20 w-16 h-16 rounded-full bg-lime/30 pointer-events-none" />

      <div className="absolute top-16 left-1/3 h-6 w-6 rounded-full bg-teal/20 pointer-events-none" />
      <div className="absolute bottom-20 right-1/4 h-5 w-5 rounded-full bg-cyan/20 pointer-events-none" />

      <div className="relative z-10 w-full max-w-md mx-4 animate-scale-in" data-testid="auth-card">
        <div className="bg-card/95 backdrop-blur-sm rounded-2xl shadow-2xl p-8 md:p-10 border border-border/30">
          <div className="text-center mb-8">
            <img src={authLogo} alt="Off the Grid" className="mx-auto mb-4 h-20 w-20 object-contain" data-testid="img-auth-logo" />
            <h1 className="font-display text-3xl md:text-4xl font-bold" data-testid="text-auth-title">
              Off the Grid
            </h1>
            <p className="text-2xl md:text-3xl font-bold text-primary mt-1" data-testid="text-auth-year">2026</p>
            <p className="text-muted-foreground text-sm mt-2">
              Sign in with your Blackbaud account to join the hackathon
            </p>
          </div>

          {error && (
            <div data-testid="text-auth-error" className="mb-4 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
              {errorMessages[error] || "An error occurred. Please try again."}
            </div>
          )}

          <Button
            className="w-full h-14 text-base font-semibold bg-[#004f91] hover:bg-[#003d70] rounded-xl mb-6 transition-all hover:shadow-xl"
            onClick={handleBlackbaudLogin}
            type="button"
            data-testid="button-blackbaud-login"
          >
            <svg className="mr-2 h-6 w-6" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>
            </svg>
            Continue with Blackbaud
          </Button>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card/95 px-3 text-muted-foreground">or continue with email</span>
            </div>
          </div>

          {mode === "login" ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  data-testid="input-email"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  data-testid="input-password"
                />
              </div>
              <Button type="submit" className="w-full bg-gradient-primary text-white" disabled={isLoggingIn} data-testid="button-submit-login">
                {isLoggingIn && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Sign In
              </Button>
              <p className="text-center text-sm text-muted-foreground">
                Don't have an account?{" "}
                <button type="button" className="text-primary font-medium hover:underline" onClick={() => setMode("register")} data-testid="link-switch-register">
                  Sign Up
                </button>
              </p>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  data-testid="input-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="reg-email">Email</Label>
                <Input
                  id="reg-email"
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  data-testid="input-email"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="reg-password">Password</Label>
                <Input
                  id="reg-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  data-testid="input-password"
                />
              </div>
              <Button type="submit" className="w-full bg-gradient-primary text-white" disabled={isRegistering} data-testid="button-submit-register">
                {isRegistering && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Create Account
              </Button>
              <p className="text-center text-sm text-muted-foreground">
                Already have an account?{" "}
                <button type="button" className="text-primary font-medium hover:underline" onClick={() => setMode("login")} data-testid="link-switch-login">
                  Sign In
                </button>
              </p>
            </form>
          )}

          <p className="text-xs text-muted-foreground text-center mt-6">
            By continuing, you agree to participate in the hackathon and follow all rules.
          </p>
        </div>

        <p className="text-center text-xs text-muted-foreground mt-4 opacity-70">
          Powered by Blackbaud
        </p>
      </div>
    </div>
  );
}
