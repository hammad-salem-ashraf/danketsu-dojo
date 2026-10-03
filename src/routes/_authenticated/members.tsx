import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { ResourcePage } from "@/components/resource-page";

const t = "Members | DANKETSU KARATE-DO", d = "Student and family records, belts, guardians, and emergency details.";
export const Route = createFileRoute("/_authenticated/members")({
  head: () => ({ meta: [{ title: t }, { name: "description", content: d }, { property: "og:title", content: t }, { property: "og:description", content: d }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: () => (
    <AppShell title="Members" subtitle="Students, guardians, belts and emergency details.">
      <ResourcePage table="members" noun="member" order="full_name" fields={[
        { name: "full_name", label: "Full name", required: true, list: true },
        { name: "date_of_birth", label: "Date of birth", type: "date", list: true },
        { name: "rank_id", label: "Belt", lookup: { table: "ranks", label: "name" }, list: true },
        { name: "program_id", label: "Program", lookup: { table: "programs", label: "name" }, list: true },
        { name: "phone", label: "Phone" },
        { name: "email", label: "Email", type: "email" },
        { name: "guardian_name", label: "Guardian name", list: true },
        { name: "guardian_phone", label: "Guardian phone" },
        { name: "emergency_contact", label: "Emergency contact" },
        { name: "status", label: "Status", type: "select", required: true, list: true, defaultValue: "active", options: [{ value: "active", label: "Active" }, { value: "paused", label: "Paused" }, { value: "left", label: "Left" }] },
        { name: "medical_notes", label: "Medical notes (staff only)", type: "textarea" },
      ]} />
    </AppShell>
  ),
});
