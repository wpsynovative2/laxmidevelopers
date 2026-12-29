"use client";

import { site } from "@/lib/site";
import { CtaButton } from "../ui/CtaButton";
import { Icon } from "../ui/Icon";
import { Modal } from "./Modal";

/** The "Contact Us Now" popup: direct ways to reach the team, with no form. */
export function ContactModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} title="Contact Us Now" subtitle="Prefer to talk? Our team is one call or message away.">
      <div className="grid gap-3 sm:grid-cols-2">
        <CtaButton href={`tel:${site.phoneHref}`} external variant="gold" size="lg" icon="phone">
          Call Now
        </CtaButton>
        <CtaButton href={`https://wa.me/${site.whatsapp}`} external variant="primary" size="lg" icon="whatsapp">
          WhatsApp Us
        </CtaButton>
      </div>

      <section className="mt-6 rounded-2xl border border-cream-300/70 bg-cream-100 p-5">
        <h3 className="font-display text-lg text-forest-800">Laxmi Heights</h3>
        <ul className="mt-3 space-y-3 text-[0.92rem] text-ink-900">
          <li>
            <a href={`tel:${site.phoneHref}`} className="flex items-center gap-3 transition-colors hover:text-forest-600">
              <Icon name="phone" className="size-4.5 shrink-0 text-forest-600" />
              {site.phone}
            </a>
          </li>
          <li>
            <a href={`mailto:${site.emails.sales}`} className="flex items-center gap-3 transition-colors hover:text-forest-600">
              <Icon name="mail" className="size-4.5 shrink-0 text-forest-600" />
              {site.emails.sales}
            </a>
          </li>
          <li>
            <a
              href={site.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-3 leading-relaxed transition-colors hover:text-forest-600"
            >
              <Icon name="pin" className="mt-1 size-4.5 shrink-0 text-forest-600" />
              {site.address.full}
            </a>
          </li>
        </ul>
      </section>
    </Modal>
  );
}
