import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { UserInfo, UserRole } from '@/types'
import { storage } from '@/utils/storage'

const defaultUser: UserInfo = {
  id: 'u1',
  nickname: '家长',
  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=parent',
  gender: 'female',
  phone: '13800138000',
  role: 'parent',
}

export const useUserStore = defineStore('user', () => {
  const userInfo = ref<UserInfo | null>(storage.get<UserInfo>('userInfo') || defaultUser)

  const isLoggedIn = computed(() => !!userInfo.value)
  
  const role = computed(() => userInfo.value?.role || 'parent')
  
  const isParent = computed(() => role.value === 'parent')
  
  const isChild = computed(() => role.value === 'child')

  function setUserInfo(info: UserInfo) {
    userInfo.value = info
    storage.set('userInfo', info)
  }

  function updateUserInfo(info: Partial<UserInfo>) {
    if (userInfo.value) {
      userInfo.value = { ...userInfo.value, ...info }
      storage.set('userInfo', userInfo.value)
    }
  }

  function toggleRole() {
    if (userInfo.value) {
      const newRole: UserRole = userInfo.value.role === 'parent' ? 'child' : 'parent'
      updateUserInfo({ role: newRole })
      if (newRole === 'child') {
        userInfo.value.nickname = '小明同学'
        userInfo.value.avatar = 'https://api.dicebear.com/7.x/avataaars/svg?seed=child'
      } else {
        userInfo.value.nickname = '家长'
        userInfo.value.avatar = 'https://api.dicebear.com/7.x/avataaars/svg?seed=parent'
      }
    }
  }

  function logout() {
    userInfo.value = null
    storage.remove('userInfo')
    storage.remove('token')
  }

  return {
    userInfo,
    isLoggedIn,
    role,
    isParent,
    isChild,
    setUserInfo,
    updateUserInfo,
    toggleRole,
    logout,
  }
})
