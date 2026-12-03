import { ArrowUpRight } from "lucide-react";
import { Reveal } from "./Reveal";

const TALENSER_URL = "https://talenser.com";

// What Sai Kiran built at Talenser, in plain English. Facts match the resume (lib/resume.ts).
const work = [
  { area: "Website (frontend)", text: "Designed and built the screens people use, including the job posting flow." },
  { area: "Backend", text: "Built the server side behind the platform and connected its systems with APIs and webhooks." },
  { area: "AI voice agent", text: "Answers incoming calls and questions on its own, so the team does less manual follow-up." },
  { area: "Job market insights", text: "An automation that turns raw job data into trending roles and salary insights." },
  { area: "Email automation", text: "AI-written outreach emails and replies, so nobody types the same email again and again." },
  { area: "Blog automation", text: "Writes and publishes blog posts on a fixed schedule." },
  { area: "Testing and release", text: "Reviewed, tested and fixed the code before every release, so it works in production." },
];

export function TalenserWork() {
  return (
    <div id="talenser" className="shell pb-20 lg:pb-32">
      <Reveal className="panel overflow-hidden">
        <div className="grid lg:grid-cols-[1.15fr_1fr]">
          <a
            href={TALENSER_URL}
            target="_blank"
            rel="noopener"
            aria-label="Open the Talenser website in a new tab"
            className="group relative block overflow-hidden border-b border-line bg-black lg:border-b-0 lg:border-r"
          >
            <img
              src="/images/talenser-site.jpg"
              alt="The Talenser website home page: Prove your skills. Get discovered. Get hired."
              width={1600}
              height={736}
              loading="lazy"
              className="h-full w-full object-cover object-left-top transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
            />
            <span className="absolute inset-0 grid place-items-center bg-black/0 transition-colors duration-300 group-hover:bg-black/45">
              <span className="flex translate-y-2 items-center gap-2 rounded-full bg-mint px-4 py-2 text-sm font-medium text-ink opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                Visit talenser.com
                <ArrowUpRight size={15} aria-hidden="true" />
              </span>
            </span>
            <span className="absolute left-3 top-3 rounded-full bg-black/70 px-3 py-1 text-xs text-fg/90 backdrop-blur">
              talenser.com · live
            </span>
          </a>

          <div className="p-6 sm:p-9">
            <p className="text-sm font-medium text-mint">My main project · Jan 2026 to now</p>
            <h3 className="mt-3 text-[clamp(1.5rem,2.6vw,2rem)] font-semibold leading-tight tracking-[-0.02em]">
              What I built at Talenser
            </h3>
            <p className="mt-3 text-[0.9375rem] text-mute">
              Talenser is a hiring platform. Job seekers prove their skills with tests and a verified
              profile, and companies hire people who have already shown what they can do. I built about
              80% of it, end to end, as an AI-Native Full Stack Developer: first as an intern, full-time
              from June 2026.
            </p>

            <ul className="mt-6 flex flex-col gap-3">
              {work.map((w) => (
                <li key={w.area} className="flex gap-3 text-[0.9375rem]">
                  <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-mint" />
                  <span>
                    <span className="font-medium text-fg">{w.area}:</span>{" "}
                    <span className="text-mute">{w.text}</span>
                  </span>
                </li>
              ))}
            </ul>

            <p className="mt-6 text-sm text-dim">
              Built with Claude Code, OpenAI Codex, n8n, REST APIs and webhooks.
            </p>

            <a href={TALENSER_URL} target="_blank" rel="noopener" className="btn btn-primary mt-7">
              Visit the Talenser website
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
      </Reveal>
    </div>
  );
}
