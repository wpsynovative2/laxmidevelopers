/**
 * Single source of truth for company-wide details.
 *
 * Everything here was lifted from https://laxmi-developers.com. Where the live
 * site still ships its theme placeholders (the header phone number and the
 * RERA registration), the value is marked PLACEHOLDER — swap those two and the
 * whole site updates.
 */

export const site = {
  name: "Laxmi Developers",
  tagline: "Building Dreams, Creating Futures.",
  url: "https://laxmi-developers.com",
  description:
    "Laxmi Developers builds residential and commercial spaces in Mumbai on a foundation of legal clarity, considered planning and long-term value.",

  phone: "+91 91522 51456",
  phoneHref: "+919152251456",
  /** Used for every WhatsApp link, including the floating button. */
  whatsapp: "919152251456",

  emails: {
    general: "info@laxmi-developers.com",
    sales: "sales@laxmi-developers.com",
  },

  address: {
    line1: "Laxmi Heights, Bhatti Pada Rd",
    line2: "Opposite Parshwa Nath Jain Mandir, Battipada",
    city: "Bhandup West, Mumbai",
    state: "Maharashtra",
    pincode: "400078",
    get full() {
      return `${this.line1}, ${this.line2}, ${this.city}, ${this.state} ${this.pincode}`;
    },
  },

  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Laxmi+Heights+Bhatti+Pada+Rd+Bhandup+West+Mumbai+400078",

  credit: { label: "SYNOVATIVE", note: "Design and developed by" },
} as const;

export type NavLink = { label: string; href: string };

export const primaryNav: NavLink[] = [
  { label: "Home", href: "/" },
  { label: "Our Vision", href: "/about" },
  { label: "Our Projects", href: "/projects" },
  { label: "Work With Us", href: "/career" },
  { label: "Contact Us", href: "/contact" },
];

export type SocialLink = { label: string; href: string; icon: "whatsapp" | "facebook" | "instagram" | "threads" | "linkedin" | "youtube" | "twitter" };

/** PLACEHOLDER — all but WhatsApp open the network's home page until real profile URLs are added. */
export const socialLinks: SocialLink[] = [
  { label: "WhatsApp", href: `https://wa.me/${site.whatsapp}`, icon: "whatsapp" },
  { label: "Facebook", href: "https://facebook.com/", icon: "facebook" },
  { label: "Instagram", href: "https://instagram.com/", icon: "instagram" },
  { label: "Threads", href: "https://www.threads.com/", icon: "threads" },
  { label: "LinkedIn", href: "https://www.linkedin.com/", icon: "linkedin" },
  { label: "YouTube", href: "https://youtube.com/", icon: "youtube" },
  { label: "Twitter", href: "https://twitter.com/", icon: "twitter" },
];

/** The promise strip that runs under the hero and above most CTA bands. */
export const trustPoints = [
  "Legally clear titles",
  "RERA-registered development",
  "Transparent documentation",
  "On-time delivery focus",
  "In-house design and execution",
] as const;
