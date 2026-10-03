import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { ResourcePage } from "@/components/resource-page";

const t = "Leads & trials | DANKETSU KARATE-DO", d = "Track enquiries, trial classes, and enrolment follow-up.";
export const Route = createFileRoute("/_authenticated/leads")({
  head: () => ({ meta: [{ title: t }, { name: "description", content: d }, { property: "og:title", content: t }, { property: "og:description", content: d }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: () => (
    <AppShell title="Leads & trials" subtitle="Enquiries through to enrolment. Change the stage right in the list.">
      <ResourcePage table="leads" noun="lead" order="created_at" fields={[
        { name: "full_name", label: "Name", required: true, list: true },
        { name: "phone", label: "Phone", list: true },
        { name: "email", label: "Email", type: "email" },
        { name: "source", label: "Source", list: true },
        { name: "trial_date", label: "Trial date", type: "date", list: true },
        { name: "stage", label: "Stage", type: "select", required: true, list: true, defaultValue: "new", options: [{ value: "new", label: "New" }, { value: "contacted", label: "Contacted" }, { value: "trial_booked", label: "Trial booked" }, { value: "trial_done", label: "Trial done" }, { value: "enrolled", label: "Enrolled" }, { value: "lost", label: "Lost" }] },
        { name: "notes", label: "Notes", type: "textarea" },
      ]} />
    </AppShell>
  ),
});
