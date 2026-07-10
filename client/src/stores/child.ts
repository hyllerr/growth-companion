import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Child } from '@/types'
import { storage } from '@/utils/storage'

export const useChildStore = defineStore('child', () => {
  const children = ref<Child[]>(storage.get<Child[]>('children') || [])
  const currentChildId = ref<string | null>(storage.get<string>('currentChildId') || null)

  const currentChild = computed(() => {
    if (!currentChildId.value || children.value.length === 0) return null
    return children.value.find(c => c.id === currentChildId.value) || null
  })

  const sortedChildren = computed(() => {
    return [...children.value].sort((a, b) => a.birthOrder - b.birthOrder)
  })

  function setCurrentChild(id: string) {
    currentChildId.value = id
    storage.set('currentChildId', id)
  }

  function addChild(child: Omit<Child, 'id' | 'userId' | 'birthOrder' | 'createdAt'>) {
    const newChild: Child = {
      ...child,
      id: Date.now().toString(),
      userId: '1',
      birthOrder: children.value.length + 1,
      createdAt: new Date().toISOString(),
    }
    children.value.push(newChild)
    storage.set('children', children.value)

    if (!currentChildId.value) {
      setCurrentChild(newChild.id)
    }

    return newChild
  }

  function updateChild(id: string, data: Partial<Child>) {
    const index = children.value.findIndex(c => c.id === id)
    if (index !== -1) {
      children.value[index] = { ...children.value[index], ...data }
      storage.set('children', children.value)
    }
  }

  function deleteChild(id: string) {
    const index = children.value.findIndex(c => c.id === id)
    if (index !== -1) {
      children.value.splice(index, 1)
      children.value.forEach((child, i) => {
        child.birthOrder = i + 1
      })
      storage.set('children', children.value)

      if (currentChildId.value === id) {
        if (children.value.length > 0) {
          setCurrentChild(children.value[0].id)
        } else {
          currentChildId.value = null
          storage.remove('currentChildId')
        }
      }
    }
  }

  function initMockData() {
    if (children.value.length === 0) {
      const mockChildren: Child[] = [
        {
          id: '1',
          userId: '1',
          name: '小明',
          avatar: '',
          gender: 'boy',
          birthday: '2016-03-15',
          grade: '三年级',
          school: '阳光小学',
          birthOrder: 1,
          createdAt: new Date().toISOString(),
        },
        {
          id: '2',
          userId: '1',
          name: '小红',
          avatar: '',
          gender: 'girl',
          birthday: '2019-07-20',
          grade: '一年级',
          school: '阳光小学',
          birthOrder: 2,
          createdAt: new Date().toISOString(),
        },
      ]
      children.value = mockChildren
      storage.set('children', mockChildren)
      setCurrentChild(mockChildren[0].id)
    }
  }

  function getAvatar(child: Child) {
    if (child.avatar) return child.avatar
    const seed = encodeURIComponent(child.name)
    const style = child.gender === 'boy' ? 'avataaars' : 'avataaars'
    return `https://api.dicebear.com/7.x/${style}/svg?seed=${seed}`
  }

  function getAge(birthday: string): number {
    const birthDate = new Date(birthday)
    const today = new Date()
    let age = today.getFullYear() - birthDate.getFullYear()
    const monthDiff = today.getMonth() - birthDate.getMonth()
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--
    }
    return age
  }

  function getBirthOrderLabel(order: number): string {
    const labels = ['老大', '老二', '老三', '老四', '老五']
    return labels[order - 1] || `第${order}个`
  }

  return {
    children,
    currentChildId,
    currentChild,
    sortedChildren,
    setCurrentChild,
    addChild,
    updateChild,
    deleteChild,
    initMockData,
    getAvatar,
    getAge,
    getBirthOrderLabel,
  }
})
