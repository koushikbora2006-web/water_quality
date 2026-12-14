import { Droplet, Thermometer } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatTemp } from "@/lib/format";
import type { HealthStatus, WaterQuality } from "@/types/dashboard";

interface WaterQualityCardProps {
  waterQuality: WaterQuality;
}

const STATUS_BADGE_CLASS: Record<HealthStatus, string> = {
  Normal:
    "bg-status-online-bg text-status-online border-status-online-border",
  Warning:
    "bg-amber-500/15 text-amber-600 border-amber-500/30 dark:text-amber-400",
  Critical:
    "bg-destructive/15 text-destructive border-destructive/30",
};

export function WaterQualityCard({ waterQuality }: WaterQualityCardProps) {
  return (
    <section className="dashboard-card flex flex-col justify-between gap-2.5 px-4 py-3.5">
      <div className="flex items-center gap-2">
        <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
          <Droplet className="size-4 fill-primary/85 text-primary" />
        </div>
        <h2 className="text-sm font-semibold text-foreground">
          Water Quality (Tank Water)
        </h2>
      </div>

      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <Thermometer className="size-3.5 shrink-0 text-primary" />
          <span className="truncate">Water Temperature</span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <span className="whitespace-nowrap text-[13px] font-bold text-foreground">
            {formatTemp(waterQuality.waterTemperatureC)}
          </span>
          <Badge
            variant="outline"
            className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${STATUS_BADGE_CLASS[waterQuality.status]}`}
          >
            {waterQuality.status}
          </Badge>
        </div>
      </div>
    </section>
  );
}
