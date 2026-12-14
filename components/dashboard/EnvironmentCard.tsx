import { Droplet, Thermometer } from "lucide-react";
import { formatPercent, formatTemp } from "@/lib/format";
import type { Environment } from "@/types/dashboard";

interface EnvironmentCardProps {
  environment: Environment;
}

export function EnvironmentCard({ environment }: EnvironmentCardProps) {
  return (
    <section className="dashboard-card flex flex-1 flex-col justify-between gap-3 p-4">
      <div className="flex items-center gap-2">
        <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
          <Thermometer className="size-4" />
        </div>
        <h2 className="text-sm font-semibold text-foreground">
          Environment (Tank Area)
        </h2>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-temperature-accent-bg text-temperature-accent">
            <Thermometer className="size-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-muted-foreground">
              Temperature
            </p>
            <p className="whitespace-nowrap text-base font-bold tracking-tight text-foreground xl:text-lg">
              {formatTemp(environment.temperatureC)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
            <Droplet className="size-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-muted-foreground">
              Humidity
            </p>
            <p className="whitespace-nowrap text-base font-bold tracking-tight text-foreground xl:text-lg">
              {formatPercent(environment.humidityPercent)}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
