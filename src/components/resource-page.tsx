import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { Plus, Search, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export type Field = {
  name: string;
  label: string;
  type?: "text" | "date" | "time" | "number" | "email" | "select" | "textarea";
  options?: Array<{ value: string; label: string }>;
  lookup?: { table: "programs" | "ranks"; label: string };
  required?: boolean;
  list?: boolean;
  defaultValue?: string;
};

type Row = Record<string, unknown> & { id: string };
type Table = "members" | "leads" | "classes" | "programs" | "ranks";

function useLookup(table?: "programs" | "ranks") {
  return useQuery({
    queryKey: [table, "lookup"],
    enabled: !!table,
    queryFn: async () => {
      const { data, error } = await supabase.from(table!).select("id,name");
      if (error) throw error;
      return data;
    },
  });
}

export function ResourcePage({ table, fields, order, noun, render }: { table: Table; fields: Field[]; order: string; noun: string; render?: Record<string, (row: Row) => React.ReactNode> }) {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const programs = useLookup(fields.some((f) => f.lookup?.table === "programs") ? "programs" : undefined);
  const ranks = useLookup(fields.some((f) => f.lookup?.table === "ranks") ? "ranks" : undefined);
  const lookups = { programs: programs.data ?? [], ranks: ranks.data ?? [] };
  const rows = useQuery({
    queryKey: [table],
    queryFn: async () => {
      const { data, error } = await supabase.from(table).select("*").order(order);
      if (error) throw error;
      return data as unknown as Row[];
    },
  });
  const create = useMutation({
    mutationFn: async (payload: Record<string, unknown>) => {
      const { error } = await supabase.from(table).insert(payload as never);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: [table] }); setOpen(false); setError(""); },
    onError: (e) => setError((e as Error).message),
  });
  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from(table).delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: [table] }),
  });
  const update = useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: Record<string, unknown> }) => {
      const { error } = await supabase.from(table).update(patch as never).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: [table] }),
  });

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const payload: Record<string, unknown> = {};
    for (const f of fields) {
      const v = String(form.get(f.name) ?? "").trim();
      payload[f.name] = v === "" ? null : f.type === "number" ? Number(v) : v;
    }
    create.mutate(payload);
  }

  function display(row: Row, f: Field) {
    if (render?.[f.name]) return render[f.name](row);
    const v = row[f.name];
    if (v == null || v === "") return <span className="text-muted-foreground">—</span>;
    if (f.lookup) return lookups[f.lookup.table].find((l) => l.id === v)?.name ?? "—";
    if (f.type === "select") return f.options?.find((o) => o.value === String(v))?.label ?? String(v);
    if (f.type === "time") return String(v).slice(0, 5);
    return String(v);
  }

  const listFields = fields.filter((f) => f.list);
  const filtered = (rows.data ?? []).filter((r) => !search || JSON.stringify(r).toLowerCase().includes(search.toLowerCase()));
  const stageField = fields.find((f) => f.name === "stage" || f.name === "status");

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <div className="relative min-w-56 flex-1"><Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" /><Input className="pl-9" placeholder={`Search ${noun}s`} value={search} onChange={(e) => setSearch(e.target.value)} /></div>
        <Button variant="dojo" onClick={() => setOpen(!open)}>{open ? <X /> : <Plus />}{open ? "Close" : `Add ${noun}`}</Button>
      </div>
      {open && (
        <form onSubmit={submit} className="grid gap-4 rounded-lg border border-border bg-card/80 p-4 backdrop-blur sm:grid-cols-2 lg:grid-cols-3">
          {fields.map((f) => (
            <div key={f.name} className={`space-y-2 ${f.type === "textarea" ? "sm:col-span-2 lg:col-span-3" : ""}`}>
              <Label htmlFor={f.name}>{f.label}{f.required && " *"}</Label>
              {f.type === "select" || f.lookup ? (
                <select id={f.name} name={f.name} required={f.required} defaultValue={f.defaultValue ?? ""} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                  {!f.required && <option value="">—</option>}
                  {(f.lookup ? lookups[f.lookup.table].map((l) => ({ value: l.id, label: l.name })) : f.options ?? []).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              ) : f.type === "textarea" ? (
                <textarea id={f.name} name={f.name} rows={3} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
              ) : (
                <Input id={f.name} name={f.name} type={f.type ?? "text"} required={f.required} defaultValue={f.defaultValue} />
              )}
            </div>
          ))}
          {error && <p role="alert" className="text-sm text-destructive sm:col-span-2 lg:col-span-3">{error}</p>}
          <Button type="submit" variant="dojo" disabled={create.isPending} className="sm:col-span-2 lg:col-span-3">{create.isPending ? "Saving…" : `Save ${noun}`}</Button>
        </form>
      )}
      <div className="overflow-x-auto rounded-lg border border-border bg-card/75 backdrop-blur">
        <table className="w-full min-w-[640px] text-sm">
          <thead><tr className="border-b border-border text-left font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">{listFields.map((f) => <th key={f.name} className="px-4 py-3">{f.label}</th>)}<th className="w-12" /></tr></thead>
          <tbody>
            {rows.isLoading && <tr><td colSpan={99} className="px-4 py-6 text-muted-foreground">Loading…</td></tr>}
            {rows.isError && <tr><td colSpan={99} className="px-4 py-6 text-destructive">{(rows.error as Error).message}</td></tr>}
            {!rows.isLoading && filtered.length === 0 && <tr><td colSpan={99} className="px-4 py-10 text-center text-muted-foreground">No {noun}s yet. Use “Add {noun}” to create the first one.</td></tr>}
            {filtered.map((row) => (
              <tr key={row.id} className="border-b border-border/60 last:border-0 hover:bg-secondary/40">
                {listFields.map((f) => (
                  <td key={f.name} className="px-4 py-3">
                    {f === stageField && f.options ? (
                      <select aria-label={f.label} value={String(row[f.name] ?? "")} onChange={(e) => update.mutate({ id: row.id, patch: { [f.name]: e.target.value } })} className="rounded border border-border bg-background px-2 py-1 text-xs">
                        {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                      </select>
                    ) : display(row, f)}
                  </td>
                ))}
                <td className="px-2"><Button variant="ghost" size="icon" aria-label={`Delete ${noun}`} onClick={() => confirm(`Delete this ${noun}?`) && remove.mutate(row.id)}><Trash2 /></Button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
