import { request } from './request'
import type { MoodRecord } from '@/types'

export function getMoodList(params?: { date?: string; page?: number; pageSize?: number }): Promise<MoodRecord[]> {
  return request<MoodRecord[]>({
    url: '/mood/list',
    method: 'get',
    params,
  })
}

export function addMood(data: Omit<MoodRecord, 'id'>): Promise<MoodRecord> {
  return request<MoodRecord>({
    url: '/mood',
    method: 'post',
    data,
  })
}

export function updateMood(id: string, data: Partial<MoodRecord>): Promise<MoodRecord> {
  return request<MoodRecord>({
    url: `/mood/${id}`,
    method: 'put',
    data,
  })
}

export function deleteMood(id: string): Promise<void> {
  return request<void>({
    url: `/mood/${id}`,
    method: 'delete',
  })
}

export function getMoodStats(params: { startDate: string; endDate: string }): Promise<{ avgScore: number; list: MoodRecord[] }> {
  return request({
    url: '/mood/stats',
    method: 'get',
    params,
  })
}
