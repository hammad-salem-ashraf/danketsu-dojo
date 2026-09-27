import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight, CheckCircle2, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [
    { title: "Sign in | DANKETSU KARATE-DO" },
    { name: "description", content: "Secure sign-in and registration for DANKETSU KARATE-DO members and staff." },
    { property: "og:title", content: "Sign in | DANKETSU KARATE-DO" },
    { property: "og:description", content: "Secure sign-in and registration for DANKETSU KARATE-DO members and staff." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "register">("signin");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) navigate({ to: "/dashboard", replace: true });
    });
  }, [navigate]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true); setError(""); setMessage("");
    const values = new FormData(event.currentTarget);
    const email = String(values.get("email") ?? "").trim();
    const password = String(values.get("password") ?? "");
    if (mode === "register") {
      const fullName = String(values.get("fullName") ?? "").trim();
      const personType = String(values.get("personType") ?? "student");
      const { data, error: signUpError } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin, data: { full_name: fullName, person_type: personType } } });
      if (signUpError) setError(signUpError.message);
      else if (!data.session) setMessage("Check your email to confirm your account, then return to sign in.");
      else navigate({ to: "/dashboard" });
    } else {
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
      if (signInError) setError(signInError.message);
      else navigate({ to: "/dashboard", replace: true });
    }
    setLoading(false);
  }

  async function handleGoogle() {
    setLoading(true); setError("");
    const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin });
    if (result.error) { setError(result.error.message); setLoading(false); return; }
    if (!result.redirected) navigate({ to: "/dashboard", replace: true });
  }

  return <main className="dojo-grid relative flex min-h-screen overflow-hidden bg-background text-foreground">
    <div className="pointer-events-none absolute inset-y-0 left-0 w-1 bg-primary" />
    <section className="hidden w-[44%] flex-col justify-between border-r border-border bg-card/70 p-12 backdrop-blur-xl lg:flex">
      <Brand />
      <div className="max-w-xl rise">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-primary">One dojo. One clear view.</p>
        <h1 className="mt-4 font-display text-6xl uppercase leading-[0.95] tracking-normal">Train with purpose.<br/><span className="text-primary">Lead with clarity.</span></h1>
        <p className="mt-6 max-w-lg text-lg text-muted-foreground">Members, classes, attendance, progress, payments, and safeguarding—connected for every role.</p>
      </div>
      <div className="grid grid-cols-3 gap-4 border-t border-border pt-6 text-xs text-muted-foreground">
        <div><ShieldCheck className="mb-2 size-5 text-status"/>Private by role</div>
        <div><CheckCircle2 className="mb-2 size-5 text-success"/>Audit ready</div>
        <div><ArrowRight className="mb-2 size-5 text-primary"/>Built to grow</div>
      </div>
    </section>
    <section className="flex flex-1 items-center justify-center px-5 py-10 sm:px-10">
      <div className="w-full max-w-md rise">
        <div className="mb-10 lg:hidden"><Brand /></div>
        <div className="mb-7 flex gap-1 rounded-md border border-border bg-card p-1">
          <Button type="button" variant={mode === "signin" ? "dojo" : "ghost"} className="flex-1" onClick={() => setMode("signin")}>Sign in</Button>
          <Button type="button" variant={mode === "register" ? "dojo" : "ghost"} className="flex-1" onClick={() => setMode("register")}>Register</Button>
        </div>
        <h2 className="font-display text-4xl uppercase tracking-normal">{mode === "signin" ? "Welcome back" : "Join the dojo"}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{mode === "signin" ? "Enter your account details to continue." : "Create an account for approval by the school."}</p>
        <form className="mt-7 space-y-4" onSubmit={handleSubmit}>
          {mode === "register" && <><div className="space-y-2"><Label htmlFor="fullName">Full name</Label><Input id="fullName" name="fullName" required autoComplete="name" placeholder="Your full name" /></div>
          <div className="space-y-2"><Label htmlFor="personType">Register as</Label><select id="personType" name="personType" className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"><option value="student">Student</option><option value="guardian">Parent / Guardian</option><option value="staff">Staff</option></select></div></>}
          <div className="space-y-2"><Label htmlFor="email">Email address</Label><Input id="email" name="email" type="email" required autoComplete="email" placeholder="you@example.com" /></div>
          <div className="space-y-2"><div className="flex justify-between"><Label htmlFor="password">Password</Label>{mode === "signin" && <a href="/forgot-password" className="text-xs text-primary hover:underline">Forgot password?</a>}</div><div className="relative"><Input id="password" name="password" type={showPassword ? "text" : "password"} required minLength={8} autoComplete={mode === "signin" ? "current-password" : "new-password"} className="pr-11"/><Button type="button" variant="ghost" size="icon" aria-label={showPassword ? "Hide password" : "Show password"} className="absolute right-0 top-0" onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff/> : <Eye/>}</Button></div></div>
          {error && <p role="alert" className="rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive-foreground">{error}</p>}
          {message && <p role="status" className="rounded-md border border-success/40 bg-success/10 p-3 text-sm text-success">{message}</p>}
          <Button type="submit" variant="dojo" size="lg" className="w-full" disabled={loading}>{loading ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}<ArrowRight/></Button>
        </form>
        <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border"/>or continue with<span className="h-px flex-1 bg-border"/></div>
        <Button type="button" variant="panel" size="lg" className="w-full" onClick={handleGoogle} disabled={loading}><span className="font-semibold">G</span> Google</Button>
        <p className="mt-6 text-center text-xs text-muted-foreground">By continuing, you agree to the school’s privacy notice and terms.</p>
      </div>
    </section>
  </main>;
}

function Brand() { return <div className="flex items-center gap-3"><div className="grid size-10 place-items-center rounded-md bg-primary font-display text-xl text-primary-foreground">D</div><div><div className="font-display text-xl uppercase leading-none tracking-normal">DANKETSU KARATE-DO</div><div className="mt-1 font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">Discipline · Unity · Progress</div></div></div>; }