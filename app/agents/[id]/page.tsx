import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DemoMount } from "@/components/agent-demo/DemoMount";
import { agents } from "@/lib/content";
import { agentPages, type AgentPageId } from "@/lib/agent-pages";
import { site } from "@/lib/site";

export function generateStaticParams() {
  return Object.keys(agentPages).map((id) => ({ id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const page = agentPages[id as AgentPageId];
  return page ? { title: `${page.title} · ${site.title}`, description: page.problem } : {};
}

export default async function AgentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!(id in agentPages)) notFound();
  const key = id as AgentPageId;
  const page = agentPages[key];
  const agent = agents.find((a) => a.id === key)!;
  const others = agents.filter((a) => a.id !== key);

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-line bg-ink/85 backdrop-blur-xl">
        <div className="shell flex h-16 items-center justify-between gap-4">
          <Link href="/#agents" className="flex items-center gap-2 text-sm text-mute transition-colors hover:text-fg">
            <ArrowLeft size={16} aria-hidden="true" />
            Back to the portfolio
          </Link>
          <Link href="/" className="flex items-center gap-2.5">
            <img src="/images/avatar.jpg" alt="" width={32} height={32} className="size-8 rounded-full object-cover ring-1 ring-line-strong" />
            <span className="font-display text-sm font-semibold">{site.name}</span>
          </Link>
        </div>
      </header>

      <main id="main" className="shell py-12 lg:py-16">
        <p className="text-sm font-medium text-mint">Working demo · {agent.kicker}</p>
        <h1 className="mt-3 text-[clamp(2rem,4.6vw,3.25rem)] font-semibold leading-[1.05] tracking-[-0.03em]">{page.title}</h1>
        <p className="mt-4 max-w-2xl text-[1.0625rem] text-mute">{agent.summary}</p>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          <div className="panel p-5">
            <p className="text-sm font-medium text-amber">The problem</p>
            <p className="mt-2 text-[0.9375rem] text-mute">{page.problem}</p>
          </div>
          <div className="panel p-5">
            <p className="text-sm font-medium text-mint">What the agent does</p>
            <ul className="mt-2 flex flex-col gap-1.5 text-[0.9375rem] text-mute">
              {page.does.map((d) => (
                <li key={d} className="flex gap-2"><span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-mint" />{d}</li>
              ))}
            </ul>
          </div>
          <div className="panel p-5">
            <p className="text-sm font-medium text-iris">How this demo is built</p>
            <p className="mt-2 text-[0.9375rem] text-mute">
              Sample data, with the agent&apos;s logic running in your browser, so you can try it without signing up. {page.real}
            </p>
            <p className="mt-3 text-xs text-dim">Built with {page.built.join(", ")}.</p>
          </div>
        </div>

        <h2 className="mt-14 text-[length:var(--text-h3)] font-semibold tracking-tight">Try it yourself</h2>
        <div className="mt-5">
          <DemoMount id={key} />
        </div>

        <div className="mt-16 border-t border-line pt-10">
          <p className="font-medium">See the other agents</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {others.map((o) => (
              <Link key={o.id} href={`/agents/${o.id}`} className="panel group p-5 transition-colors hover:border-mint/40">
                <p className="text-sm text-mute">{o.kicker}</p>
                <p className="mt-1 flex items-center gap-2 text-lg font-medium tracking-tight">
                  {o.name}
                  <ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
                </p>
                <p className="mt-2 text-sm text-mute">{o.summary}</p>
              </Link>
            ))}
          </div>
          <Link href="/#contact" className="btn btn-primary mt-8">
            Want one of these for your business? Talk to me
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </main>
    </>
  );
}
