import { request } from './request'
import type { ReportData } from '@/types'

export function getWeeklyReport(date?: string): Promise<ReportData> {
  return request<ReportData>({
    url: '/report/weekly',
    method: 'get',
    params: { date },
  })
}
