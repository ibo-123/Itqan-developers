"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { NAV_LINKS, SITE } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { BrandMark } from "@/components/ui/BrandMark";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

function isActivePath(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  if (href.startsWith("/#")) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled || open
          ? "bg-white/92 shadow-[0_10px_30px_rgba(18,60,50,0.08)] backdrop-blur-xl"
          : "bg-white/80 backdrop-blur-md",
      )}
    >
      <div
        aria-hidden="true"
        className="h-0.5 bg-gradient-to-r from-emerald via-gold to-emerald"
      />
      <Container className="flex h-16 items-center justify-between gap-4 sm:h-[4.5rem]">
        <Link
          href="/"
          className="group flex min-w-0 items-center gap-3"
          onClick={() => setOpen(false)}
        >
          <BrandMark
            size="sm"
            className="transition-transform duration-300 group-hover:scale-105"
          />
          <span className="min-w-0 leading-tight">
            <span className="block truncate font-display text-sm font-semibold tracking-[0.04em] text-ink sm:text-[15px]">
              {SITE.name}
            </span>
            <span className="hidden text-[11px] tracking-[0.14em] text-ink/45 sm:block">
              <span className="font-arabic" dir="rtl">
                {SITE.arabicName}
              </span>
              <span className="mx-1.5 opacity-50">·</span>
              Community recruitment
            </span>
          </span>
        </Link>

        <nav
          aria-label="Primary"
          className="hidden items-center rounded-full border border-emerald/10 bg-soft/80 p-1 lg:flex"
        >
          {NAV_LINKS.map((link) => {
            const active = isActivePath(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "rounded-full px-3 py-1.5 text-[13px] transition-colors duration-200",
                  active
                    ? "bg-white font-medium text-emerald shadow-sm"
                    : "text-ink/65 hover:text-emerald",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <Link
            href="/status"
            onClick={() => setOpen(false)}
            className={cn(
              "rounded-full px-3 py-2 text-sm transition-colors",
              pathname === "/status"
                ? "font-medium text-emerald"
                : "text-ink/65 hover:text-emerald",
            )}
          >
            Track
          </Link>
          <Button href="/apply" size="sm" variant="secondary" className="rounded-full px-5">
            Apply Now
          </Button>
        </div>

        <button
          type="button"
          className="inline-flex items-center justify-center rounded-full border border-emerald/15 p-2 text-ink lg:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </Container>

      <div
        className={cn(
          "border-t border-emerald/10 bg-white lg:hidden",
          open ? "block" : "hidden",
        )}
      >
        <Container className="flex max-h-[calc(100dvh-4.5rem)] flex-col gap-1 overflow-y-auto py-4">
          {NAV_LINKS.map((link) => {
            const active = isActivePath(pathname, link.href);
            return (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className={cn(
                "rounded-xl px-4 py-3 text-sm",
                  active
                    ? "bg-emerald/10 font-medium text-emerald"
                    : "text-ink/80 hover:bg-soft",
                )}
              >
                {link.label}
              </Link>
            );
          })}
          <Link
            href="/status"
            onClick={() => setOpen(false)}
            className="rounded-xl px-4 py-3 text-sm text-ink/80 hover:bg-soft"
          >
            Track Application
          </Link>
          <Button
            href="/apply"
            className="mt-2 w-full rounded-full"
            variant="secondary"
            onClick={() => setOpen(false)}
          >
            Apply Now
          </Button>
        </Container>
      </div>
    </header>
  );
}
