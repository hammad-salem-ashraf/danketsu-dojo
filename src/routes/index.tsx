import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  beforeLoad: () => {
    throw redirect({ to: "/auth" });
  },
  head: () => ({
    meta: [
      { title: "DANKETSU KARATE-DO | School Management" },
      { name: "description", content: "Manage training, members, attendance, billing, grading, and school operations." },
      { property: "og:title", content: "DANKETSU KARATE-DO | School Management" },
      { property: "og:description", content: "Manage training, members, attendance, billing, grading, and school operations." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});