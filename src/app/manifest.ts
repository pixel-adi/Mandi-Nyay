import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Mandi Nyay — Har Fasal Ka Sahi Hisaab",
    short_name: "Mandi Nyay",
    description:
      "Voice-first financial assistant for small and marginal Indian farmers.",
    start_url: "/",
    display: "standalone",
    background_color: "#FAF8F2",
    theme_color: "#245C43",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
