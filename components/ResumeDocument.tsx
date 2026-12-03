import { portfolioUrl, resume } from "@/lib/resume";

// Styles shared by the /resume print page and the on-site resume pop-up.
// Scoped to .resume-doc so they never leak into the rest of the site.
export const resumeDocCss = `
  .resume-doc { font-family: Arial, Helvetica, sans-serif; font-size: 9.9pt; line-height: 1.34; color: #111; background: #fff; }
  .resume-doc h1 { font-family: Arial, Helvetica, sans-serif; font-size: 19pt; letter-spacing: 0.02em; margin: 0; font-weight: 700; }
  .resume-doc .title { font-size: 11pt; font-weight: 700; margin: 2px 0 3px; }
  .resume-doc .contact { font-size: 9.6pt; margin: 1px 0 0; }
  .resume-doc a { color: #1a4fb4; text-decoration: underline; text-underline-offset: 1.5px; }
  .resume-doc h2 { font-family: Arial, Helvetica, sans-serif; font-size: 10.6pt; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; border-bottom: 1px solid #111; padding-bottom: 2px; margin: 9px 0 4px; }
  .resume-doc p { margin: 0; }
  .resume-doc ul { margin: 2px 0 0; padding-left: 15px; list-style: disc; }
  .resume-doc li { margin: 1px 0; padding-left: 2px; }
  .resume-doc .row { display: flex; justify-content: space-between; gap: 12px; }
  .resume-doc .bold { font-weight: 700; }
  .resume-doc .skills p { margin: 1.5px 0; }
`;

// The resume itself. Plain, single-column and ATS-safe. Data lives in lib/resume.ts.
export function ResumeDocument({ className = "" }: { className?: string }) {
  const r = resume;
  return (
    <article className={`resume-doc ${className}`}>
      <h1>{r.name.toUpperCase()}</h1>
      <p className="title">{r.title}</p>
      <p className="contact">
        {r.location} | {r.phone} | <a href={`mailto:${r.email}`}>{r.email}</a>
      </p>
      <p className="contact">
        LinkedIn: <a href={`https://${r.linkedin}`}>{r.linkedin}</a> | GitHub:{" "}
        <a href={`https://${r.github}`}>{r.github}</a> | Portfolio: <a href={portfolioUrl}>{r.portfolio}</a>
      </p>

      <h2>Professional Summary</h2>
      <p>{r.summary}</p>

      <h2>Technical Skills</h2>
      <div className="skills">
        {r.skills.map((s) => (
          <p key={s.group}>
            <span className="bold">{s.group}:</span> {s.items.join(", ")}
          </p>
        ))}
      </div>

      <h2>Professional Experience</h2>
      {r.experience.map((job) => (
        <section key={job.company}>
          <p className="bold">
            {job.company}, {job.location}
          </p>
          {job.roles.map((role) => (
            <div className="row" key={role.title}>
              <span className="bold">{role.title}</span>
              <span>{role.dates}</span>
            </div>
          ))}
          <ul>
            {job.bullets.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        </section>
      ))}

      <h2>Projects</h2>
      {r.projects.map((p) => (
        <section key={p.name}>
          <p>
            <span className="bold">{p.name}</span>
            {p.link && (
              <>
                {" "}| Live: <a href={portfolioUrl}>{r.portfolio}</a>
              </>
            )}
          </p>
          <p>
            <span className="bold">Tech stack:</span> {p.stack}
          </p>
          <ul>
            {p.bullets.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        </section>
      ))}

      <h2>Education</h2>
      <div className="row">
        <span className="bold">{r.education.degree}</span>
      </div>
      <div className="row">
        <span>{r.education.school}</span>
        <span>{r.education.dates}</span>
      </div>
    </article>
  );
}
