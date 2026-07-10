import { request } from './request'
import type { StudyRecord } from '@/types'

export function getStudyList(params?: { date?: string; page?: number; pageSize?: number }): Promise<StudyRecord[]> {
  return request<StudyRecord[]>({
    url: '/study/list',
    method: 'get',
    params,
  })
}

export function addStudy(data: Omit<StudyRecord, 'id'>): Promise<StudyRecord> {
  return request<StudyRecord>({
    url: '/study',
    method: 'post',
    data,
  })
}

export function updateStudy(id: string, data: Partial<StudyRecord>): Promise<StudyRecord> {
  return request<StudyRecord>({
    url: `/study/${id}`,
    method: 'put',
    data,
  })
}

export function deleteStudy(id: string): Promise<void> {
  return request<void>({
    url: `/study/${id}`,
    method: 'delete',
  })
}

export function getStudyStats(params: { startDate: string; endDate: string }): Promise<{ total: number; list: StudyRecord[] }> {
  return request({
    url: '/study/stats',
    method: 'get',
    params,
  })
}
