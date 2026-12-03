// Brand. Change the name here and it updates across the site, metadata and the voice guide.
export const site = {
  name: "Sai Kiran",
  title: "Sai Kiran's portfolio",
  tagline: "AI agents for the work your team repeats every day",
  description:
    "Sai Kiran builds AI agents that take orders, raise invoices, chase payments and call back leads, then runs and maintains them.",
  email: "pvlpvrglobaltradesolutions@gmail.com",
};

export const nav = [
  { href: "#agents", label: "Agents" },
  { href: "#how", label: "How I work" },
  { href: "#savings", label: "Savings" },
  { href: "#walkthrough", label: "Walkthrough" },
  { href: "#builder", label: "About me" },
  { href: "#certificates", label: "Certificate" },
];

// Optional generated media (see docs/media-prompts.md). Put the file in public/media and set its path here.
export const media: { heroVideo?: string } = {
  heroVideo: undefined, // e.g. "/media/hero-loop.mp4"
};
