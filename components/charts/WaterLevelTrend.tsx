"use client";

import * as React from "react";
import { BarChart2 } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type DotItemDotProps,
} from "recharts";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getLevelTrend } from "@/lib/api";
import { formatPercent } from "@/lib/format";
import type { LevelTrendPoint } from "@/types/dashboard";

type TrendRange = "7" | "30";

interface WaterLevelTrendProps {
  data: LevelTrendPoint[];
  data30?: LevelTrendPoint[];
}

const RANGE_OPTIONS: ReadonlyArray<{ value: TrendRange; label: string }> = [
  { value: "7", label: "Last 7 Days" },
  { value: "30", label: "Last 30 Days" },
];

interface CustomTooltipProps {
  active?: boolean;
  payload?: ReadonlyArray<{ value?: number }>;
  label?: string | number;
}

function LevelTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length) {
    return null;
  }

  const rawValue = payload[0]?.value;
  const percentText =
    typeof rawValue === "number" ? formatPercent(rawValue) : "--";

  return (
    <div className="rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs shadow-sm">
      <p className="font-medium text-muted-foreground">{label}</p>
      <p className="font-bold text-primary">{percentText}</p>
    </div>
  );
}

export function WaterLevelTrend({ data, data30 }: WaterLevelTrendProps) {
  const uid = React.useId().replace(/:/g, "");
  const [range, setRange] = React.useState<TrendRange>("7");
  const [displayedRange, setDisplayedRange] = React.useState<TrendRange>("7");
  const [fetched30, setFetched30] = React.useState<LevelTrendPoint[] | null>(
    null
  );
  const [fetched7, setFetched7] = React.useState<LevelTrendPoint[] | null>(
    null
  );
  const [hasAnimated, setHasAnimated] = React.useState(false);
  const requestIdRef = React.useRef(0);

  const chartData = React.useMemo(() => {
    if (displayedRange === "30") {
      return fetched30 ?? data30 ?? data;
    }
    return fetched7 ?? data;
  }, [data, data30, displayedRange, fetched30, fetched7]);

  const isThirtyDay = displayedRange === "30";
  const lastIndex = chartData.length - 1;

  async function handleRangeChange(nextValue: string | null) {
    if (nextValue !== "7" && nextValue !== "30") {
      return;
    }
    if (nextValue === range) {
      return;
    }

    setRange(nextValue);
    const requestId = ++requestIdRef.current;

    if (nextValue === "30") {
      const cached30 = fetched30 ?? data30;
      if (cached30 && cached30.length > 0) {
        setDisplayedRange("30");
        setHasAnimated(false);
        return;
      }

      const nextSeries = await getLevelTrend(30);
      if (requestIdRef.current !== requestId) {
        return;
      }
      setFetched30(nextSeries);
      setDisplayedRange("30");
      setHasAnimated(false);
      return;
    }

    const cached7 = fetched7 ?? data;
    if (cached7.length > 0) {
      setDisplayedRange("7");
      setHasAnimated(false);
      return;
    }

    const nextSeries = await getLevelTrend(7);
    if (requestIdRef.current !== requestId) {
      return;
    }
    setFetched7(nextSeries);
    setDisplayedRange("7");
    setHasAnimated(false);
  }

  const renderDot = React.useCallback(
    (dotProps: DotItemDotProps) => {
      const { cx, cy, index, value, payload } = dotProps;
      if (typeof cx !== "number" || typeof cy !== "number") {
        return <g key={`dot-empty-${index}`} />;
      }

      if (index === lastIndex) {
        const rawValue = Array.isArray(value) ? value[1] : value;
        const candidate =
          typeof rawValue === "number" && Number.isFinite(rawValue)
            ? rawValue
            : typeof payload?.levelPercent === "number" &&
                Number.isFinite(payload.levelPercent)
              ? payload.levelPercent
              : 0;
        const labelText = formatPercent(candidate);
        return (
          <g key={`dot-last-${index}`}>
            <rect
              x={cx - 21}
              y={cy - 33}
              width={42}
              height={22}
              rx={7}
              fill="var(--primary)"
            />
            <text
              x={cx}
              y={cy - 18.5}
              textAnchor="middle"
              fontSize={11}
              fontWeight={700}
              fill="var(--primary-foreground)"
            >
              {labelText}
            </text>
            <circle
              cx={cx}
              cy={cy}
              r={5.5}
              fill="var(--primary)"
              stroke="var(--card)"
              strokeWidth={2}
            />
          </g>
        );
      }

      if (isThirtyDay) {
        return <g key={`dot-hidden-${index}`} />;
      }

      return (
        <circle
          key={`dot-${index}`}
          cx={cx}
          cy={cy}
          r={3.5}
          fill="var(--card)"
          stroke="var(--primary)"
          strokeWidth={2}
        />
      );
    },
    [isThirtyDay, lastIndex]
  );

  return (
    <section className="dashboard-card flex h-full min-h-[210px] flex-col justify-between gap-2 p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
            <BarChart2 className="size-4" />
          </div>
          <h2 className="text-sm font-semibold text-foreground sm:text-base">
            Water Level Trend
          </h2>
        </div>

        <Select
          value={range}
          items={RANGE_OPTIONS}
          onValueChange={handleRangeChange}
        >
          <SelectTrigger
            size="sm"
            aria-label="Select trend range"
            className="h-7 rounded-lg border-border bg-card px-2.5 text-xs font-medium text-foreground shadow-none hover:bg-secondary/60"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent align="end" alignItemWithTrigger={false}>
            {RANGE_OPTIONS.map((option) => (
              <SelectItem
                key={option.value}
                value={option.value}
                className="text-xs"
              >
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="min-h-[158px] w-full flex-1">
        <ResponsiveContainer
          width="100%"
          height="100%"
          initialDimension={{ width: 320, height: 158 }}
        >
          <AreaChart
            key={displayedRange}
            data={chartData}
            margin={{ top: 36, right: 22, left: 0, bottom: 0 }}
          >
            <defs>
              <linearGradient id={`${uid}-area-fill`} x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="0%"
                  stopColor="var(--primary)"
                  stopOpacity={0.32}
                />
                <stop
                  offset="100%"
                  stopColor="var(--primary)"
                  stopOpacity={0.03}
                />
              </linearGradient>
            </defs>

            <CartesianGrid
              vertical={false}
              stroke="var(--border)"
              strokeOpacity={0.75}
            />

            <XAxis
              dataKey="date"
              interval={isThirtyDay ? 4 : 0}
              axisLine={false}
              tickLine={false}
              tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
              dy={6}
            />

            <YAxis
              width={40}
              domain={[0, 100]}
              ticks={[0, 25, 50, 75, 100]}
              axisLine={false}
              tickLine={false}
              tickFormatter={(val: number) => `${val}%`}
              tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
            />

            <Tooltip
              content={<LevelTooltip />}
              cursor={{ stroke: "var(--border)", strokeDasharray: "3 3" }}
            />

            <Area
              type="monotone"
              dataKey="levelPercent"
              stroke="var(--primary)"
              strokeWidth={2.5}
              fill={`url(#${uid}-area-fill)`}
              dot={renderDot}
              activeDot={{
                r: 5,
                fill: "var(--primary)",
                stroke: "var(--card)",
                strokeWidth: 2,
              }}
              isAnimationActive={!hasAnimated}
              animationDuration={650}
              onAnimationEnd={() => setHasAnimated(true)}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
