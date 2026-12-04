import type { Metadata } from "next";
import { ResumeDocument, resumeDocCss } from "@/components/ResumeDocument";
import { resume } from "@/lib/resume";

export const metadata: Metadata = {
  title: `${resume.name} · Resume`,
  robots: { index: false },
  openGraph: {
    title: `${resume.name} · Resume`,
    images: [{ url: "/og-resume.jpg", width: 1200, height: 630, alt: "AI full stack and automation" }],
  },
};

// Print-only page. Printed to PDF by: npm run resume:pdf
export default function ResumePage() {
  return (
    <main className="resume-print">
      <style>{`
        @page { size: A4; margin: 10mm 12mm; }
        html { color-scheme: light !important; background: #fff !important; }
        body { background: #fff !important; color: #111 !important; }
        body > div[aria-hidden] { display: none !important; }
        body::before { display: none !important; }
        .resume-print { max-width: 186mm; margin: 0 auto; padding: 0; }
        @media screen { .resume-print { padding: 32px 24px; } }
        ${resumeDocCss}
        .resume-print .resume-doc { line-height: 1.28; }
      `}</style>
      <ResumeDocument />
    </main>
  );
}
