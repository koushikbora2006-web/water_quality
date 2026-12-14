import {
  ArrowDown,
  ArrowUp,
  CalendarDays,
  Download,
  Droplet,
  Leaf,
  type LucideIcon,
} from "lucide-react";
import { formatLitres } from "@/lib/format";
import type { StatCard as StatCardData, StatCardIcon } from "@/types/dashboard";

interface StatCardProps {
  stat: StatCardData;
}

interface StatVisualConfig {
  Icon: LucideIcon;
  boxClassName: string;
  iconClassName: string;
}

const VISUAL_BY_ID: Record<string, StatVisualConfig> = {
  "todays-usage": {
    Icon: Droplet,
    boxClassName: "bg-primary-soft",
    iconClassName: "text-primary fill-primary/85",
  },
  "todays-inflow": {
    Icon: Download,
    boxClassName: "bg-primary-soft",
    iconClassName: "text-primary",
  },
  "water-saved": {
    Icon: Leaf,
    boxClassName: "bg-status-online-bg",
    iconClassName: "text-status-online fill-status-online/80",
  },
  "total-usage": {
    Icon: CalendarDays,
    boxClassName: "bg-primary-soft",
    iconClassName: "text-primary",
  },
};

const VISUAL_BY_ICON: Record<StatCardIcon, StatVisualConfig> = {
  droplet: VISUAL_BY_ID["todays-usage"],
  inflow: VISUAL_BY_ID["todays-inflow"],
  leaf: VISUAL_BY_ID["water-saved"],
  calendar: VISUAL_BY_ID["total-usage"],
};

export function StatCard({ stat }: StatCardProps) {
  const visual = VISUAL_BY_ID[stat.id] ?? VISUAL_BY_ICON[stat.icon];
  const { Icon } = visual;

  const formatted = formatLitres(stat.value);
  const lastSpaceIndex = formatted.lastIndexOf(" ");
  const numericText =
    lastSpaceIndex > 0 ? formatted.slice(0, lastSpaceIndex) : formatted;
  const unitText =
    lastSpaceIndex > 0 ? formatted.slice(lastSpaceIndex + 1) : stat.unit;

  return (
    <section className="dashboard-card flex min-h-[98px] items-center gap-3.5 px-4 py-3.5">
      <div
        className={`flex size-12 shrink-0 items-center justify-center rounded-xl ${visual.boxClassName}`}
      >
        <Icon className={`size-5.5 ${visual.iconClassName}`} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-medium text-muted-foreground">
          {stat.title}
        </p>

        <div className="mt-0.5 flex items-baseline gap-1">
          <span className="text-2xl font-bold tracking-tight text-foreground">
            {numericText}
          </span>
          {unitText ? (
            <span className="text-sm font-bold text-foreground/85">
              {unitText}
            </span>
          ) : null}
        </div>

        {stat.trend ? (
          <p
            className={`mt-1 flex items-center gap-1 text-xs font-medium ${
              stat.trend.isPositive
                ? "text-status-online"
                : "text-destructive"
            }`}
          >
            {stat.trend.direction === "down" ? (
              <ArrowDown className="size-3.5 shrink-0" />
            ) : (
              <ArrowUp className="size-3.5 shrink-0" />
            )}
            <span className="truncate">
              {stat.trend.value} {stat.trend.label}
            </span>
          </p>
        ) : stat.subtitle ? (
          <p className="mt-1 truncate text-xs font-medium text-muted-foreground">
            {stat.subtitle}
          </p>
        ) : null}
      </div>
    </section>
  );
}
