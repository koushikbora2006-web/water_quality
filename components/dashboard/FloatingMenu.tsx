"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ChevronDown,
  CloudSun,
  Droplet,
  LayoutGrid,
  Sun,
  Wind,
  type LucideIcon,
} from "lucide-react";

interface NavItem {
  label: string;
  href: string;
  Icon: LucideIcon;
}

const STORAGE_KEY = "menu-open";

const NAV_ITEMS: ReadonlyArray<NavItem> = [
  { label: "Air", href: "/air", Icon: Wind },
  { label: "Water", href: "/", Icon: Droplet },
  { label: "Solar", href: "/solar", Icon: Sun },
  { label: "Weather", href: "/weather", Icon: CloudSun },
];

function getDefaultMenuOpen(): boolean {
  if (typeof window === "undefined") {
    return false;
  }
  return window.matchMedia("(min-width: 768px)").matches;
}

export function FloatingMenu() {
  const pathname = usePathname();
  const menuId = React.useId();
  const shouldReduceMotion = useReducedMotion();
  const toggleButtonRef = React.useRef<HTMLButtonElement>(null);
  const [isOpen, setIsOpen] = React.useState(false);

  React.useEffect(() => {
    let cancelled = false;

    queueMicrotask(() => {
      if (cancelled) {
        return;
      }

      try {
        const stored = window.localStorage.getItem(STORAGE_KEY);
        if (stored === "true") {
          setIsOpen(true);
          return;
        }
        if (stored === "false") {
          setIsOpen(false);
          return;
        }
      } catch {
        // Ignore storage access errors and fall back to viewport default.
      }

      setIsOpen(getDefaultMenuOpen());
    });

    return () => {
      cancelled = true;
    };
  }, []);

  function updateOpenState(nextOpen: boolean) {
    setIsOpen(nextOpen);
    try {
      window.localStorage.setItem(STORAGE_KEY, String(nextOpen));
    } catch {
      // Ignore storage write errors.
    }
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape" && isOpen) {
      event.preventDefault();
      updateOpenState(false);
      toggleButtonRef.current?.focus();
    }
  }

  return (
    <div
      onKeyDown={handleKeyDown}
      className="fixed right-5 bottom-5 z-50 flex flex-col items-end gap-2"
    >
      <AnimatePresence initial={false}>
        {isOpen ? (
          <motion.nav
            id={menuId}
            key="floating-menu-nav"
            aria-label="Dashboard sections"
            initial={
              shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }
            }
            animate={{ opacity: 1, y: 0 }}
            exit={
              shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }
            }
            transition={
              shouldReduceMotion
                ? { duration: 0 }
                : { duration: 0.22, ease: [0.22, 1, 0.36, 1] }
            }
            className="dashboard-card flex flex-row items-center gap-1 bg-card/90 p-1.5 backdrop-blur-md sm:flex-col sm:items-stretch"
          >
            {NAV_ITEMS.map(({ label, href, Icon }) => {
              const isActive =
                href === "/"
                  ? pathname === "/"
                  : pathname === href || pathname.startsWith(`${href}/`);

              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex min-w-[56px] flex-col items-center justify-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] leading-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card sm:min-w-0 sm:flex-row sm:justify-start sm:gap-2.5 sm:px-3 sm:py-2 sm:text-xs ${
                    isActive
                      ? "bg-primary-soft font-medium text-primary"
                      : "text-muted-foreground hover:bg-secondary/70 hover:text-foreground"
                  }`}
                >
                  <Icon className="size-4 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                </Link>
              );
            })}
          </motion.nav>
        ) : null}
      </AnimatePresence>

      <button
        ref={toggleButtonRef}
        type="button"
        aria-label={isOpen ? "Hide menu" : "Show menu"}
        aria-expanded={isOpen}
        aria-controls={menuId}
        onClick={() => updateOpenState(!isOpen)}
        className="dashboard-card flex size-10 cursor-pointer items-center justify-center rounded-full bg-card/90 text-primary backdrop-blur-md transition-colors hover:bg-secondary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        {isOpen ? (
          <ChevronDown className="size-4.5" aria-hidden="true" />
        ) : (
          <LayoutGrid className="size-4.5" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
