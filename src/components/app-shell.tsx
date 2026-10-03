import { Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

const nav = [
  { to: "/dashboard", label: "Overview" },
  { to: "/members", label: "Members" },
  { to: "/leads", label: "Leads & trials" },
  { to: "/classes", label: "Timetable" },
  { to: "/attendance", label: "Attendance" },
  { to: "/programs", label: "Programs & belts" },
  { to: "/profile", label: "My profile" },
] as const;

export function useAccountRole() {
  return useQuery({
    queryKey: ["account-role"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("bootstrap_account");
      if (error) throw error;
      return data as string;
    },
    staleTime: Infinity,
  });
}

export const STAFF = ["owner", "administrator", "manager", "instructor", "assistant_instructor", "front_desk"];

export function AppShell({ title, subtitle, actions, children }: { title: string; subtitle?: string; actions?: ReactNode; children: ReactNode }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const role = useAccountRole();
  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }
  const isStaff = role.data ? STAFF.includes(role.data) : false;
  const links = nav.filter((n) => isStaff || n.to === "/dashboard" || n.to === "/profile" || n.to === "/classes");
  const linkCls = "rounded-md px-3 py-2 text-sm text-muted-foreground hover:text-foreground";
  return (
    <main className="dojo-grid min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1400px] items-center gap-3 px-4 sm:px-6">
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setOpen(!open)} aria-label="Toggle navigation">{open ? <X /> : <Menu />}</Button>
          <Link to="/dashboard" className="flex shrink-0 items-center gap-2"><span className="grid size-8 place-items-center rounded-md bg-primary font-display text-base text-primary-foreground">D</span><span className="hidden font-display text-base uppercase sm:inline">DANKETSU KARATE-DO</span></Link>
          <nav className="ml-auto hidden items-center gap-1 lg:flex">{links.map((n) => <Link key={n.to} to={n.to} className={linkCls} activeProps={{ className: "rounded-md border border-border bg-secondary px-3 py-2 text-sm text-foreground" }}>{n.label}</Link>)}</nav>
          <div className="ml-auto flex items-center gap-2 lg:ml-3">
            {role.data && <span className="hidden rounded border border-border px-2 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-status sm:inline">{role.data.replace("_", " ")}</span>}
            <Button variant="panel" size="sm" onClick={signOut}>Sign out</Button>
          </div>
        </div>
        {open && <nav className="grid grid-cols-2 gap-1 border-t border-border p-3 lg:hidden">{links.map((n) => <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className={linkCls}>{n.label}</Link>)}</nav>}
      </header>
      <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div><h1 className="font-display text-4xl uppercase leading-none sm:text-5xl">{title}</h1>{subtitle && <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>}</div>
          {actions}
        </div>
        {role.isError ? <p className="text-sm text-destructive">Could not load your account: {(role.error as Error).message}</p> : children}
      </div>
    </main>
  );
}
