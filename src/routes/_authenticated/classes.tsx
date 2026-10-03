import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { ResourcePage, WEEKDAYS } from "@/components/resource-page";

const t = "Timetable | DANKETSU KARATE-DO", d = "Weekly recurring classes, rooms, instructors, and capacity.";
export const Route = createFileRoute("/_authenticated/classes")({
  head: () => ({ meta: [{ title: t }, { name: "description", content: d }, { property: "og:title", content: t }, { property: "og:description", content: d }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: () => (
    <AppShell title="Timetable" subtitle="Weekly recurring classes.">
      <ResourcePage table="classes" noun="class" order="weekday" fields={[
        { name: "name", label: "Class name", required: true, list: true },
        { name: "weekday", label: "Day", type: "select", required: true, list: true, options: WEEKDAYS.map((w, i) => ({ value: String(i), label: w })) },
        { name: "start_time", label: "Start", type: "time", required: true, list: true },
        { name: "duration_minutes", label: "Minutes", type: "number", defaultValue: "60", list: true },
        { name: "program_id", label: "Program", lookup: { table: "programs", label: "name" }, list: true },
        { name: "room", label: "Room", list: true },
        { name: "instructor_name", label: "Instructor", list: true },
        { name: "capacity", label: "Capacity", type: "number", defaultValue: "20", list: true },
      ]} />
    </AppShell>
  ),
});
