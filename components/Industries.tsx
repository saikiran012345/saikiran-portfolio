import { industries } from "@/lib/content";
import { Reveal } from "./Reveal";

export function Industries() {
  return (
    <section id="industries" aria-labelledby="industries-title" className="shell py-20 lg:py-32">
      <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <Reveal from="left" className="lg:sticky lg:top-28 lg:self-start">
          
          <h2 id="industries-title" className="h2">
            Different businesses, the same pattern underneath.
          </h2>
          <p className="lead mt-6">
            Information comes in, someone acts on it, someone follows up. Whether you sell products or
            services, that loop is where the hours go. These are the businesses my demo agents are set up for.
          </p>
        </Reveal>

        <ul id="industries-list">
          {industries.map((item, i) => (
            <li key={item.name}>
              <Reveal from="right" delay={i * 0.06}>
                <div className="group grid gap-1 border-t border-line-strong py-6 transition-colors duration-200 hover:border-mint/60 sm:grid-cols-[3rem_1fr_1fr] sm:items-baseline sm:gap-6">
                  <span aria-hidden="true" className="hidden size-1.5 rounded-full bg-line-strong transition-colors group-hover:bg-mint sm:block" />
                  <h3 className="text-[length:var(--text-h3)] font-medium tracking-tight transition-colors duration-200 group-hover:text-mint">
                    {item.name}
                  </h3>
                  <p className="text-[0.9375rem] text-mute">{item.use}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
