import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { ArrowLeft, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({ meta: [{ title: "Reset password | DANKETSU KARATE-DO" }, { name: "description", content: "Request a secure DANKETSU KARATE-DO password reset link." }, { property: "og:title", content: "Reset password | DANKETSU KARATE-DO" }, { property: "og:description", content: "Request a secure DANKETSU KARATE-DO password reset link." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }), component: ForgotPassword,
});
function ForgotPassword() {
  const [message, setMessage] = useState(""); const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); const email = String(new FormData(event.currentTarget).get("email") ?? ""); const result = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` }); if (result.error) setError(result.error.message); else setMessage("Check your email for a secure reset link."); }
  return <main className="dojo-grid grid min-h-screen place-items-center bg-background px-5"><div className="w-full max-w-md rounded-lg border border-border bg-card/80 p-6 backdrop-blur-xl"><Mail className="size-8 text-primary"/><h1 className="mt-5 font-display text-4xl uppercase tracking-normal">Reset password</h1><p className="mt-2 text-sm text-muted-foreground">We’ll send a secure reset link to your account email.</p><form onSubmit={submit} className="mt-6 space-y-4"><div className="space-y-2"><Label htmlFor="email">Email address</Label><Input id="email" name="email" type="email" required/></div>{error && <p className="text-sm text-destructive">{error}</p>}{message && <p className="text-sm text-success">{message}</p>}<Button className="w-full" variant="dojo" type="submit">Send reset link</Button></form><Button asChild variant="ghost" className="mt-4 w-full"><a href="/auth"><ArrowLeft/>Back to sign in</a></Button></div></main>;
}