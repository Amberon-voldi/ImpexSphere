"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { signOut } from "@/app/actions/auth";
import type { HeaderUser } from "./Header";
import Icon from "./Icon";
import { useApp } from "./Providers";

type Tab = { href: string; label: string; icon: string; primary?: boolean; badge?: "unread"; match?: string[]; exact?: boolean };
type SheetLink = { href: string; label: string; icon: string };

function tabsFor(user: NonNullable<HeaderUser>): { tabs: Tab[]; more: SheetLink[] | null } {
  if (user.role === "admin")
    return {
      tabs: [
        { href: "/admin", label: "Overview", icon: "grid", exact: true },
        { href: "/admin/offers", label: "Offers", icon: "compare" },
        { href: "/admin/enquiries", label: "Enquiries", icon: "doc" },
        { href: "/messages", label: "Messages", icon: "sparkle", badge: "unread" },
      ],
      more: [
        { href: "/admin/rfqs", label: "Buying requests", icon: "bolt" },
        { href: "/admin/suppliers", label: "Suppliers", icon: "shield" },
        { href: "/admin/listings", label: "Listings", icon: "box" },
        { href: "/admin/users", label: "Users", icon: "star" },
        ...(user.hasSupplier ? [{ href: "/dashboard", label: "Supplier dashboard", icon: "box" }] : []),
        { href: "/marketplace", label: "Marketplace", icon: "search" },
        { href: "/prices", label: "Market prices", icon: "bolt" },
        { href: "/account", label: "Account", icon: "star" },
      ],
    };
  if (user.hasSupplier)
    return {
      tabs: [
        { href: "/dashboard", label: "Home", icon: "grid", exact: true },
        { href: "/dashboard/listings", label: "Listings", icon: "box", match: ["/dashboard/listings"] },
        { href: "/dashboard/listings/new", label: "New", icon: "plus", primary: true },
        { href: "/messages", label: "Messages", icon: "sparkle", badge: "unread" },
      ],
      more: [
        { href: "/dashboard/requests", label: "Quote requests", icon: "doc" },
        { href: "/dashboard/rfqs", label: "Buying requests", icon: "bolt" },
        { href: "/dashboard/offers", label: "My offers", icon: "compare" },
        { href: "/dashboard/company", label: "Company profile", icon: "shield" },
        { href: "/marketplace", label: "Marketplace", icon: "search" },
        { href: "/prices", label: "Market prices", icon: "bolt" },
        { href: "/account", label: "Account", icon: "star" },
      ],
    };
  return {
    tabs: [
      { href: "/marketplace", label: "Market", icon: "search", match: ["/marketplace"] },
      { href: "/prices", label: "Prices", icon: "bolt" },
      { href: "/rfq#post", label: "Request", icon: "plus", primary: true, match: ["/rfq"] },
      { href: "/messages", label: "Messages", icon: "sparkle", badge: "unread" },
      { href: "/account", label: "Account", icon: "star", match: ["/account"] },
    ],
    more: null,
  };
}

/** Is `path` this tab's section? Longest prefix wins so "/dashboard" isn't active on "/dashboard/listings". */
function activeHref(path: string, tabs: Tab[]) {
  const candidates = tabs.flatMap((t) => [t.href.split("#")[0], ...(t.match ?? [])].map((p) => ({ t, p })));
  const hit = candidates
    .filter(({ t, p }) => path === p || (!t.exact && path.startsWith(p + "/")))
    .sort((a, b) => b.p.length - a.p.length)[0];
  return hit?.t.href ?? null;
}

type InstallPrompt = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

/** App-style bottom navigation for signed-in users on phones. */
export default function MobileTabBar({ user }: { user: NonNullable<HeaderUser> }) {
  const path = usePathname();
  const { unread } = useApp();
  const [sheet, setSheet] = useState(false);
  const [install, setInstall] = useState<InstallPrompt | null>(null);
  const { tabs, more } = tabsFor(user);
  const active = activeHref(path, tabs);
  const moreActive = !active && !!more?.some((m) => path === m.href || path.startsWith(m.href + "/"));
  // Full-screen conversations hide the bar, like a messaging app.
  const hidden = /^\/messages\/[^/]+$/.test(path);

  useEffect(() => setSheet(false), [path]);
  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setInstall(e as InstallPrompt);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  const cols = tabs.length + (more ? 1 : 0);
  return (
    <>
      <nav className={`tabbar${hidden ? " is-hidden" : ""}`} aria-label="App" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
        {tabs.map((t) => {
          const on = active === t.href;
          return (
            <Link key={t.href} href={t.href} className={`tab${t.primary ? " tab-primary" : ""}${on ? " on" : ""}`} aria-current={on ? "page" : undefined}>
              {on && !t.primary && <motion.span layoutId="tab-ind" className="tab-ind" transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
              <span className="tab-ic">
                <Icon name={t.icon} size={t.primary ? 22 : 20} stroke={t.primary ? 2.4 : 1.9} />
                {t.badge === "unread" && unread > 0 && <em>{unread > 99 ? "99+" : unread}</em>}
              </span>
              <span className="tab-label">{t.label}</span>
            </Link>
          );
        })}
        {more && (
          <button type="button" className={`tab${moreActive || sheet ? " on" : ""}`} onClick={() => setSheet(true)} aria-haspopup="dialog" aria-expanded={sheet}>
            {moreActive && <motion.span layoutId="tab-ind" className="tab-ind" transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
            <span className="tab-ic">
              <Icon name="menu" size={20} />
            </span>
            <span className="tab-label">More</span>
          </button>
        )}
      </nav>

      <AnimatePresence>
        {sheet && more && (
          <>
            <motion.div className="overlay" style={{ zIndex: 210 }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSheet(false)} />
            <motion.div
              className="sheet"
              role="dialog"
              aria-modal="true"
              aria-label="More"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 420, damping: 40 }}
              drag="y"
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.6 }}
              onDragEnd={(_, info) => (info.offset.y > 90 || info.velocity.y > 500) && setSheet(false)}
            >
              <div className="sheet-grip" aria-hidden />
              <div className="sheet-who">
                <span className="avatar-btn" aria-hidden>
                  {user.name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()}
                </span>
                <div>
                  <b>{user.name}</b>
                  <span>{user.email}</span>
                </div>
              </div>
              <div className="sheet-grid">
                {more.map((m) => (
                  <Link key={m.href} href={m.href} className={path === m.href || path.startsWith(m.href + "/") ? "on" : ""}>
                    <Icon name={m.icon} size={20} />
                    <span>{m.label}</span>
                  </Link>
                ))}
              </div>
              <div className="sheet-actions">
                {install && (
                  <button
                    type="button"
                    className="btn btn-block"
                    onClick={async () => {
                      await install.prompt();
                      setInstall(null);
                    }}
                  >
                    <Icon name="arrowUpRight" size={16} /> Install the app
                  </button>
                )}
                <form action={signOut}>
                  <button type="submit" className="btn btn-block btn-ghost">Sign out</button>
                </form>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
