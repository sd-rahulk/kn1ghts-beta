"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { SiteContent } from "@/backend/lib/schema";
import { useMember } from "@/components/community/AuthProvider";
import { resolvePosterHref } from "@/components/home/posterLinks";

const communityLinks = [
  { label: "POW", href: "/pow" },
  { label: "TEAM", href: "/team" },
  { label: "EVENTS", href: "/events" },
  { label: "WEEKLY", href: "/inhouse-weekly" },
  { label: "BLOG", href: "/blog" },
  { label: "JOIN", href: "/contact" },
];

type Settings = SiteContent["settings"];

function resolveNavLinks(navigation: Settings["navigation"], homeHref: string) {
  const links = new Map<string, string>();
  // Preserve CMS labels and order, then add any missing community destinations.
  for (const entry of [...navigation, ...communityLinks]) {
    let href = resolvePosterHref(entry.href);
    if (href === "#home") href = homeHref;
    if (href === "#main" && homeHref === "/") href = "/#main";
    if (href && /^\/(account|sign-in|sign-up)(?:[/?#]|$)/.test(href)) continue;
    if (href && !links.has(href)) links.set(href, entry.label);
  }
  return Array.from(links, ([href, label]) => ({ href, label }));
}

export function SiteHeader({ settings, homeHref = "/" }: { settings: Settings; homeHref?: string }) {
  const { user } = useMember();
  const signedIn = Boolean(user?.emailVerified);
  const [open, setOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const links = resolveNavLinks(settings.navigation, homeHref);
  const oneIndex = settings.name.indexOf("1");

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    navRef.current?.querySelector("a")?.focus();

    const mobile = window.matchMedia("(max-width: 860px)");
    const closeOnDesktop = (event: MediaQueryListEvent) => {
      if (!event.matches) setOpen(false);
    };
    mobile.addEventListener("change", closeOnDesktop);
    return () => {
      document.body.style.overflow = previousOverflow;
      mobile.removeEventListener("change", closeOnDesktop);
    };
  }, [open]);

  function closeMenu() {
    if (!open) return;
    toggleRef.current?.focus({ preventScroll: true });
    setOpen(false);
  }

  return (
    <header
      className="masthead"
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") closeMenu();
      }}
      style={{
        "--ink": settings.theme.ink,
        "--paper": settings.theme.paper,
        "--soft": settings.theme.soft,
        "--flag": settings.theme.accent,
      } as React.CSSProperties}
    >
      <div className="masthead-inner">
        <Link
          className="wordmark"
          href={homeHref}
          aria-label={homeHref === "/" ? settings.name : `${settings.name} — back to top`}
          onClick={closeMenu}
        >
          <span>
            {oneIndex < 0 ? settings.name : (
              <>{settings.name.slice(0, oneIndex)}<span className="one">1</span>{settings.name.slice(oneIndex + 1)}</>
            )}
          </span>
          <span className="reg">{settings.registrationMark}</span>
        </Link>
        <span className="masthead-dateline">{settings.headerLine}</span>
        <button
          ref={toggleRef}
          type="button"
          className="menu-toggle"
          onClick={() => setOpen((current) => !current)}
          aria-expanded={open}
          aria-controls="site-navigation"
          aria-label={open ? settings.labels.closeMenu : settings.labels.openMenu}
        >
          {open ? "CLOSE" : "MENU"}
        </button>
        <nav ref={navRef} id="site-navigation" className={`masthead-site-nav${open ? " is-open" : ""}`} aria-label="Primary navigation">
          {links.map(({ href, label }) => href.startsWith("/") ? (
            <Link key={href} href={href} onClick={closeMenu}>{label}</Link>
          ) : (
            <a key={href} href={href} onClick={closeMenu}>{label}</a>
          ))}
        </nav>
        <nav className="masthead-account" aria-label="Account navigation">
          <Link className="account-action" href={signedIn ? "/account" : "/sign-in"} onClick={closeMenu}>
            {signedIn ? "Account" : "Log in / Register"}
          </Link>
        </nav>
      </div>
    </header>
  );
}
