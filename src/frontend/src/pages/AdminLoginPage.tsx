import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useNavigate } from "@tanstack/react-router";
import {
  AlertCircle,
  CheckCircle2,
  GraduationCap,
  Loader2,
  Lock,
  Shield,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useAdminAuth } from "../hooks/useAdminAuth";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useIsAdmin } from "../hooks/useQueries";

export default function AdminLoginPage() {
  const { login: adminLogin, isAdmin: sessionIsAdmin } = useAdminAuth();
  const {
    login: iiLogin,
    identity,
    isLoggingIn,
    isLoginError,
    isInitializing,
  } = useInternetIdentity();
  const { data: isAdminOnChain, isFetching: isAdminFetching } = useIsAdmin();
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [passwordVerified, setPasswordVerified] = useState(false);
  const hasTriggeredRef = useRef(false);

  // Already logged in with session — redirect immediately
  useEffect(() => {
    if (sessionIsAdmin && identity) {
      void navigate({ to: "/admin" });
    }
  }, [sessionIsAdmin, identity, navigate]);

  // Once II login completes (identity present) and password was verified, check backend admin status
  useEffect(() => {
    if (!passwordVerified || !identity || isAdminFetching) return;
    if (isAdminOnChain === true && !hasTriggeredRef.current) {
      hasTriggeredRef.current = true;
      adminLogin("12345678");
      void navigate({ to: "/admin" });
    } else if (isAdminOnChain === false && !hasTriggeredRef.current) {
      hasTriggeredRef.current = true;
      setError(
        "Your Internet Identity account does not have admin access. Please use the correct principal.",
      );
      setPasswordVerified(false);
    }
  }, [
    passwordVerified,
    identity,
    isAdminOnChain,
    isAdminFetching,
    adminLogin,
    navigate,
  ]);

  // If II login errors during the flow, surface the error
  useEffect(() => {
    if (isLoginError && passwordVerified) {
      setError(
        "Internet Identity login was cancelled or failed. Please try again.",
      );
      setPasswordVerified(false);
      hasTriggeredRef.current = false;
    }
  }, [isLoginError, passwordVerified]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      setError("Password is required");
      return;
    }
    if (password !== "12345678") {
      setError("Incorrect password. Please try again.");
      setPassword("");
      return;
    }
    setError("");
    hasTriggeredRef.current = false;
    setPasswordVerified(true);
    iiLogin();
  };

  const isConnecting = passwordVerified && !error;

  return (
    <main className="flex-1 min-h-screen flex items-center justify-center pt-16 relative">
      <div className="absolute inset-0 grid-pattern opacity-30" />
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-primary/5 blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative w-full max-w-md mx-4"
      >
        {/* Card */}
        <div className="rounded-2xl border border-border bg-card p-8 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent pointer-events-none" />

          <div className="relative">
            {/* Logo */}
            <div className="flex items-center justify-center mb-8">
              <div className="relative">
                <div className="w-16 h-16 rounded-2xl bg-primary/15 border border-primary/30 flex items-center justify-center glow-cyan">
                  <GraduationCap className="w-8 h-8 text-primary" />
                </div>
                <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-card border border-primary/30 flex items-center justify-center">
                  <Shield className="w-3 h-3 text-primary" />
                </div>
              </div>
            </div>

            <h1 className="font-display font-black text-2xl text-center mb-2">
              Admin Portal
            </h1>

            <AnimatePresence mode="wait">
              {isConnecting ? (
                /* ── Connecting State ─────────────────────────────────── */
                <motion.div
                  key="connecting"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-6 mt-4"
                >
                  <p className="text-muted-foreground text-sm text-center">
                    {identity
                      ? "Verifying admin access..."
                      : "Connecting with Internet Identity..."}
                  </p>

                  {/* Progress indicator */}
                  <div className="flex flex-col items-center gap-4 py-4">
                    {/* Step 1 — Password */}
                    <div className="flex items-center gap-3 w-full">
                      <div className="w-8 h-8 rounded-full bg-green-500/20 border border-green-500/40 flex items-center justify-center flex-shrink-0">
                        <CheckCircle2 className="w-4 h-4 text-green-400" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium">Password verified</p>
                        <p className="text-xs text-muted-foreground">
                          Admin credentials accepted
                        </p>
                      </div>
                    </div>

                    {/* Connector */}
                    <div className="w-px h-4 bg-border ml-4" />

                    {/* Step 2 — Internet Identity */}
                    <div className="flex items-center gap-3 w-full">
                      <div className="w-8 h-8 rounded-full bg-primary/15 border border-primary/40 flex items-center justify-center flex-shrink-0">
                        {identity ? (
                          <CheckCircle2 className="w-4 h-4 text-green-400" />
                        ) : (
                          <Loader2 className="w-4 h-4 text-primary animate-spin" />
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium">Internet Identity</p>
                        <p className="text-xs text-muted-foreground">
                          {isLoggingIn
                            ? "Waiting for approval in popup..."
                            : identity
                              ? "Identity confirmed"
                              : "Preparing connection..."}
                        </p>
                      </div>
                    </div>

                    {/* Connector */}
                    <div className="w-px h-4 bg-border ml-4" />

                    {/* Step 3 — Admin check */}
                    <div className="flex items-center gap-3 w-full">
                      <div className="w-8 h-8 rounded-full bg-muted/30 border border-border flex items-center justify-center flex-shrink-0">
                        {isAdminFetching && identity ? (
                          <Loader2 className="w-4 h-4 text-primary animate-spin" />
                        ) : isAdminOnChain === true && identity ? (
                          <CheckCircle2 className="w-4 h-4 text-green-400" />
                        ) : (
                          <Shield className="w-4 h-4 text-muted-foreground" />
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-muted-foreground">
                          Admin access check
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {isAdminFetching && identity
                            ? "Checking backend permissions..."
                            : "Pending identity confirmation"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <p className="text-center text-xs text-muted-foreground">
                    A popup window has opened — complete your Internet Identity
                    login there.
                  </p>

                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full text-muted-foreground hover:text-foreground text-xs"
                    onClick={() => {
                      setPasswordVerified(false);
                      setError("");
                      hasTriggeredRef.current = false;
                    }}
                    data-ocid="admin.login.cancel.button"
                  >
                    Cancel and go back
                  </Button>
                </motion.div>
              ) : (
                /* ── Password Form ────────────────────────────────────── */
                <motion.div
                  key="password-form"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.3 }}
                >
                  <p className="text-muted-foreground text-sm text-center mb-8">
                    Enter your admin password to manage EduPortal content
                  </p>

                  {/* Error */}
                  {error && (
                    <Alert
                      className="mb-4 border-destructive/40 bg-destructive/10"
                      data-ocid="admin.login.error_state"
                    >
                      <AlertCircle className="w-4 h-4 text-destructive" />
                      <AlertDescription className="text-destructive text-sm">
                        {error}
                      </AlertDescription>
                    </Alert>
                  )}

                  {/* Form */}
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-1.5">
                      <Label
                        htmlFor="admin-password"
                        className="text-sm font-medium"
                      >
                        Admin Password
                      </Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          id="admin-password"
                          type="password"
                          data-ocid="admin.password.input"
                          value={password}
                          onChange={(e) => {
                            setPassword(e.target.value);
                            if (error) setError("");
                          }}
                          placeholder="Enter admin password"
                          className="pl-10 bg-muted/30 border-border focus:border-primary/50"
                          autoComplete="current-password"
                          autoFocus
                          disabled={isInitializing}
                        />
                      </div>
                    </div>

                    <Button
                      type="submit"
                      className="w-full bg-primary/20 text-primary border border-primary/40 hover:bg-primary/30 glow-cyan font-display font-semibold text-base h-12"
                      data-ocid="admin.login.button"
                      disabled={isInitializing}
                      variant="outline"
                    >
                      {isInitializing ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Initializing...
                        </>
                      ) : (
                        <>
                          <Shield className="w-4 h-4 mr-2" />
                          Login as Admin
                        </>
                      )}
                    </Button>
                  </form>

                  <p className="text-center text-xs text-muted-foreground mt-4">
                    Only administrators can access this portal. Public content
                    is{" "}
                    <a href="/" className="text-primary hover:underline">
                      freely available
                    </a>
                    .
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </main>
  );
}
