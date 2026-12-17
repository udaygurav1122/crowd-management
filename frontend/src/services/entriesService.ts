import api from './api';
import { EntryExitRequest, EntryExitResponse } from '../types';

export async function getEntryExitRecords(
  params: EntryExitRequest
): Promise<EntryExitResponse> {
  const response = await api.post<EntryExitResponse>('/analytics/entry-exit', params);
  return response.data;
}
