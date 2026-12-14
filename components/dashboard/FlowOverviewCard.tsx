"use client";

import * as React from "react";
import { Waves } from "lucide-react";
import { Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { formatLitres, formatPercent } from "@/lib/format";
import type { FlowOverview } from "@/types/dashboard";

interface FlowOverviewCardProps {
  flow: FlowOverview;
}

interface FlowSlice {
  name: string;
  liters: number;
  percent: number;
  fill: string;
  swatchClass: string;
}

interface FlowTooltipProps {
  active?: boolean;
  payload?: ReadonlyArray<{ payload?: FlowSlice }>;
}

function FlowTooltip({ active, payload }: FlowTooltipProps) {
  const item = payload?.[0]?.payload;
  if (!active || !item) {
    return null;
  }

  return (
    <div className="rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs shadow-sm">
      <p className="font-medium text-muted-foreground">{item.name}</p>
      <p className="font-bold text-foreground">
        {formatLitres(item.liters)} ({formatPercent(item.percent)})
      </p>
    </div>
  );
}

export function FlowOverviewCard({ flow }: FlowOverviewCardProps) {
  const [hasAnimated, setHasAnimated] = React.useState(false);

  const slices = React.useMemo<FlowSlice[]>(
    () => [
      {
        name: "Inflow",
        liters: flow.inflow.liters,
        percent: flow.inflow.percent,
        fill: "var(--primary)",
        swatchClass: "bg-primary",
      },
      {
        name: "Usage",
        liters: flow.usage.liters,
        percent: flow.usage.percent,
        fill: "var(--chart-2)",
        swatchClass: "bg-chart-2",
      },
      {
        name: "Balance (Saved)",
        liters: flow.balanceSaved.liters,
        percent: flow.balanceSaved.percent,
        fill: "var(--chart-3)",
        swatchClass: "bg-chart-3",
      },
    ],
    [flow]
  );

  return (
    <section className="dashboard-card flex h-full min-h-[188px] flex-col justify-between gap-3 p-4 sm:p-5">
      <div className="flex items-center gap-2">
        <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
          <Waves className="size-4" />
        </div>
        <h2 className="text-sm font-semibold text-foreground sm:text-base">
          Water Flow Overview
        </h2>
      </div>

      <div className="flex flex-1 flex-col items-center gap-4 sm:flex-row sm:gap-5">
        {/* Donut Chart */}
        <div className="relative h-[132px] w-[132px] shrink-0">
          <ResponsiveContainer
            width="100%"
            height="100%"
            initialDimension={{ width: 132, height: 132 }}
          >
            <PieChart>
              <Pie
                data={slices}
                dataKey="liters"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={44}
                outerRadius={61}
                startAngle={90}
                endAngle={-270}
                paddingAngle={2}
                cornerRadius={4}
                stroke="none"
                isAnimationActive={!hasAnimated}
                animationDuration={650}
                onAnimationEnd={() => setHasAnimated(true)}
              />
              <Tooltip
                content={<FlowTooltip />}
                wrapperStyle={{ zIndex: 20, pointerEvents: "none" }}
              />
            </PieChart>
          </ResponsiveContainer>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-sm font-bold leading-tight text-foreground">
              {formatLitres(flow.totalFlowLiters)}
            </span>
            <span className="mt-0.5 text-[11px] font-medium text-muted-foreground">
              {flow.periodLabel}
            </span>
          </div>
        </div>

        {/* Legend with exact provided values & percentages */}
        <div className="flex w-full min-w-0 flex-1 flex-col gap-2.5">
          {slices.map((slice) => (
            <div
              key={slice.name}
              className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2.5 text-xs"
            >
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className={`size-2.5 shrink-0 rounded-[3px] ${slice.swatchClass}`}
                />
                <span className="truncate font-medium text-muted-foreground">
                  {slice.name}
                </span>
              </div>

              <span className="whitespace-nowrap text-right font-bold tabular-nums text-foreground">
                {formatLitres(slice.liters)}
              </span>

              <span className="w-10 whitespace-nowrap text-right font-medium tabular-nums text-muted-foreground">
                ({formatPercent(slice.percent)})
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
