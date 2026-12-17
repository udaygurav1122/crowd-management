import api from './api';
import {
  AnalyticsRangeRequest,
  DemographicsPoint,
  DwellResponse,
  FootfallResponse,
  OccupancyPoint,
} from '../types';
import { formatHourLabel } from '../utils/dateUtils';

type RawBucket = Record<string, unknown>;

function extractBucketArray(payload: unknown): RawBucket[] {
  if (Array.isArray(payload)) {
    return payload as RawBucket[];
  }
  if (payload && typeof payload === 'object') {
    const obj = payload as Record<string, unknown>;
    const candidate =
      obj.buckets ??
      obj.data ??
      obj.records ??
      obj.series ??
      obj.timeline ??
      obj.hourly ??
      obj.occupancy ??
      obj.results;
    if (Array.isArray(candidate)) {
      return candidate as RawBucket[];
    }
    for (const value of Object.values(obj)) {
      if (Array.isArray(value)) {
        return value as RawBucket[];
      }
    }
  }
  return [];
}

function toNumber(val: unknown, fallback = 0): number {
  const num = Number(val);
  return Number.isFinite(num) ? num : fallback;
}

function extractUtcMillis(b: RawBucket): number {
  const raw =
    b.utc ?? b.timestamp ?? b.bucketUtc ?? b.hourUtc ?? b.startUtc ?? b.timeUtc;
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return raw;
  }
  if (typeof raw === 'string') {
    const asNum = Number(raw);
    if (Number.isFinite(asNum) && asNum > 0) return asNum;
    const parsed = Date.parse(raw);
    if (Number.isFinite(parsed)) return parsed;
  }
  return 0;
}

function extractTimeLabel(b: RawBucket, utc: number): string {
  const localCandidate = b.local ?? b.localTime ?? b.time ?? b.label;
  if (typeof localCandidate === 'string' && localCandidate.trim()) {
    return formatHourLabel(utc, localCandidate);
  }
  if (typeof b.hour === 'number' && Number.isFinite(b.hour)) {
    return `${String(b.hour).padStart(2, '0')}:00`;
  }
  if (typeof b.hour === 'string' && b.hour.trim()) {
    return formatHourLabel(utc, b.hour);
  }
  return formatHourLabel(utc);
}

export async function getFootfall(params: AnalyticsRangeRequest): Promise<FootfallResponse> {
  const response = await api.post<FootfallResponse>('/analytics/footfall', params);
  return response.data;
}

export async function getDwellTime(params: AnalyticsRangeRequest): Promise<DwellResponse> {
  const response = await api.post<DwellResponse>('/analytics/dwell', params);
  return response.data;
}

export async function getOccupancySeries(params: AnalyticsRangeRequest): Promise<OccupancyPoint[]> {
  const response = await api.post<unknown>('/analytics/occupancy', params);
  const buckets = extractBucketArray(response.data);

  return buckets.map((b) => {
    const utc = extractUtcMillis(b);
    const occupancy = toNumber(
      b.avg ??
        b.avgOccupancy ??
        b.occupancy ??
        b.count ??
        b.peopleCount ??
        b.total ??
        b.value ??
        0
    );
    return {
      utc,
      timeLabel: extractTimeLabel(b, utc),
      occupancy: Math.round(occupancy),
    };
  });
}

export async function getDemographicsSeries(
  params: AnalyticsRangeRequest
): Promise<DemographicsPoint[]> {
  const response = await api.post<unknown>('/analytics/demographics', params);
  const buckets = extractBucketArray(response.data);

  return buckets.map((b) => {
    const utc = extractUtcMillis(b);
    const male = toNumber(b.male ?? b.males ?? b.maleCount ?? 0);
    const female = toNumber(b.female ?? b.females ?? b.femaleCount ?? 0);
    return {
      utc,
      timeLabel: extractTimeLabel(b, utc),
      male: Math.round(male),
      female: Math.round(female),
    };
  });
}
