import "server-only";

import { mockDashboardData } from "@/data/mock";
import { formatLitres, formatPercent, formatTemp } from "@/lib/format";
import {
  fetchHistory,
  fetchLatest,
  type ThingSpeakEntry,
} from "@/lib/thingspeak";
import type {
  ActivityLog,
  Alert,
  DashboardData,
  DailyUsage,
  HealthStatus,
  LevelTrendPoint,
  StatCard,
  StatCardTrend,
} from "@/types/dashboard";

const DASHBOARD_THRESHOLDS = {
  tankCapacityLiters: mockDashboardData.tankStatus.capacityLiters,
  offlineMinutes: 5,
  criticalLowLevelPercent: 20,
  warningLowLevelPercent: 30,
  fullLevelPercent: 100,
  waterTempNormalMinC: 10,
  waterTempNormalMaxC: 30,
  waterTempWarningMinC: 5,
  waterTempWarningMaxC: 35,
  trendDays: 7,
  maxRecentActivities: 5,
} as const;

const DAY_LABEL_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
});

const TIME_FORMATTER = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
});

const MS_PER_MINUTE = 60_000;
const MS_PER_HOUR = 3_600_000;
const MS_PER_DAY = 86_400_000;

function safeNumber(value: number | undefined, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function clampPercent(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.max(0, Math.min(100, value));
}

function toLocalDayKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDayLabel(date: Date): string {
  return DAY_LABEL_FORMATTER.format(date);
}

function formatDateTimeLabel(date: Date): string {
  return `${DAY_LABEL_FORMATTER.format(date)}, ${TIME_FORMATTER.format(date)}`;
}

function formatRelativeTimestamp(date: Date, now: Date): string {
  if (toLocalDayKey(date) === toLocalDayKey(now)) {
    return `Today, ${TIME_FORMATTER.format(date)}`;
  }
  return formatDateTimeLabel(date);
}

function getLastNDays(now: Date, days: number): Date[] {
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );
  const result: Date[] = [];

  for (let offset = days - 1; offset >= 0; offset -= 1) {
    result.push(new Date(startOfToday.getTime() - offset * MS_PER_DAY));
  }

  return result;
}

function sumField(
  entries: ReadonlyArray<ThingSpeakEntry>,
  pick: (entry: ThingSpeakEntry) => number | undefined
): number {
  let total = 0;
  for (const entry of entries) {
    total += Math.max(0, safeNumber(pick(entry), 0));
  }
  return total;
}

// Sums elapsed milliseconds between consecutive readings where motor = 1.
function computeMotorOnMs(entries: ReadonlyArray<ThingSpeakEntry>): number {
  if (entries.length < 2) {
    return 0;
  }

  let totalMs = 0;
  for (let i = 1; i < entries.length; i += 1) {
    const prev = entries[i - 1];
    const curr = entries[i];
    if (safeNumber(prev.motor, 0) === 1 && safeNumber(curr.motor, 0) === 1) {
      const gapMs = curr.createdAt.getTime() - prev.createdAt.getTime();
      if (Number.isFinite(gapMs) && gapMs > 0) {
        totalMs += gapMs;
      }
    }
  }

  return totalMs;
}

function formatDurationHoursMinutes(ms: number): string {
  const totalMinutes = Math.max(0, Math.round(ms / MS_PER_MINUTE));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours > 0 && minutes > 0) {
    return `${hours} h ${minutes} min`;
  }
  if (hours > 0) {
    return `${hours} h`;
  }
  return `${minutes} min`;
}

function formatTotalHours(ms: number): string {
  const totalHours = Math.max(0, Math.round(ms / MS_PER_HOUR));
  return `${totalHours} h`;
}

// Evaluates water temperature against Normal (10..30), Warning (5..10 or 30..35), or Critical limits.
function evaluateWaterQualityStatus(waterTempC: number): HealthStatus {
  if (
    waterTempC >= DASHBOARD_THRESHOLDS.waterTempNormalMinC &&
    waterTempC <= DASHBOARD_THRESHOLDS.waterTempNormalMaxC
  ) {
    return "Normal";
  }

  if (
    (waterTempC >= DASHBOARD_THRESHOLDS.waterTempWarningMinC &&
      waterTempC < DASHBOARD_THRESHOLDS.waterTempNormalMinC) ||
    (waterTempC > DASHBOARD_THRESHOLDS.waterTempNormalMaxC &&
      waterTempC <= DASHBOARD_THRESHOLDS.waterTempWarningMaxC)
  ) {
    return "Warning";
  }

  return "Critical";
}

