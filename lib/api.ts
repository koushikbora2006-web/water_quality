// Data-access layer for the Water Tank Monitoring dashboard.
// These mock functions will later be replaced with real API calls to /api routes.

import { mockDashboardData } from "@/data/mock";
import type { DashboardData, LevelTrendPoint } from "@/types/dashboard";

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function getDashboardData(): Promise<DashboardData> {
  await delay(500);
  return structuredClone(mockDashboardData);
}

export async function getLevelTrend(
  days: 7 | 30
): Promise<LevelTrendPoint[]> {
  const series =
    days === 30
      ? mockDashboardData.levelTrend30
      : mockDashboardData.levelTrend7;
  return structuredClone(series);
}

export async function setMotorState(isOn: boolean): Promise<void> {
  void isOn;
  await delay(200);
}
