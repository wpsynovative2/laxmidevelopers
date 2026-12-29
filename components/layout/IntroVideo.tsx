"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Seconds of the clip to play before dismissing. `intro.mp4` is already cut to
 * this length by `npm run intro`; the cap is a belt-and-braces guard so a
 * re-encode that runs long cannot hold the visitor hostage.
 */
const PLAY_SECONDS = 6;

/** Matches the fade duration in globals.css. */
const FADE_MS = 500;

/**
 * Set once the splash has been shown, so it plays a single time and does not
 * replay on every page a visitor opens. `sessionStorage` scopes that to the
 * current browsing session — swap it for `localStorage` to show it once ever.
 * The inline script in the root layout reads the same key before first paint,
 * and hard-codes it: change one and you must change the other.
 */
export const INTRO_KEY = "ld-intro-seen";

/** Fired on `window` when the splash closes, so the enquiry popup can follow it. */
export const INTRO_DONE_EVENT = "ld-intro-done";

/**
 * One-time full-screen intro splash.
 *
 * The overlay ships inside the static HTML rather than being mounted from an
 * effect, so it covers the page from the very first paint with no flash of the
 * site behind it. Whether it shows at all is decided before paint by the inline
 * script in the root layout, which sets `data-intro="play"` on <html>; the CSS
 * keeps the overlay hidden until then. React never manages that attribute, so
 * there is no hydration mismatch, and `preload="none"` means a hidden overlay
 * costs no bandwidth — the clip is only fetched when `play()` is called below.
 */
export function IntroVideo() {
  const [gone, setGone] = useState(false);
  const [fading, setFading] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const closedRef = useRef(false);

  const dismiss = useCallback(() => {
    if (closedRef.current) return;
    closedRef.current = true;
    try {
      sessionStorage.setItem(INTRO_KEY, "1");
    } catch {
      // Private browsing or blocked storage — the splash just shows again.
    }
    // Deliberately not stamping `data-intro` here: that attribute hides the
    // overlay outright, which would cut the fade off at the knees. The inline
    // script picks the key up on the next page load, which is when it matters.
    delete document.body.dataset.introOpen;
    setFading(true);
    window.dispatchEvent(new Event(INTRO_DONE_EVENT));
    window.setTimeout(() => setGone(true), FADE_MS);
  }, []);

  useEffect(() => {
    // The pre-paint script in the root layout has already weighed up "seen this
    // session" and "prefers reduced motion" and left its verdict on <html>.
    // Re-deriving it here would risk the two disagreeing.
    if (document.documentElement.dataset.intro !== "play") {
      // The CSS is already hiding the overlay. Left mounted rather than
      // unmounted: preload="none" means an inert overlay downloads nothing.
      closedRef.current = true;
      return;
    }

    document.body.dataset.introOpen = "true";

    // Autoplay can still be refused (data saver, or a policy we cannot detect).
    // Dismissing on refusal means a block never leaves a frozen poster on screen.
    void videoRef.current?.play().catch(dismiss);

    // Hard stop, in case `timeupdate` stalls or the file runs longer than expected.
    const timer = window.setTimeout(dismiss, (PLAY_SECONDS + 0.4) * 1000);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") dismiss();
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("keydown", onKeyDown);
      delete document.body.dataset.introOpen;
    };
  }, [dismiss]);

  if (gone) return null;

  return (
    <div
      // No visible controls: the clip dismisses itself after PLAY_SECONDS. A click
      // anywhere or Escape still closes it early.
      data-intro-overlay=""
      data-state={fading ? "out" : "in"}
      className="fixed inset-0 z-200 flex items-center justify-center bg-forest-950"
      onClick={dismiss}
    >
      <video
        ref={videoRef}
        aria-hidden="true"
        muted
        playsInline
        preload="none"
        poster="/media/intro-poster.webp"
        onTimeUpdate={(event) => {
          if (event.currentTarget.currentTime >= PLAY_SECONDS) dismiss();
        }}
        onEnded={dismiss}
        onError={dismiss}
        className="size-full object-cover"
      >
        <source src="/media/intro.webm" type="video/webm" />
        <source src="/media/intro.mp4" type="video/mp4" />
      </video>
    </div>
  );
}
