// Single source for the resume: the animated card on the site, the /resume print page and the PDF.
// After editing, regenerate the PDF with: npm run resume:pdf

export const portfolioUrl = process.env.NEXT_PUBLIC_PORTFOLIO_URL || "https://saikiran-portfolio-eta.vercel.app";

export const resume = {
  name: "Palle Saikiran Reddy",
  shortName: "Sai Kiran",
  title: "AI Full Stack Developer | AI Automation Engineer",
  location: "Hyderabad, Telangana, India",
  phone: "+91 91825 01246",
  email: "psaikiranreddy8330@gmail.com",
  linkedin: "linkedin.com/in/skreddytech",
  github: "github.com/saikiran012345",
  portfolio: portfolioUrl.replace(/^https?:\/\//, ""),

  summary:
    "AI Full Stack Developer and AI Automation Engineer who ships production web applications, AI voice agents and business process automations using AI-assisted development (Claude Code, OpenAI Codex) and n8n. Built about 80% of the Talenser platform end to end, from requirements to deployment, and was promoted from intern to full-time within six months. Built an AI agents platform with a live ElevenLabs voice agent, a WebGL interface and lead capture in Next.js and TypeScript. A BBA background keeps every build tied to time saved, cost reduced and revenue. Currently at Talenser and available to join within 15 days.",

  skills: [
    {
      group: "AI and Agents",
      items: ["AI Agents", "AI Voice Agents", "Conversational AI", "LLM Integration", "Prompt Engineering", "Generative AI", "ElevenLabs Agents", "Text-to-Speech", "RAG (Retrieval-Augmented Generation)", "Embeddings", "Vector Databases (Cloudflare)", "Machine Learning Fundamentals", "NLP Fundamentals"],
    },
    {
      group: "Automation",
      items: ["n8n", "Workflow Automation", "Business Process Automation", "REST APIs", "Webhooks", "Email Automation", "Content Automation", "Data Pipelines"],
    },
    {
      group: "Full Stack",
      items: ["Next.js", "React", "TypeScript", "JavaScript", "Node.js", "Tailwind CSS", "Three.js", "WebGL", "HTML", "CSS"],
    },
    {
      group: "Tools",
      items: ["Claude Code", "OpenAI Codex", "Git", "GitHub", "Vercel", "Cloudflare", "Docker", "Hostinger VPS", "AI-Assisted Development"],
    },
  ],

  experience: [
    {
      company: "Talenser",
      location: "Hyderabad, India (On-site)",
      roles: [
        { title: "AI-Native Full Stack Developer", dates: "June 2026 – Present" },
        { title: "AI-Native Full Stack Developer (Intern)", dates: "January 2026 – June 2026" },
      ],
      bullets: [
        "Built about 80% of the Talenser platform end to end with AI-assisted development (Claude Code, OpenAI Codex) and n8n, designing and developing both the frontend and the backend, including the job posting flow, from requirements to deployment.",
        "Built AI talent-to-job matching using embeddings, a Cloudflare vector database and RAG (retrieval-augmented generation), so the platform matches candidates to the right roles and companies.",
        "Developed an AI voice agent that handles inbound calls and queries automatically, reducing manual follow-up and support effort.",
        "Built a job-market intelligence automation that turns raw job data into trending-role and salary insights for the business.",
        "Designed AI-driven email automation workflows for outreach and replies, removing repetitive manual work from the team.",
        "Built an automated blog content pipeline that generates and publishes content on a fixed schedule.",
        "Connected systems with REST APIs and webhooks in n8n, and reviewed, tested and debugged generated code before release to keep automations reliable in production.",
      ],
    },
  ],

  projects: [
    {
      name: "AI Agents Business Platform",
      link: true,
      stack: "Next.js, React, TypeScript, Tailwind CSS, Three.js, ElevenLabs Agents API",
      bullets: [
        "Built a full-stack platform that demonstrates three business-process AI agents (order-to-invoice, payment collection, lead-to-appointment) through animated step-by-step runs.",
        "Integrated a live ElevenLabs voice agent over WebRTC with server-issued tokens, an empathetic sales persona, a role-play mode that acts as the visitor's own business agent, and structured lead data collection.",
        "Generated multi-scene narration with the ElevenLabs Text-to-Speech API and synced it to an animated walkthrough player.",
        "Built a validated, consent-based lead capture API, a WebGL particle interface with custom GLSL shaders, and an accessible, responsive UI.",
      ],
    },
  ],

  education: {
    degree: "Bachelor of Business Administration (BBA), Business Administration and Management",
    school: "Osmania University, Hyderabad",
    dates: "2023 – 2026",
  },
};

export type Resume = typeof resume;
