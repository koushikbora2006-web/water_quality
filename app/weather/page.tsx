import { CloudSun } from "lucide-react";

export default function WeatherPage() {
  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto flex max-w-[1440px] flex-col gap-4 px-4 py-6 sm:px-6">
        <section className="dashboard-card flex min-h-[240px] flex-col items-center justify-center gap-3 p-8 text-center">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
            <CloudSun className="size-6" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-foreground">
            Weather
          </h1>
          <p className="text-sm font-medium text-muted-foreground">
            Coming soon
          </p>
        </section>
      </main>
    </div>
  );
}
