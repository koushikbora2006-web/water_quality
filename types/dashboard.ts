export type TankConnectionStatus = "Online" | "Offline" | "Maintenance";

export interface TankStatus {
  id: string;
  name: string;
  label: string;
  location: string;
  status: TankConnectionStatus;
  capacityLiters: number;
  currentLiters: number;
  levelPercent: number;
  lastUpdated: string;
}

export type StatCardIcon = "droplet" | "inflow" | "leaf" | "calendar";

export type StatCardTone = "blue" | "green";

export interface StatCardTrend {
  value: string;
  direction: "up" | "down" | "neutral";
  isPositive: boolean;
  label: string;
}

export interface StatCard {
  id: string;
  title: string;
  value: number;
  unit: string;
  formattedValue: string;
  subtitle?: string;
  trend?: StatCardTrend;
  icon: StatCardIcon;
  tone: StatCardTone;
}

export type MotorControlMode = "Automatic" | "Manual";

export type MotorOperationalStatus = "Running" | "Idle" | "Stopped" | "Fault";

export interface MotorState {
  isOn: boolean;
  status: MotorOperationalStatus;
  controlMode: MotorControlMode;
  runTimeToday: string;
  totalRunTime: string;
}

export type HealthStatus = "Normal" | "Warning" | "Critical";

export interface Environment {
  temperatureC: number;
  humidityPercent: number;
  status: HealthStatus;
}

export interface WaterQuality {
  waterTemperatureC: number;
  status: HealthStatus;
  ph?: number;
  tdsPpm?: number;
  turbidityNtu?: number;
}

export interface LevelTrendPoint {
  date: string;
  levelPercent: number;
  liters?: number;
}

export interface DailyUsage {
  date: string;
  usageLiters: number;
  isCurrent?: boolean;
}

export interface FlowMetric {
  liters: number;
  percent: number;
}

export interface FlowOverview {
  periodLabel: string;
  totalFlowLiters: number;
  inflow: FlowMetric;
  usage: FlowMetric;
  balanceSaved: FlowMetric;
}

export type ActivityEventType =
  | "motor_on"
  | "motor_off"
  | "inflow"
  | "alert"
  | "system";

export interface ActivityLog {
  id: string;
  dateTime: string;
  event: string;
  eventType: ActivityEventType;
  details: string;
}

export type AlertType = "success" | "info" | "warning" | "error" | "critical";

export interface Alert {
  id: string;
  type: AlertType;
  message: string;
  timestamp: string;
  read?: boolean;
}

export interface DashboardData {
  location: string;
  availableLocations: string[];
  tankStatus: TankStatus;
  statCards: StatCard[];
  motorState: MotorState;
  environment: Environment;
  waterQuality: WaterQuality;
  levelTrend: LevelTrendPoint[];
  levelTrend7: LevelTrendPoint[];
  levelTrend30: LevelTrendPoint[];
  dailyUsage: DailyUsage[];
  flowOverview: FlowOverview;
  recentActivity: ActivityLog[];
  alerts: Alert[];
}
