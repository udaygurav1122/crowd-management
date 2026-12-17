import api from './api';
import { Site } from '../types';

export async function getSites(): Promise<Site[]> {
  const response = await api.get<Site[] | { sites?: Site[]; data?: Site[] }>('/sites');
  const payload = response.data;
  if (Array.isArray(payload)) {
    return payload;
  }
  if (Array.isArray(payload?.sites)) {
    return payload.sites;
  }
  if (Array.isArray(payload?.data)) {
    return payload.data;
  }
  return [];
}
