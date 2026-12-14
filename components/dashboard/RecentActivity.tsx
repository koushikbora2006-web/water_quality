import { Clock } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { ActivityEventType, ActivityLog } from "@/types/dashboard";

interface RecentActivityProps {
  activities: ActivityLog[];
}

const EVENT_DOT_CLASS: Record<ActivityEventType, string> = {
  motor_on: "bg-status-online",
  motor_off: "bg-status-online",
  inflow: "bg-primary",
  alert: "bg-status-warning",
  system: "bg-muted-foreground",
};

export function RecentActivity({ activities }: RecentActivityProps) {
  return (
    <section className="dashboard-card flex h-full min-h-[190px] flex-col gap-3.5 p-5">
      <div className="flex items-center gap-2.5">
        <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
          <Clock className="size-4" />
        </div>
        <h2 className="text-base font-semibold text-foreground">
          Recent Activity
        </h2>
      </div>

      {activities.length === 0 ? (
        <div className="flex flex-1 items-center justify-center rounded-xl bg-secondary/40 py-8 text-sm font-medium text-muted-foreground">
          No recent activity
        </div>
      ) : (
        <div className="w-full overflow-x-auto">
          <Table>
            <TableHeader className="[&_tr]:border-b-0">
              <TableRow className="border-0 bg-secondary/75 hover:bg-secondary/75">
                <TableHead className="h-9 rounded-l-lg px-3 text-xs font-medium text-muted-foreground">
                  Date &amp; Time
                </TableHead>
                <TableHead className="h-9 px-3 text-xs font-medium text-muted-foreground">
                  Event
                </TableHead>
                <TableHead className="h-9 rounded-r-lg px-3 text-xs font-medium text-muted-foreground">
                  Details
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {activities.map((activity) => (
                <TableRow
                  key={activity.id}
                  className="border-b border-border/50 last:border-b-0 hover:bg-muted/30"
                >
                  <TableCell className="px-3 py-2.5 text-xs font-medium text-foreground/85 sm:text-sm">
                    {activity.dateTime}
                  </TableCell>
                  <TableCell className="px-3 py-2.5 text-xs font-medium text-foreground sm:text-sm">
                    <span className="inline-flex items-center gap-2">
                      <span
                        className={`size-2 shrink-0 rounded-full ${EVENT_DOT_CLASS[activity.eventType]}`}
                        aria-hidden="true"
                      />
                      <span>{activity.event}</span>
                    </span>
                  </TableCell>
                  <TableCell className="px-3 py-2.5 text-xs text-muted-foreground sm:text-sm">
                    {activity.details}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </section>
  );
}
