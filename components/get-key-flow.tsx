"use client";

import { useEffect, useState, ViewTransition } from "react";
import Link from "next/link";

import { DiscordGlyph } from "./discord-glyph";
import { ArrowLeftIcon, ArrowUpRightIcon, CheckIcon, Spinner } from "./icons";
import { siteConfig } from "@/lib/config";
import { track } from "@/lib/analytics";

/**
 * Both Discord invites must be opened before the preparation countdown starts.
 * This is a client-side flow and does not verify actual server membership.
 */
export function GetKeyFlow() {
  const [zkxDiscordOpened, setZkxDiscordOpened] = useState(false);
  const [secondDiscordOpened, setSecondDiscordOpened] = useState(false);
  const [preparing, setPreparing] = useState(false);
  const [ready, setReady] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const bothDiscordsOpened = zkxDiscordOpened && secondDiscordOpened;

  // Once both invites have been opened, show a short preparation animation.
  useEffect(() => {
    if (!bothDiscordsOpened || ready) return;

    setPreparing(true);
    const delay = 10000 + Math.floor(Math.random() * 5001);
    const timeout = window.setTimeout(() => {
      setPreparing(false);
      setReady(true);
    }, delay);

    return () => window.clearTimeout(timeout);
  }, [bothDiscordsOpened, ready]);

  // Reset the redirect loading state if the browser restores this page from its back/forward cache.
  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) setLeaving(false);
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  const openZkxDiscord = () => {
    if (!zkxDiscordOpened && !secondDiscordOpened) {
      track({ name: "get_key_discord_opened" });
    }
    setZkxDiscordOpened(true);
  };

  const openSecondDiscord = () => {
    if (!zkxDiscordOpened && !secondDiscordOpened) {
      track({ name: "get_key_discord_opened" });
    }
    setSecondDiscordOpened(true);
  };

  const continueToKey = () => {
    if (!ready || leaving) return;
    setLeaving(true);
    track({ name: "get_key_redirected", props: { destination: siteConfig.keySystemUrl } });
    window.location.href = siteConfig.keySystemUrl;
  };

  return (
    <ViewTransition name="get-key" share={{ "key-morph": "key-morph", default: "none" }} default="none">
      <div className="card p-6 sm:p-10">
        <p className="label label-accent">Access</p>
        <h1 className="section-title mt-3">Get your key.</h1>
        <p className="lede mt-4">
          Open both Discord servers in a new tab. Once both invites have been opened,
          the key system will prepare automatically before you can continue.
        </p>

        <ol className="mt-8 grid gap-3">
          <li>
            <a
              href={siteConfig.links.discord}
              target="_blank"
              rel="noopener noreferrer"
              onClick={openZkxDiscord}
              data-done={zkxDiscordOpened}
              className="step"
            >
              <span className="step-badge" data-done={zkxDiscordOpened}>
                {zkxDiscordOpened ? <CheckIcon /> : <DiscordGlyph />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-ink">
                  Open the Zkx Hub Discord
                </span>
                <span className="mt-1 block text-sm text-ink-muted">
                  {zkxDiscordOpened ? "Invite opened" : "Opens in a new tab"}
                </span>
              </span>
              <ArrowUpRightIcon className="h-4 w-4 shrink-0 text-ink-muted" />
            </a>
          </li>

          <li>
            <a
              href={siteConfig.links.discordSecondary}
              target="_blank"
              rel="noopener noreferrer"
              onClick={openSecondDiscord}
              data-done={secondDiscordOpened}
              className="step"
            >
              <span className="step-badge" data-done={secondDiscordOpened}>
                {secondDiscordOpened ? <CheckIcon /> : <DiscordGlyph />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-ink">
                  Open the second Discord server
                </span>
                <span className="mt-1 block text-sm text-ink-muted">
                  {secondDiscordOpened ? "Invite opened" : "Opens in a new tab"}
                </span>
              </span>
              <ArrowUpRightIcon className="h-4 w-4 shrink-0 text-ink-muted" />
            </a>
          </li>

          <li>
            <button
              type="button"
              onClick={continueToKey}
              disabled={!ready || leaving}
              aria-busy={preparing || leaving}
              className="btn btn-primary btn-lg w-full"
            >
              {leaving ? (
                <>
                  <Spinner />
                  Opening key system
                </>
              ) : preparing ? (
                <>
                  <Spinner />
                  Preparing key system...
                </>
              ) : ready ? (
                "Continue to key system"
              ) : bothDiscordsOpened ? (
                <>
                  <Spinner />
                  Preparing key system...
                </>
              ) : (
                "Open both Discord servers first"
              )}
            </button>
          </li>
        </ol>

        <div className="mt-8 border-t border-line pt-6">
          <Link
            href="/"
            transitionTypes={["nav-back", "key-morph"]}
            className="text-link inline-flex items-center gap-2"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            Back to home
          </Link>
        </div>
      </div>
    </ViewTransition>
  );
}
