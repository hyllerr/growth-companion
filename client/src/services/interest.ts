import { request } from './request'
import type { Work, CategoryStat } from '@/types'

export function getWorkList(params?: {
  category?: string
  page?: number
  pageSize?: number
}): Promise<Work[]> {
  return request<Work[]>({
    url: '/interest/works',
    method: 'get',
    params,
  })
}

export function getWorkDetail(id: string): Promise<Work> {
  return request<Work>({
    url: `/interest/works/${id}`,
    method: 'get',
  })
}

export function uploadWork(data: {
  imageUrl: string
  title: string
  category: string
  tags: string[]
}): Promise<Work> {
  return request<Work>({
    url: '/interest/works',
    method: 'post',
    data,
  })
}

export function generateAiComment(data: {
  title: string
  category: string
  tags: string[]
}): Promise<{ comment: string }> {
  return request({
    url: '/interest/ai-comment',
    method: 'post',
    data,
  })
}

export function getCategoryStats(): Promise<CategoryStat[]> {
  return request<CategoryStat[]>({
    url: '/interest/categories',
    method: 'get',
  })
}
