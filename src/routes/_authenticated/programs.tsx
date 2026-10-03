import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { ResourcePage } from "@/components/resource-page";

const t = "Programs & belts | DANKETSU KARATE-DO", d = "Training programs, belt ranks, and grading requirements.";
export const Route = createFileRoute("/_authenticated/programs")({
  head: () => ({ meta: [{ title: t }, { name: "description", content: d }, { property: "og:title", content: t }, { property: "og:description", content: d }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: () => (
    <AppShell title="Programs & belts" subtitle="What you teach and how students progress.">
      <h2 className="mb-3 font-condensed text-lg font-bold uppercase">Programs</h2>
      <ResourcePage table="programs" noun="program" order="name" fields={[
        { name: "name", label: "Name", required: true, list: true },
        { name: "age_group", label: "Age group", list: true },
        { name: "description", label: "Description", list: true, type: "textarea" },
      ]} />
      <h2 className="mb-3 mt-8 font-condensed text-lg font-bold uppercase">Belt ranks</h2>
      <ResourcePage table="ranks" noun="belt" order="sort_order" fields={[
        { name: "sort_order", label: "Order", type: "number", required: true, list: true },
        { name: "name", label: "Name", required: true, list: true },
        { name: "color", label: "Colour", required: true, list: true },
        { name: "requirements", label: "Grading requirements (kata, techniques)", type: "textarea", list: true },
      ]} />
    </AppShell>
  ),
});
