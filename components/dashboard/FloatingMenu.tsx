"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { CloudSun, Droplet, Sun, Wind, type LucideIcon } from "lucide-react";

interface NavItem {
  label: string;
  href: string;
  Icon: LucideIcon;
}

const NAV_ITEMS: ReadonlyArray<NavItem> = [
  { label: "Air", href: "/air", Icon: Wind },
  { label: "Water", href: "/", Icon: Droplet },
  { label: "Solar", href: "/solar", Icon: Sun },
  { label: "Weather", href: "/weather", Icon: CloudSun },
];

export function FloatingMenu() {
  const pathname = usePathname();
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.nav
      aria-label="Dashboard sections"
      initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={
        shouldReduceMotion
          ? { duration: 0 }
          : { duration: 0.25, ease: [0.22, 1, 0.36, 1] }
      }
      className="dashboard-card fixed right-5 bottom-5 z-50 flex flex-row items-center gap-1 bg-card/90 p-1.5 backdrop-blur-md sm:flex-col sm:items-stretch"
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
  );
}
