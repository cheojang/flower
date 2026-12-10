import Link from "next/link";
import { navLinks } from "@/lib/config";
import Logo from "./Logo";
import MobileNav from "./MobileNav";

export default function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-rose-light/70 bg-cream/85 backdrop-blur">
      <div className="container-soft flex h-16 items-center justify-between">
        <Link href="/" aria-label="란뜰 홈">
          <Logo />
        </Link>

        {/* 데스크탑 내비 */}
        <nav className="hidden md:block">
          <ul className="flex items-center gap-1">
            {navLinks.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className="rounded-full px-4 py-2 font-serif text-[17px] text-ink transition hover:bg-rose-light/60"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden md:block">
          <Link
            href="/admin"
            className="rounded-full border border-rose-deep/30 px-3 py-1.5 text-sm text-ink-soft hover:bg-rose-light/60 hover:text-ink"
          >
            🔒 관리자
          </Link>
        </div>

        <MobileNav />
      </div>
    </header>
  );
}