function buildComparisonTrend(
  todayValue: number,
  yesterdayValue: number,
  lowerIsBetter: boolean
): StatCardTrend {
  if (yesterdayValue <= 0) {
    if (todayValue <= 0) {
      return {
        value: "0%",
        direction: "neutral",
        isPositive: true,
        label: "vs yesterday",
      };
    }

    return {
      value: "+100%",
      direction: "up",
      isPositive: !lowerIsBetter,
      label: "vs yesterday",
    };
  }

  const pctChange = Math.round(
    ((todayValue - yesterdayValue) / yesterdayValue) * 100
  );

  if (pctChange === 0) {
    return {
      value: "0%",
      direction: "neutral",
      isPositive: true,
      label: "vs yesterday",
    };
  }

  if (pctChange > 0) {
    return {
      value: `+${pctChange}%`,
      direction: "up",
      isPositive: !lowerIsBetter,
      label: "vs yesterday",
    };
  }

  return {
    value: `${pctChange}%`,
    direction: "down",
    isPositive: lowerIsBetter,
    label: "vs yesterday",
  };
}

// Derives up to 5 newest-first activity events from motor state changes and inflow increases.
function buildRecentActivity(
  sortedHistory: ReadonlyArray<ThingSpeakEntry>
): ActivityLog[] {
  if (sortedHistory.length === 0) {
    return [];
  }

  const events: Array<{ timestamp: number; log: ActivityLog }> = [];

  for (let i = 0; i < sortedHistory.length; i += 1) {
    const prev = i > 0 ? sortedHistory[i - 1] : undefined;
    const curr = sortedHistory[i];
    const dateTime = formatDateTimeLabel(curr.createdAt);
    const idPrefix = curr.entryId !== undefined ? String(curr.entryId) : String(i);

    if (prev && prev.motor !== undefined && curr.motor !== undefined) {
      const prevOn = prev.motor === 1;
      const currOn = curr.motor === 1;
      if (prevOn !== currOn) {
        const levelText =
          curr.level !== undefined
            ? formatPercent(clampPercent(curr.level))
            : "unknown";
        const modeSuffix =
          curr.mode === 1 ? " (Auto)" : curr.mode === 0 ? " (Manual)" : "";

        events.push({
          timestamp: curr.createdAt.getTime(),
          log: {
            id: `act-${idPrefix}-motor`,
            dateTime,
            event: currOn ? "Motor ON" : "Motor OFF",
            eventType: currOn ? "motor_on" : "motor_off",
            details: `Water level at ${levelText}${modeSuffix}`,
          },
        });
      }
    }

    const currInflow = safeNumber(curr.inflow, 0);
    const prevInflow = prev ? safeNumber(prev.inflow, 0) : 0;
    if (currInflow > 0 && currInflow > prevInflow) {
      events.push({
        timestamp: curr.createdAt.getTime(),
        log: {
          id: `act-${idPrefix}-inflow`,
          dateTime,
          event: "Inflow",
          eventType: "inflow",
          details: `+${formatLitres(Math.round(currInflow))} (From supply)`,
        },
      });
    }
  }

  return events
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, DASHBOARD_THRESHOLDS.maxRecentActivities)
    .map((item) => item.log);
}

// Generates critical/warning alerts from the latest reading, or normal/info alerts when healthy.
function buildAlerts(params: {
  levelPercent: number;
  isMotorOn: boolean;
  isOffline: boolean;
  waterTemperatureC: number;
  humidityPercent: number;
  waterQualityStatus: HealthStatus;
  timestamp: string;
}): Alert[] {
  const {
    levelPercent,
    isMotorOn,
    isOffline,
    waterTemperatureC,
    humidityPercent,
    waterQualityStatus,
    timestamp,
  } = params;

  const alerts: Alert[] = [];

  if (levelPercent < DASHBOARD_THRESHOLDS.criticalLowLevelPercent) {
    alerts.push({
      id: "alert-level-critical",
      type: "critical",
      message: `Water level is critical (${formatPercent(levelPercent)}).`,
      timestamp,
      read: false,
    });
  } else if (levelPercent <= DASHBOARD_THRESHOLDS.warningLowLevelPercent) {
    alerts.push({
      id: "alert-level-warning",
      type: "warning",
      message: `Water level is low (${formatPercent(levelPercent)}).`,
      timestamp,
      read: false,
    });
  }

  if (isMotorOn && levelPercent >= DASHBOARD_THRESHOLDS.fullLevelPercent) {
    alerts.push({
      id: "alert-motor-full",
      type: "warning",
      message: "Motor is ON while tank level is 100%.",
      timestamp,
      read: false,
    });
  }

  if (isOffline) {
    alerts.push({
      id: "alert-sensor-offline",
      type: "warning",
      message: `Sensor offline for more than ${DASHBOARD_THRESHOLDS.offlineMinutes} minutes.`,
      timestamp,
      read: false,
    });
  }

  if (alerts.length === 0) {
    alerts.push(
      {
        id: "alert-level-normal",
        type: "success",
        message: `Water level is normal (${formatPercent(levelPercent)})`,
        timestamp,
        read: false,
      },
      {
        id: "alert-env-info",
        type: "info",
        message: `Water temperature: ${formatTemp(waterTemperatureC)}, Humidity: ${formatPercent(humidityPercent)} (${waterQualityStatus}).`,
        timestamp,
        read: false,
      }
    );
  }

  return alerts;
}

