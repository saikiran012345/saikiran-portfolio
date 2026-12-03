import { nav, site } from "@/lib/site";
import { Logo } from "./Nav";

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="shell flex flex-col gap-8 py-12 md:flex-row md:items-center md:justify-between">
        <div>
          <Logo />
          <p className="mt-3 max-w-xs text-sm text-mute">{site.tagline}. Built in Hyderabad.</p>
        </div>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-6 gap-y-1">
            {nav.map((item) => (
              <li key={item.href}>
                <a href={item.href} className="flex min-h-11 items-center text-sm text-mute transition-colors hover:text-fg">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="shell border-t border-line py-6">
        <p className="text-xs text-dim">
          © {new Date().getFullYear()} Palle Saikiran Reddy. I designed, wrote and built this site myself. Agent runs shown on this site are simulations on sample data.
        </p>
      </div>
    </footer>
  );
}
