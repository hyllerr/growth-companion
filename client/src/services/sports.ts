import { request } from './request'
import type { SportsRecord } from '@/types'

export function getSportsList(params?: { date?: string; page?: number; pageSize?: number }): Promise<SportsRecord[]> {
  return request<SportsRecord[]>({
    url: '/sports/list',
    method: 'get',
    params,
  })
}

export function addSports(data: Omit<SportsRecord, 'id'>): Promise<SportsRecord> {
  return request<SportsRecord>({
    url: '/sports',
    method: 'post',
    data,
  })
}

export function updateSports(id: string, data: Partial<SportsRecord>): Promise<SportsRecord> {
  return request<SportsRecord>({
    url: `/sports/${id}`,
    method: 'put',
    data,
  })
}

export function deleteSports(id: string): Promise<void> {
  return request<void>({
    url: `/sports/${id}`,
    method: 'delete',
  })
}

export function getSportsStats(params: { startDate: string; endDate: string }): Promise<{ total: number; totalCalories: number; list: SportsRecord[] }> {
  return request({
    url: '/sports/stats',
    method: 'get',
    params,
  })
}
