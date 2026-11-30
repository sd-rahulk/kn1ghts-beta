import type { ReactNode } from "react";
import { SiteHeader } from "@/components/ui/SiteHeader";
import type { SiteContent } from "@/backend/lib/schema";

export function CommunityShell({ children, settings }: { children: ReactNode; settings: SiteContent["settings"] }) {
  const themed = { "--ink": settings.theme.ink, "--deep": settings.theme.deep, "--tactical": settings.theme.tactical, "--paper": settings.theme.paper, "--soft": settings.theme.soft, "--acid": settings.theme.accent } as React.CSSProperties;
  return <div className="community-root" style={themed}>
    <SiteHeader settings={settings} />
    {children}
    <footer className="community-footer"><span>{settings.headerLine}</span><div>{settings.footerLinks.map((link) => <a key={`${link.label}-${link.href}`} href={link.href.startsWith("#") ? `/${link.href}` : link.href} {...(link.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}>{link.label}</a>)}</div><span>{settings.copyright}</span></footer>
  </div>;
}

export function PageLead({ title, description, meta }: { title: string; description: string; meta: string }) {
  return (
    <header className="page-lead">
      <span>{meta}</span>
      <div className="page-lead-title"><h1>{title}</h1></div>
      <p>{description}</p>
    </header>
  );
}

export function EmptyState({ children }: { children: ReactNode }) { return <div className="community-empty">{children}</div>; }

export function formatDate(value: number) {
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}
