export interface TimeEntry {
  date: string;
  task: string;
  hours: number;
}

export interface ParsedLog {
  entries: TimeEntry[];
  errors: string[];
}

export interface ReportConfig {
  clientName: string;
  projectName: string;
  hourlyRate: number | null;
  reportPeriod: string;
}

export interface TaskGroup {
  task: string;
  entries: TimeEntry[];
  totalHours: number;
}

export interface WorkReport {
  config: ReportConfig;
  taskGroups: TaskGroup[];
  totalHours: number;
  totalCost: number | null;
  generatedAt: string;
}
