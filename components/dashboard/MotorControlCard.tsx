"use client";

import * as React from "react";
import { Clock, Cog, History, Settings, Zap } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { setMotorState } from "@/lib/api";
import type { MotorState } from "@/types/dashboard";

interface MotorControlCardProps {
  motor: MotorState;
}

export function MotorControlCard({ motor }: MotorControlCardProps) {
  const [isOn, setIsOn] = React.useState(motor.isOn);
  const [isPending, setIsPending] = React.useState(false);

  async function handleCheckedChange(nextChecked: boolean) {
    const previous = isOn;
    setIsOn(nextChecked);
    setIsPending(true);

    try {
      await setMotorState(nextChecked);
    } catch {
      setIsOn(previous);
    } finally {
      setIsPending(false);
    }
  }

  const displayStatus = isOn
    ? motor.isOn
      ? motor.status
      : "Running"
    : "Stopped";

  return (
    <section className="dashboard-card flex h-full min-h-[210px] flex-col justify-between gap-4 p-5">
      {/* Header Row */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
            <Cog className="size-4.5" />
          </div>
          <h2 className="text-sm font-semibold text-foreground sm:text-base">
            Motor / Relay Control
          </h2>
        </div>

        <div
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full py-0.5 pr-1 pl-2.5 transition-colors ${
            isOn
              ? "bg-status-online text-white"
              : "bg-secondary text-muted-foreground"
          } ${isPending ? "opacity-60" : ""}`}
        >
          <span className="text-[11px] font-bold tracking-wide select-none">
            {isOn ? "ON" : "OFF"}
          </span>
          <Switch
            checked={isOn}
            onCheckedChange={handleCheckedChange}
            disabled={isPending}
            aria-label="Toggle motor relay"
            className="data-checked:bg-white/25 data-unchecked:bg-muted-foreground/30 [&_[data-slot=switch-thumb]]:bg-white dark:data-unchecked:bg-muted-foreground/40"
          />
        </div>
      </div>

      {/* Status & Telemetry Rows */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2 text-sm">
          <div className="flex items-center gap-2.5 text-muted-foreground">
            <Zap className="size-4 shrink-0 text-amber-500" />
            <span>Motor Status</span>
          </div>
          <span
            className={`font-bold ${
              isOn ? "text-foreground" : "text-muted-foreground"
            }`}
          >
            {displayStatus}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 text-sm">
          <div className="flex items-center gap-2.5 text-muted-foreground">
            <Settings className="size-4 shrink-0 text-primary" />
            <span>Control Mode</span>
          </div>
          <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-semibold text-primary">
            {motor.controlMode}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 text-sm">
          <div className="flex items-center gap-2.5 text-muted-foreground">
            <Clock className="size-4 shrink-0 text-primary" />
            <span>Run Time (Today)</span>
          </div>
          <span className="font-semibold text-foreground">
            {motor.runTimeToday}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 text-sm">
          <div className="flex items-center gap-2.5 text-muted-foreground">
            <History className="size-4 shrink-0 text-primary" />
            <span>Total Run Time</span>
          </div>
          <span className="font-semibold text-foreground">
            {motor.totalRunTime}
          </span>
        </div>
      </div>
    </section>
  );
}
