import Image from "next/image";
import { laxmiHeights as lh } from "@/lib/laxmi-heights";
import { CtaButton } from "../ui/CtaButton";
import { DotGrid } from "../ui/Decor";
import { Reveal } from "../ui/Reveal";
import { Accent, SectionHeading } from "../ui/SectionHeading";
import { Section } from "./Band";

/** The number is only printed once the placeholder in lib/laxmi-heights.ts is replaced. */
const hasRealNumber = !/X{3,}/.test(lh.rera);

/** MahaRERA QR code for Laxmi Heights, linking to its page on the official register. */
export function ReraSection() {
  return (
    <Section id="maharera" spacing="sm" className="scroll-mt-32">
      <div className="relative isolate grid items-center gap-10 overflow-hidden rounded-[2rem] bg-forest-900 px-6 py-10 sm:px-10 sm:py-12 md:grid-cols-[1fr_auto] md:gap-14 lg:px-16">
        <DotGrid className="-bottom-4 left-1/2 h-20 w-32" tone="text-gold-500/20" />

        <div>
          <SectionHeading
            tone="light"
            eyebrow="MahaRERA"
            title={
              <>
                Verify Laxmi Heights on <Accent>MahaRERA.</Accent>
              </>
            }
            lede="Scan the QR code to open the project's page on the official Maharashtra Real Estate Regulatory Authority website and check its registration details for yourself."
          />
          {hasRealNumber && (
            <Reveal delay={200}>
              <p className="mt-6 font-semibold text-gold-400 lining-nums">{lh.rera}</p>
            </Reveal>
          )}
          <Reveal delay={240}>
            <div className="mt-8 flex flex-wrap gap-3">
              <CtaButton href={lh.reraUrl} external variant="gold" size="md" icon="arrowUpRight">
                View on MahaRERA
              </CtaButton>
              <CtaButton href="/projects/laxmi-heights" variant="light" size="md">
                Explore Laxmi Heights
              </CtaButton>
            </div>
          </Reveal>
        </div>

        <Reveal delay={160} className="mx-auto">
          {/* White on purpose: scanners need the clear margin around the code. */}
          <a
            href={lh.reraUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="block w-60 rounded-3xl bg-white p-4 text-center shadow-xl shadow-forest-950/40 transition-transform duration-300 hover:-translate-y-1 sm:w-64"
          >
            <Image
              src="/media/maharera-qr.webp"
              alt="QR code opening the Laxmi Heights project page on the MahaRERA website"
              width={640}
              height={637}
              className="h-auto w-full"
            />
            <span className="mt-2 block pb-1 text-[0.8rem] font-semibold text-forest-800">Scan to verify Laxmi Heights</span>
          </a>
        </Reveal>
      </div>
    </Section>
  );
}
