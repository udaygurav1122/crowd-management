export interface AuthUser {
  id?: string;
  name?: string;
  email: string;
  role?: string;
}

export interface LoginResponse {
  token?: string;
  accessToken?: string;
  jwt?: string;
  user?: AuthUser;
  message?: string;
  errorMessage?: string;
}

export interface SiteZone {
  zoneId: string;
  name: string;
  securityLevel: 'high' | 'medium' | 'low';
}

export interface Site {
  siteId: string;
  name: string;
  timezone: string;
  country: string;
  city: string;
  zones: SiteZone[];
}

export interface AnalyticsRangeRequest {
  siteId: string;
  fromUtc: number;
  toUtc: number;
}

export interface FootfallResponse {
  siteId: string;
  fromUtc: number;
  toUtc: number;
  footfall: number;
}

export interface DwellResponse {
  siteId: string;
  fromUtc: number;
  toUtc: number;
  avgDwellMinutes: number;
  dwellRecords: number;
}

export interface OccupancyPoint {
  timeLabel: string;
  utc: number;
  occupancy: number;
}

export interface DemographicsPoint {
  timeLabel: string;
  utc: number;
  male: number;
  female: number;
}

export interface EntryExitRequest extends AnalyticsRangeRequest {
  pageNumber: number;
  pageSize: number;
}

export interface EntryExitRecord {
  personId: string;
  personName: string;
  gender?: string;
  sex?: string;
  zoneId: string;
  zoneName: string;
  severity?: string;
  entryUtc: number;
  entryLocal: string;
  exitUtc: number | null;
  exitLocal: string | null;
  dwellMinutes: number | null;
  avatarUrl?: string;
}

export interface EntryExitResponse {
  siteId: string;
  totalRecords: number;
  totalPages: number;
  pageNumber: number;
  pageSize: number;
  records: EntryExitRecord[];
}

export interface AlertItem {
  id: string;
  action: string;
  personName?: string;
  site: string;
  zone: string;
  severity: string;
  eventTime: string;
  dateLabel?: string;
  timeLabel?: string;
  read: boolean;
}

export interface LiveOccupancyPayload {
  siteId?: string;
  siteOccupancy?: number;
  occupancy?: number;
  count?: number;
  liveOccupancy?: number;
  male?: number;
  female?: number;
  males?: number;
  females?: number;
  utc?: number;
  timestamp?: number | string;
}
