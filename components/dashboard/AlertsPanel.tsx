import { AlertCircle, AlertTriangle, Bell, Check } from "lucide-react";
import type { Alert, AlertType } from "@/types/dashboard";

interface AlertsPanelProps {
  alerts: Alert[];
}

interface AlertVisualConfig {
  containerClass: string;
  renderIcon: () => React.ReactNode;
}

const CRITICAL_ALERT_VISUAL: AlertVisualConfig = {
  containerClass: "bg-destructive/12 dark:bg-destructive/15",
  renderIcon: () => (
    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-destructive/20 text-destructive">
      <AlertCircle className="size-3.5" />
    </span>
  ),
};

const ALERT_VISUALS: Record<AlertType, AlertVisualConfig> = {
  success: {
    containerClass: "bg-status-online-bg",
    renderIcon: () => (
      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-status-online text-white">
        <Check className="size-3.5 stroke-[2.5]" />
      </span>
    ),
  },
  info: {
    containerClass: "bg-primary-soft",
    renderIcon: () => (
      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold leading-none text-primary-foreground">
        i
      </span>
    ),
  },
  warning: {
    containerClass: "bg-amber-500/12 dark:bg-amber-500/15",
    renderIcon: () => (
      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-400">
        <AlertTriangle className="size-3.5" />
      </span>
    ),
  },
  error: CRITICAL_ALERT_VISUAL,
  critical: CRITICAL_ALERT_VISUAL,
};

export function AlertsPanel({ alerts }: AlertsPanelProps) {
  return (
    <section className="dashboard-card flex h-full min-h-[190px] flex-col gap-3.5 p-5">
      <div className="flex items-center gap-2.5">
        <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
          <Bell className="size-4" />
        </div>
        <h2 className="text-base font-semibold text-foreground">
          Alerts &amp; Notifications
        </h2>
      </div>

      {alerts.length === 0 ? (
        <div className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-status-online-bg/60 py-8 text-sm font-medium text-muted-foreground">
          <span className="flex size-5 items-center justify-center rounded-full bg-status-online text-white">
            <Check className="size-3 stroke-[2.5]" />
          </span>
          <span>No active alerts</span>
        </div>
      ) : (
        <div className="flex flex-1 flex-col justify-center gap-2.5">
          {alerts.map((alert) => {
            const visual = ALERT_VISUALS[alert.type];
            return (
              <div
                key={alert.id}
                className={`flex flex-col gap-1.5 rounded-xl px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3 ${visual.containerClass}`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  {visual.renderIcon()}
                  <p className="text-xs font-medium text-foreground sm:text-sm">
                    {alert.message}
                  </p>
                </div>

                <span className="pl-9 text-xs font-medium text-muted-foreground sm:shrink-0 sm:pl-0 sm:text-right">
                  {alert.timestamp}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
