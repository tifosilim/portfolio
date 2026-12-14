"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { profile } from "@/content/site";

const MENU = [
  { href: "/", label: "Home" },
  { href: "/demo/", label: "Demo" },
  { href: "/research/", label: "Research" },
  { href: "/archive/", label: "Archive" },
  { href: "/about/", label: "About me" },
];

export default function TopBar() {
  const path = usePathname() || "/";
  const on = (h) => (h === "/" ? path === "/" : path.startsWith(h.replace(/\/$/, "")));
  return (
    <header className="topbar">
      <div className="wrap">
        <Link href="/" className="brand">
          <b>{profile.nameKo}</b>
          <small>
            Nano Intelligent
            <br />
            Manufacturing Lab
          </small>
        </Link>
        <nav className="menu">
          {MENU.map((m) => (
            <Link key={m.href} href={m.href} className={on(m.href) ? "on" : ""}>
              {m.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
