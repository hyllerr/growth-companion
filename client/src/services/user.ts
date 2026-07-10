import { request } from './request'
import type { UserInfo } from '@/types'

export function getUserInfo(): Promise<UserInfo> {
  return request<UserInfo>({
    url: '/user/info',
    method: 'get',
  })
}

export function updateUserInfo(data: Partial<UserInfo>): Promise<UserInfo> {
  return request<UserInfo>({
    url: '/user/info',
    method: 'put',
    data,
  })
}

export function login(data: { phone: string; code: string }): Promise<{ token: string }> {
  return request<{ token: string }>({
    url: '/user/login',
    method: 'post',
    data,
  })
}

export function sendSmsCode(phone: string): Promise<void> {
  return request<void>({
    url: '/user/sms-code',
    method: 'post',
    data: { phone },
  })
}
