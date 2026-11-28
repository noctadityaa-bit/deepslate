import { apiRequest } from './client';
import type { HealthData } from '../types/contracts';

export async function fetchHealth(): Promise<HealthData> {
  const res = await apiRequest<HealthData>('/health', { auth: false });
  return res.data;
}
