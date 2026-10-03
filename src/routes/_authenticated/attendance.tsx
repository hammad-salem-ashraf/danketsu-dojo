import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AppShell } from "@/components/app-shell";
import { WEEKDAYS } from "@/components/resource-page";
import { supabase } from "@/integrations/supabase/client";

const t = "Attendance | DANKETSU KARATE-DO", d = "Take class registers and record student check-ins.";
export const Route = createFileRoute("/_authenticated/attendance")({
  head: () => ({ meta: [{ title: t }, { name: "description", content: d }, { property: "og:title", content: t }, { property: "og:description", content: d }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: AttendancePage,
});

const STATUSES = ["present", "late", "absent", "excused"] as const;

function AttendancePage() {
  const qc = useQueryClient();
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [classId, setClassId] = useState("");
  const classes = useQuery({ queryKey: ["classes"], queryFn: async () => { const { data, error } = await supabase.from("classes").select("*").order("weekday"); if (error) throw error; return data; } });
  const members = useQuery({ queryKey: ["members"], queryFn: async () => { const { data, error } = await supabase.from("members").select("*").order("full_name"); if (error) throw error; return data; } });
  const weekday = new Date(date + "T12:00:00").getDay();
  const todays = (classes.data ?? []).filter((c) => c.weekday === weekday);
  const active = classId || todays[0]?.id || "";
  const cls = classes.data?.find((c) => c.id === active);
  const roster = (members.data ?? []).filter((m) => m.status === "active" && (!cls?.program_id || !m.program_id || m.program_id === cls.program_id));
  const records = useQuery({ queryKey: ["attendance", active, date], enabled: !!active, queryFn: async () => { const { data, error } = await supabase.from("attendance").select("*").eq("class_id", active).eq("session_date", date); if (error) throw error; return data; } });
  const mark = useMutation({
    mutationFn: async ({ member_id, status }: { member_id: string; status: string }) => {
      const { error } = await supabase.from("attendance").upsert({ class_id: active, member_id, session_date: date, status }, { onConflict: "class_id,member_id,session_date" });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["attendance", active, date] }),
  });
  const present = (records.data ?? []).filter((r) => r.status === "present" || r.status === "late").length;

  return (
    <AppShell title="Attendance" subtitle="Pick a date and class, then mark each student.">
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <div className="space-y-2"><Label htmlFor="date">Date</Label><Input id="date" type="date" value={date} onChange={(e) => { setDate(e.target.value); setClassId(""); }} /></div>
        <div className="space-y-2"><Label htmlFor="cls">Class</Label>
          <select id="cls" value={active} onChange={(e) => setClassId(e.target.value)} className="h-9 min-w-64 rounded-md border border-input bg-background px-3 text-sm">
            {todays.length === 0 && <option value="">No classes on {WEEKDAYS[weekday]}</option>}
            {todays.map((c) => <option key={c.id} value={c.id}>{c.start_time.slice(0, 5)} · {c.name}</option>)}
          </select>
        </div>
        {cls && <p className="font-mono text-xs text-status">{present} / {cls.capacity} checked in</p>}
      </div>
      {!active ? <p className="rounded-lg border border-border bg-card/70 p-8 text-center text-muted-foreground">No class scheduled on this day. Add one in the Timetable.</p> :
        roster.length === 0 ? <p className="rounded-lg border border-border bg-card/70 p-8 text-center text-muted-foreground">No active members yet. Add members first.</p> :
        <div className="grid gap-2">{roster.map((m) => {
          const current = records.data?.find((r) => r.member_id === m.id)?.status;
          return <div key={m.id} className="flex flex-wrap items-center gap-3 rounded-md border border-border bg-card/75 p-3">
            <span className="flex-1 font-semibold">{m.full_name}</span>
            <div className="flex gap-1">{STATUSES.map((s) => <button key={s} onClick={() => mark.mutate({ member_id: m.id, status: s })} className={`rounded px-3 py-1.5 text-xs capitalize ${current === s ? "bg-primary text-primary-foreground" : "border border-border text-muted-foreground hover:text-foreground"}`}>{s}</button>)}</div>
          </div>;
        })}</div>}
    </AppShell>
  );
}