export async function buildDashboardData(): Promise<DashboardData> {
  const [latest, rawHistory] = await Promise.all([
    fetchLatest(),
    fetchHistory(DASHBOARD_THRESHOLDS.trendDays),
  ]);

  const now = new Date();
  const sortedHistory = [...rawHistory].sort(
    (a, b) => a.createdAt.getTime() - b.createdAt.getTime()
  );

  // Group chronological history by local calendar day key (YYYY-MM-DD).
  const entriesByDay = new Map<string, ThingSpeakEntry[]>();
  for (const entry of sortedHistory) {
    const key = toLocalDayKey(entry.createdAt);
    const list = entriesByDay.get(key);
    if (list) {
      list.push(entry);
    } else {
      entriesByDay.set(key, [entry]);
    }
  }

  const todayKey = toLocalDayKey(now);
  const yesterdayDate = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() - 1
  );
  const yesterdayKey = toLocalDayKey(yesterdayDate);
  const todayEntries = entriesByDay.get(todayKey) ?? [];
  const yesterdayEntries = entriesByDay.get(yesterdayKey) ?? [];

  // Tank status: compute current liters from capacity and latest level; Online if < 5 min old.
  const levelPercent = clampPercent(safeNumber(latest.level, 0));
  const currentLiters = Math.round(
    (DASHBOARD_THRESHOLDS.tankCapacityLiters * levelPercent) / 100
  );
  const readingAgeMinutes =
    (now.getTime() - latest.createdAt.getTime()) / MS_PER_MINUTE;
  const isOffline = readingAgeMinutes >= DASHBOARD_THRESHOLDS.offlineMinutes;

  // Environment: air temperature and humidity from the latest reading.
  const airTemperatureC = safeNumber(latest.airTemp, 0);
  const humidityPercent = clampPercent(safeNumber(latest.humidity, 0));

  // Water quality: water temperature from latest reading and threshold-based health status.
  const waterTemperatureC = safeNumber(latest.waterTemp, 0);
  const waterQualityStatus = evaluateWaterQualityStatus(waterTemperatureC);

  // Motor state: status/mode from latest reading; run times summed from motor = 1 gaps.
  const isMotorOn = safeNumber(latest.motor, 0) === 1;
  const controlMode =
    safeNumber(latest.mode, 1) === 1 ? "Automatic" : "Manual";
  const motorRunTimeTodayMs = computeMotorOnMs(todayEntries);
  const motorTotalRunTimeMs = computeMotorOnMs(sortedHistory);

  // Last 7 calendar days for levelTrend (last reading per day, skipping empty days) and dailyUsage.
  const last7Days = getLastNDays(now, DASHBOARD_THRESHOLDS.trendDays);
  const levelTrend: LevelTrendPoint[] = [];

  for (const dayDate of last7Days) {
    const dayEntries = entriesByDay.get(toLocalDayKey(dayDate)) ?? [];
    const entriesWithLevel = dayEntries.filter(
      (entry) => typeof entry.level === "number" && Number.isFinite(entry.level)
    );
    if (entriesWithLevel.length === 0) {
      continue;
    }

    const lastReading = entriesWithLevel[entriesWithLevel.length - 1];
    const dayLevel = clampPercent(safeNumber(lastReading.level, 0));
    levelTrend.push({
      date: formatDayLabel(dayDate),
      levelPercent: dayLevel,
      liters: Math.round(
        (DASHBOARD_THRESHOLDS.tankCapacityLiters * dayLevel) / 100
      ),
    });
  }

  // Daily usage: sum of field7 per day for the last 7 days, marking today as current.
  const dailyUsage: DailyUsage[] =
    sortedHistory.length === 0
      ? []
      : last7Days.map((dayDate) => {
          const dayKey = toLocalDayKey(dayDate);
          const dayEntries = entriesByDay.get(dayKey) ?? [];
          const usageLiters = Math.round(
            sumField(dayEntries, (entry) => entry.usage)
          );
          const isCurrent = dayKey === todayKey;

          return isCurrent
            ? { date: formatDayLabel(dayDate), usageLiters, isCurrent: true }
            : { date: formatDayLabel(dayDate), usageLiters };
        });

  // Stat cards & monthly flow metrics derived from today, yesterday, current month, and full history.
  const todayUsage = Math.round(sumField(todayEntries, (e) => e.usage));
  const yesterdayUsage = Math.round(sumField(yesterdayEntries, (e) => e.usage));
  const todayInflow = Math.round(sumField(todayEntries, (e) => e.inflow));
  const yesterdayInflow = Math.round(
    sumField(yesterdayEntries, (e) => e.inflow)
  );

  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();
  const monthlyEntries = sortedHistory.filter(
    (entry) =>
      entry.createdAt.getFullYear() === currentYear &&
      entry.createdAt.getMonth() === currentMonth
  );

  const monthlyInflow = Math.round(sumField(monthlyEntries, (e) => e.inflow));
  const monthlyUsage = Math.round(sumField(monthlyEntries, (e) => e.usage));
  const monthlyBalance = Math.max(0, monthlyInflow - monthlyUsage);
  const totalUsage = Math.round(sumField(sortedHistory, (e) => e.usage));

  // Flow overview percentages follow the mock ratio against totalFlowLiters (inflow + usage).
  const totalFlowLiters = monthlyInflow + monthlyUsage;
  const inflowPercent =
    totalFlowLiters > 0
      ? Math.round((monthlyInflow / totalFlowLiters) * 100)
      : 0;
  const usagePercent =
    totalFlowLiters > 0
      ? Math.round((monthlyUsage / totalFlowLiters) * 100)
      : 0;
  const balancePercent = Math.max(0, inflowPercent - usagePercent);

  const statCards: StatCard[] = [
    {
      id: "todays-usage",
      title: "Today's Usage",
      value: todayUsage,
      unit: "L",
      formattedValue: formatLitres(todayUsage),
      trend: buildComparisonTrend(todayUsage, yesterdayUsage, true),
      icon: "droplet",
      tone: "blue",
    },
    {
      id: "todays-inflow",
      title: "Today's Inflow",
      value: todayInflow,
      unit: "L",
      formattedValue: formatLitres(todayInflow),
      trend: buildComparisonTrend(todayInflow, yesterdayInflow, false),
      icon: "inflow",
      tone: "blue",
    },
    {
      id: "water-saved",
      title: "Water Saved",
      value: monthlyBalance,
      unit: "L",
      formattedValue: formatLitres(monthlyBalance),
      subtitle: "This Month",
      icon: "leaf",
      tone: "green",
    },
    {
      id: "total-usage",
      title: "Total Usage",
      value: totalUsage,
      unit: "L",
      formattedValue: formatLitres(totalUsage),
      subtitle: "Till Now",
      icon: "calendar",
      tone: "blue",
    },
  ];

  const recentActivity = buildRecentActivity(sortedHistory);
  const alerts = buildAlerts({
    levelPercent,
    isMotorOn,
    isOffline,
    waterTemperatureC,
    humidityPercent,
    waterQualityStatus,
    timestamp: formatRelativeTimestamp(latest.createdAt, now),
  });

  return {
    location: mockDashboardData.location,
    availableLocations: [...mockDashboardData.availableLocations],
    tankStatus: {
      id: mockDashboardData.tankStatus.id,
      name: mockDashboardData.tankStatus.name,
      label: mockDashboardData.tankStatus.label,
      location: mockDashboardData.tankStatus.location,
      status: isOffline ? "Offline" : "Online",
      capacityLiters: DASHBOARD_THRESHOLDS.tankCapacityLiters,
      currentLiters,
      levelPercent,
      lastUpdated: formatRelativeTimestamp(latest.createdAt, now),
    },
    statCards,
    motorState: {
      isOn: isMotorOn,
      status: isMotorOn ? "Running" : "Stopped",
      controlMode,
      runTimeToday: formatDurationHoursMinutes(motorRunTimeTodayMs),
      totalRunTime: formatTotalHours(motorTotalRunTimeMs),
    },
    environment: {
      temperatureC: airTemperatureC,
      humidityPercent,
      status: "Normal",
    },
    waterQuality: {
      waterTemperatureC,
      status: waterQualityStatus,
    },
    levelTrend,
    levelTrend7: levelTrend,
    levelTrend30: [],
    dailyUsage,
    flowOverview: {
      periodLabel: "This Month",
      totalFlowLiters,
      inflow: { liters: monthlyInflow, percent: inflowPercent },
      usage: { liters: monthlyUsage, percent: usagePercent },
      balanceSaved: { liters: monthlyBalance, percent: balancePercent },
    },
    recentActivity,
    alerts,
  };
}
