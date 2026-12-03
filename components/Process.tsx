import { processSteps } from "@/lib/content";
import { Reveal } from "./Reveal";

export function Process() {
  return (
    <section id="how" aria-labelledby="how-title" className="relative border-y border-line bg-panel/50">
      <div className="shell py-20 lg:py-32">
        <Reveal from="scale" className="mx-auto max-w-3xl text-center">
          
          <h2 id="how-title" className="h2">
            I start with one process and prove it next to your team.
          </h2>
          <p className="lead mx-auto mt-6 max-w-2xl">
            You don&apos;t have to change how the business runs. I learn one process, automate it, and
            stay responsible for it after it goes live.
          </p>
        </Reveal>

        <div className="relative mt-16">
          {/* Track with a pulse travelling along it */}
          <div aria-hidden="true" className="absolute left-0 right-0 top-[1.375rem] hidden h-px overflow-hidden bg-line-strong lg:block">
            <span className="block h-full w-1/4 animate-sweep bg-gradient-to-r from-transparent via-mint to-transparent" />
          </div>

          <ol id="how-steps" className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
            {processSteps.map((step, i) => (
              <li key={step.title} id={`how-step-${i + 1}`} className="rounded-2xl">
                <Reveal delay={i * 0.1}>
                  <span className="relative grid size-11 place-items-center rounded-full border border-line-strong bg-ink font-mono text-sm text-mint">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-6 text-[length:var(--text-h3)] font-medium tracking-tight">{step.title}</h3>
                  <p className="mt-3 text-[0.9375rem] text-mute">{step.text}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
