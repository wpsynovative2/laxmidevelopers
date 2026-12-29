"use client";

import { useEffect, useRef } from "react";
import { INTRO_DONE_EVENT } from "@/components/layout/IntroVideo";
import { projects } from "@/lib/projects";
import { useModals } from "./ModalProvider";

/** Popup 1, the enquiry form: pause after the page loads or the intro ends. */
const ENQUIRY_DELAY_MS = 1_000;
/** Popup 2, "Contact Us Now": pause after popup 1 is closed. */
const CONTACT_DELAY_MS = 10_000;

/** Set once each popup has been shown. `sessionStorage` scopes them to this visit. */
const ENQUIRY_KEY = "ld-auto-enquiry-shown";
const CONTACT_KEY = "ld-auto-contact-shown";

// Storage can be blocked (private mode etc.); the popups then show once per page load.
function wasShown(key: string) {
  try {
    return sessionStorage.getItem(key) !== null;
  } catch {
    return false;
  }
}
function markShown(key: string) {
  try {
    sessionStorage.setItem(key, "1");
  } catch {}
}

const isTyping = () => document.activeElement?.matches("input, textarea, select") ?? false;

/**
 * Opens two popups by themselves, once each per visit: the enquiry form shortly
 * after arrival, then "Contact Us Now" a while after that has been closed.
 *
 * Mounted a single time in the root layout, so moving between pages never
 * re-triggers either. Neither replaces a popup that is already open.
 */
export function AutoPopups() {
  const { isOpen, offerEnquiry, offerContact } = useModals();
  const enquiryDone = useRef(false);
  const contactDone = useRef(false);

  useEffect(() => {
    if (wasShown(ENQUIRY_KEY)) return;

    let timer: number | undefined;
    const schedule = () => {
      timer = window.setTimeout(() => {
        enquiryDone.current = true;
        markShown(ENQUIRY_KEY);
        // On a project's own page, pre-select that project in the form.
        const project = projects.find((p) => p.href && window.location.pathname.startsWith(p.href));
        offerEnquiry({ project: project?.name, source: project ? `${project.name} auto popup` : "Auto popup" });
      }, ENQUIRY_DELAY_MS);
    };

    // The splash covers everything, so wait for it. <IntroVideo> precedes this
    // component in the layout, so its flag is already set by now.
    if (document.body.dataset.introOpen) {
      window.addEventListener(INTRO_DONE_EVENT, schedule, { once: true });
    } else {
      schedule();
    }

    return () => {
      window.removeEventListener(INTRO_DONE_EVENT, schedule);
      window.clearTimeout(timer);
    };
  }, [offerEnquiry]);

  // Re-runs whenever a popup opens or closes, so the pause is always measured
  // from the moment the screen was last clear.
  useEffect(() => {
    if (isOpen || contactDone.current || wasShown(CONTACT_KEY)) return;
    if (!enquiryDone.current && !wasShown(ENQUIRY_KEY)) return;

    let timer: number | undefined;
    const schedule = () => {
      timer = window.setTimeout(() => {
        // Never cover a form someone is part-way through; try again later.
        if (isTyping()) return schedule();
        contactDone.current = true;
        markShown(CONTACT_KEY);
        offerContact();
      }, CONTACT_DELAY_MS);
    };
    schedule();

    return () => window.clearTimeout(timer);
  }, [isOpen, offerContact]);

  return null;
}
