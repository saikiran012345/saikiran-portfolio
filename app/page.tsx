import { Agents } from "@/components/Agents";
import { Calculator } from "@/components/Calculator";
import { Explainer } from "@/components/Explainer";
import { Footer } from "@/components/Footer";
import { Hero } from "@/components/Hero";
import { Builder } from "@/components/Builder";
import { Certificates } from "@/components/Certificates";
import { Industries } from "@/components/Industries";
import { LeadForm } from "@/components/LeadForm";
import { Nav } from "@/components/Nav";
import { Process } from "@/components/Process";
import { Stats } from "@/components/Stats";
import { VoiceGuide } from "@/components/VoiceGuide";

export const dynamic = "force-dynamic";

export default function Home() {
  // The guide is hidden on the live site until it is connected; in development it shows a setup note.
  const guideReady = Boolean(process.env.ELEVENLABS_API_KEY && process.env.ELEVENLABS_AGENT_ID);
  const showGuide = guideReady || process.env.NODE_ENV !== "production";

  return (
    <>
      <Nav />
      <main id="main">
        <Hero />
        <Process />
        <Builder />
        <Certificates />
        <Agents />
        <Explainer />
        <Calculator />
        <Stats />
        <Industries />
        <LeadForm />
      </main>
      <Footer />
      {showGuide && <VoiceGuide />}
    </>
  );
}
