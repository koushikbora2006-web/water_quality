import { Suspense } from "react";
import { DailyUsageChart } from "@/components/charts/DailyUsageChart";
import { WaterLevelTrend } from "@/components/charts/WaterLevelTrend";
import { AlertsPanel } from "@/components/dashboard/AlertsPanel";
import { EnvironmentCard } from "@/components/dashboard/EnvironmentCard";
import { FlowOverviewCard } from "@/components/dashboard/FlowOverviewCard";
import { Header } from "@/components/dashboard/Header";
import { MotorControlCard } from "@/components/dashboard/MotorControlCard";
import { RecentActivity } from "@/components/dashboard/RecentActivity";
import { StatCard } from "@/components/dashboard/StatCard";
import { TankCard } from "@/components/dashboard/TankCard";
import { WaterQualityCard } from "@/components/dashboard/WaterQualityCard";
import { Skeleton } from "@/components/ui/skeleton";
import { getDashboardData } from "@/lib/api";

function DashboardSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto flex max-w-[1440px] flex-col gap-4 px-4 py-6 sm:px-6">
        <div className="mb-1 flex items-center justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-3">
            <Skeleton className="size-8.5 rounded-full" />
            <Skeleton className="h-6 w-44 rounded-lg sm:w-56" />
          </div>
          <div className="flex shrink-0 items-center gap-2.5 sm:gap-4">
            <Skeleton className="h-6 w-16 rounded-md sm:h-8 sm:w-22" />
            <Skeleton className="h-9 w-11 rounded-md sm:h-12 sm:w-14" />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[30fr_70fr]">
          <Skeleton className="min-h-[420px] rounded-2xl lg:h-full" />
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} className="min-h-[108px] rounded-2xl" />
              ))}
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-[1.05fr_0.9fr_1.35fr]">
              <Skeleton className="min-h-[210px] rounded-2xl" />
              <div className="flex flex-col gap-4">
                <Skeleton className="min-h-[102px] rounded-2xl" />
                <Skeleton className="min-h-[96px] rounded-2xl" />
              </div>
              <Skeleton className="min-h-[210px] rounded-2xl md:col-span-2 lg:col-span-1" />
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-[44fr_56fr]">
              <Skeleton className="min-h-[188px] rounded-2xl" />
              <Skeleton className="min-h-[188px] rounded-2xl" />
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-[58fr_42fr]">
          <Skeleton className="min-h-[190px] rounded-2xl" />
          <Skeleton className="min-h-[190px] rounded-2xl" />
        </div>
      </main>
    </div>
  );
}

async function DashboardContent() {
  const data = await getDashboardData();

  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto flex max-w-[1440px] flex-col gap-4 px-4 py-6 sm:px-6">
        <Header
          location={data.location}
          availableLocations={data.availableLocations}
        />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[30fr_70fr]">
          <div className="lg:h-full">
            <TankCard tank={data.tankStatus} />
          </div>

          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
              {data.statCards.map((stat) => (
                <StatCard key={stat.id} stat={stat} />
              ))}
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-[1.05fr_0.9fr_1.35fr]">
              <MotorControlCard motor={data.motorState} />
              <div className="flex h-full flex-col gap-4">
                <EnvironmentCard environment={data.environment} />
                <WaterQualityCard waterQuality={data.waterQuality} />
              </div>
              <div className="md:col-span-2 lg:col-span-1">
                <WaterLevelTrend data={data.levelTrend} />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-[44fr_56fr]">
              <FlowOverviewCard flow={data.flowOverview} />
              <DailyUsageChart data={data.dailyUsage} />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-[58fr_42fr]">
          <RecentActivity activities={data.recentActivity} />
          <AlertsPanel alerts={data.alerts} />
        </div>
      </main>
    </div>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}
