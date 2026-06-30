import type { ProjectBrief, UserBrief } from '../../../shared/models/brief.models';

export type WeatherType = 'SUNNY' | 'CLOUDY' | 'RAINY' | 'WINDY' | 'FOGGY' | 'OTHER';

export interface DailyLog {
  id: string;
  project: ProjectBrief;
  logDate: string;
  weather: WeatherType;
  summary?: string | null;
  workerCount: number;
  activities?: string | null;
  issues?: string | null;
  materialsUsed?: string | null;
  observations?: string | null;
  createdBy?: UserBrief | null;
  createdAt: string;
  updatedAt: string;
}

export interface DailyLogRequest {
  logDate: string;
  weather: WeatherType;
  summary?: string | null;
  workerCount: number;
  activities?: string | null;
  issues?: string | null;
  materialsUsed?: string | null;
  observations?: string | null;
}

export type DailyLogUpdateRequest = DailyLogRequest;

export interface DailyLogSummary {
  id: string;
  projectId: string;
  projectName: string;
  logDate: string;
  weather: WeatherType;
  summary?: string | null;
  workerCount: number;
}

export interface DailyLogFilters {
  search?: string;
  projectId?: string;
  weather?: WeatherType | '';
  dateFrom?: string;
  dateTo?: string;
  createdBy?: string;
  page?: number;
  size?: number;
  sort?: string;
}
