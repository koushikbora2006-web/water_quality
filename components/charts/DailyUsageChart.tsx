"use client";

import * as React from "react";
import { BarChart3 } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  Rectangle,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type BarShapeProps,
  type LabelProps,
} from "recharts";
import { formatLitres } from "@/lib/format";
import type { DailyUsage } from "@/types/dashboard";

interface DailyUsageChartProps {
  data: DailyUsage[];
}

interface UsageTooltipProps {
  active?: boolean;
  payload?: ReadonlyArray<{ value?: number }>;
  label?: string | number;
}

function UsageTooltip({ active, payload, label }: UsageTooltipProps) {
  if (!active || !payload?.length) {
    return null;
  }

  const rawValue = payload[0]?.value;
  const formatted =
    typeof rawValue === "number" ? formatLitres(rawValue) : "--";

  return (
    <div className="rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs shadow-sm">
      <p className="font-medium text-muted-foreground">{label}</p>
      <p className="font-bold text-primary">{formatted}</p>
    </div>
  );
}

export function DailyUsageChart({ data }: DailyUsageChartProps) {
  const uid = React.useId().replace(/:/g, "");
  const [hasAnimated, setHasAnimated] = React.useState(false);

  const chartData = React.useMemo(() => data, [data]);
  const lastIndex = chartData.length - 1;

  const renderBarShape = React.useCallback(
    (props: BarShapeProps) => {
      const payload = props.payload as DailyUsage | undefined;
      const isHighlighted = Boolean(payload?.isCurrent) || props.index === lastIndex;
      const fill = isHighlighted ? "var(--primary)" : `url(#${uid}-bar-soft)`;

      return (
        <Rectangle
          x={props.x}
          y={props.y}
          width={props.width}
          height={Math.max(0, props.height)}
          radius={[6, 6, 0, 0]}
          fill={fill}
        />
      );
    },
    [lastIndex, uid]
  );

  const renderBarLabel = React.useCallback(
    (labelProps: LabelProps) => {
      const x = Number(labelProps.x ?? 0);
      const y = Number(labelProps.y ?? 0);
      const width = Number(labelProps.width ?? 0);
      const index = labelProps.index ?? -1;
      const numericValue = Number(labelProps.value ?? 0);
      const centerX = x + width / 2;
      const text = formatLitres(numericValue);

      const isCurrent =
        index === lastIndex || Boolean(chartData[index]?.isCurrent);

      if (isCurrent) {
        return (
          <g>
            <rect
              x={centerX - 27}
              y={y - 26}
              width={54}
              height={20}
              rx={6}
              fill="var(--primary)"
            />
            <text
              x={centerX}
              y={y - 12.5}
              textAnchor="middle"
              fontSize={10.5}
              fontWeight={700}
              fill="var(--primary-foreground)"
            >
              {text}
            </text>
          </g>
        );
      }

      return (
        <text
          x={centerX}
          y={y - 7}
          textAnchor="middle"
          fontSize={10.5}
          fontWeight={600}
          fill="var(--foreground)"
        >
          {text}
        </text>
      );
    },
    [chartData, lastIndex]
  );

  return (
    <section className="dashboard-card flex h-full min-h-[188px] flex-col justify-between gap-2 p-4 sm:p-5">
      <div className="flex items-center gap-2">
        <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
          <BarChart3 className="size-4" />
        </div>
        <h2 className="text-sm font-semibold text-foreground sm:text-base">
          Daily Usage{" "}
          <span className="text-xs font-medium text-muted-foreground">
            (Last 7 Days)
          </span>
        </h2>
      </div>

      <div className="h-[152px] w-full">
        <ResponsiveContainer
          width="100%"
          height="100%"
          initialDimension={{ width: 420, height: 152 }}
        >
          <BarChart
            data={chartData}
            margin={{ top: 32, right: 14, left: 0, bottom: 0 }}
            barCategoryGap="24%"
          >
            <defs>
              <linearGradient id={`${uid}-bar-soft`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--chart-2)" stopOpacity={0.9} />
                <stop offset="100%" stopColor="var(--chart-3)" stopOpacity={0.85} />
              </linearGradient>
            </defs>

            <CartesianGrid
              vertical={false}
              stroke="var(--border)"
              strokeOpacity={0.75}
            />

            <XAxis
              dataKey="date"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
              dy={6}
            />

            <YAxis
              width={68}
              domain={[0, 3000]}
              ticks={[0, 1000, 2000, 3000]}
              axisLine={false}
              tickLine={false}
              tickFormatter={(val: number) => formatLitres(val)}
              tick={{
                fill: "var(--muted-foreground)",
                fontSize: 11,
                style: { fontSize: 11, whiteSpace: "nowrap" },
              }}
            />

            <Tooltip
              content={<UsageTooltip />}
              cursor={{ fill: "var(--primary-soft)", opacity: 0.4 }}
            />

            <Bar
              dataKey="usageLiters"
              maxBarSize={32}
              shape={renderBarShape}
              isAnimationActive={!hasAnimated}
              animationDuration={650}
              onAnimationEnd={() => setHasAnimated(true)}
            >
              <LabelList dataKey="usageLiters" position="top" content={renderBarLabel} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
