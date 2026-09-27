import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [{ title: "Choose a new password | DANKETSU KARATE-DO" }, { name: "description", content: "Set a new secure password for your DANKETSU KARATE-DO account." }, { property: "og:title", content: "Choose a new password | DANKETSU KARATE-DO" }, { property: "og:description", content: "Set a new secure password for your DANKETSU KARATE-DO account." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }), component: ResetPassword,
});
function ResetPassword() {
  const navigate = useNavigate(); const [error, setError] = useState("");
  const isRecovery = typeof window !== "undefined" && (window.location.hash.includes("type=recovery") || window.location.search.includes("type=recovery"));
  async function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); const password = String(new FormData(event.currentTarget).get("password") ?? ""); const result = await supabase.auth.updateUser({ password }); if (result.error) setError(result.error.message); else navigate({ to: "/dashboard", replace: true }); }
  return <main className="dojo-grid grid min-h-screen place-items-center bg-background px-5"><div className="w-full max-w-md rounded-lg border border-border bg-card/80 p-6 backdrop-blur-xl"><KeyRound className="size-8 text-primary"/><h1 className="mt-5 font-display text-4xl uppercase tracking-normal">Choose new password</h1>{!isRecovery ? <p className="mt-3 text-sm text-muted-foreground">Open this page from the password-reset link in your email.</p> : <form onSubmit={submit} className="mt-6 space-y-4"><div className="space-y-2"><Label htmlFor="password">New password</Label><Input id="password" name="password" type="password" minLength={8} required autoComplete="new-password"/></div>{error && <p className="text-sm text-destructive">{error}</p>}<Button className="w-full" variant="dojo" type="submit">Update password</Button></form>}</div></main>;
}