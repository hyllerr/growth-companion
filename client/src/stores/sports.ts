import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { SportsRecord, Achievement, SportsStatistics } from '@/types'
import { formatDate } from '@/utils/date'
import { useChildStore } from './child'

export const useSportsStore = defineStore('sports', () => {
  const childStore = useChildStore()
  const records = ref<SportsRecord[]>([])
  const achievements = ref<Achievement[]>([])
  const loading = ref(false)
  const newlyUnlocked = ref<Achievement[]>([])

  const allAchievements: Omit<Achievement, 'unlocked' | 'unlockedAt'>[] = [
    {
      id: 'ach_1',
      name: '动起来',
      description: '完成第1次运动打卡',
      icon: 'fire-o',
      type: 'first',
      level: 1,
    },
    {
      id: 'ach_2',
      name: '三日坚持',
      description: '连续3天运动打卡',
      icon: 'medal-o',
      type: 'streak',
      level: 2,
    },
    {
      id: 'ach_3',
      name: '周周运动',
      description: '单周运动打卡满5天',
      icon: 'star-o',
      type: 'weekly',
      level: 3,
    },
    {
      id: 'ach_4',
      name: '运动达人',
      description: '累计运动打卡满30天',
      icon: 'trophy-o',
      type: 'total',
      level: 4,
    },
    {
      id: 'ach_5',
      name: '自律王者',
      description: '连续30天运动打卡',
      icon: 'crown-o',
      type: 'master',
      level: 5,
    },
  ]

  const currentRecords = computed(() => {
    return records.value.filter((r) => r.childId === childStore.currentChildId)
  })

  const myAchievements = computed(() => achievements.value.filter(a => a.unlocked))

  const statistics = computed<SportsStatistics>(() => {
    const today = formatDate(new Date())
    const uniqueDays = new Set(currentRecords.value.map(r => r.recordDate))
    const totalDays = uniqueDays.size
    const totalDuration = currentRecords.value.reduce((sum, r) => sum + r.duration, 0)
    const totalCount = currentRecords.value.length
    const todayRecords = currentRecords.value.filter(r => r.recordDate === today)
    const todayChecked = todayRecords.length > 0
    const todayDuration = todayRecords.reduce((sum, r) => sum + r.duration, 0)

    const streakDays = calculateStreakDays(currentRecords.value)

    const weekStart = new Date()
    weekStart.setDate(weekStart.getDate() - weekStart.getDay() + 1)
    const weekStats: { date: string; duration: number }[] = []
    let weeklyDays = 0
    for (let i = 0; i < 7; i++) {
      const d = new Date(weekStart)
      d.setDate(d.getDate() + i)
      const dateStr = formatDate(d)
      const dayRecords = currentRecords.value.filter(r => r.recordDate === dateStr)
      const duration = dayRecords.reduce((sum, r) => sum + r.duration, 0)
      if (dayRecords.length > 0) weeklyDays++
      weekStats.push({ date: dateStr, duration })
    }

    return {
      totalDuration,
      totalCount,
      totalDays,
      streakDays,
      weeklyDays,
      todayChecked,
      todayDuration,
      weekStats,
    }
  })

  function calculateStreakDays(recordsList: SportsRecord[]): number {
    if (recordsList.length === 0) return 0

    const uniqueDays = Array.from(new Set(recordsList.map(r => r.recordDate))).sort().reverse()
    if (uniqueDays.length === 0) return 0

    let streak = 0
    const today = formatDate(new Date())
    let currentDate = new Date(today)

    for (let i = 0; i < uniqueDays.length; i++) {
      const dateStr = formatDate(currentDate)
      if (uniqueDays.includes(dateStr)) {
        streak++
        currentDate.setDate(currentDate.getDate() - 1)
      } else {
        break
      }
    }

    return streak
  }

  function generateMockRecords(childId: string): SportsRecord[] {
    const today = new Date()
    const mockRecords: SportsRecord[] = []

    for (let i = 0; i < 25; i++) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)
      if (Math.random() > 0.3 || i < 5) {
        const types = ['跑步', '跳绳', '游泳', '骑行', '篮球', '其他']
        const type = types[Math.floor(Math.random() * types.length)]
        const duration = Math.floor(Math.random() * 60) + 20
        const count = Math.floor(Math.random() * 100) + 10
        mockRecords.push({
          id: `${childId}_rec_${i}_${Date.now()}`,
          childId,
          type,
          duration,
          calories: Math.floor(duration * 8),
          date: formatDate(date),
          recordDate: formatDate(date),
          count,
          note: i < 3 ? '今天状态不错！' : '',
        })
      }
    }

    return mockRecords
  }

  function initMockData() {
    if (records.value.length === 0) {
      const child1Records = generateMockRecords('child_1')
      const child2Records = generateMockRecords('child_2')
      records.value = [...child1Records, ...child2Records]

      achievements.value = allAchievements.map(a => ({
        ...a,
        unlocked: false,
        unlockedAt: '',
      }))

      checkAchievements()
    }
  }

  function addRecord(record: SportsRecord) {
    records.value.unshift({ ...record, childId: childStore.currentChildId! })
    checkAchievements()
  }

  function updateRecord(id: string, data: Partial<SportsRecord>) {
    const index = records.value.findIndex((r) => r.id === id)
    if (index > -1) {
      records.value[index] = { ...records.value[index], ...data }
      checkAchievements()
    }
  }

  function deleteRecord(id: string) {
    records.value = records.value.filter((r) => r.id !== id)
    checkAchievements()
  }

  function setRecords(list: SportsRecord[]) {
    records.value = list
    checkAchievements()
  }

  function setLoading(val: boolean) {
    loading.value = val
  }

  function checkin(data: { type: string; duration: number; count?: number; note?: string }): Achievement[] {
    const today = formatDate(new Date())
    const newRecord: SportsRecord = {
      id: Date.now().toString(),
      childId: childStore.currentChildId!,
      type: data.type,
      duration: data.duration,
      calories: Math.floor(data.duration * 8),
      date: today,
      recordDate: today,
      count: data.count || 0,
      note: data.note || '',
    }
    records.value.unshift(newRecord)

    const beforeUnlock = new Set(achievements.value.filter(a => a.unlocked).map(a => a.id))
    checkAchievements()
    const afterUnlock = new Set(achievements.value.filter(a => a.unlocked).map(a => a.id))

    const newUnlocked: Achievement[] = []
    afterUnlock.forEach(id => {
      if (!beforeUnlock.has(id)) {
        const ach = achievements.value.find(a => a.id === id)
        if (ach) newUnlocked.push(ach)
      }
    })

    newlyUnlocked.value = newUnlocked
    return newUnlocked
  }

  function fetchStatistics(): SportsStatistics {
    return statistics.value
  }

  function fetchAchievements(): Achievement[] {
    return achievements.value
  }

  function checkAchievements() {
    const stats = statistics.value
    const today = formatDate(new Date())

    achievements.value = allAchievements.map(ach => {
      let unlocked = false
      let unlockedAt = ''

      switch (ach.type) {
        case 'first':
          unlocked = stats.totalDays >= 1
          break
        case 'streak':
          unlocked = stats.streakDays >= 3
          break
        case 'weekly':
          unlocked = stats.weeklyDays >= 5
          break
        case 'total':
          unlocked = stats.totalDays >= 30
          break
        case 'master':
          unlocked = stats.streakDays >= 30
          break
      }

      const existing = achievements.value.find(a => a.id === ach.id)
      if (existing && existing.unlocked) {
        unlocked = true
        unlockedAt = existing.unlockedAt
      } else if (unlocked) {
        unlockedAt = today
      }

      return {
        ...ach,
        unlocked,
        unlockedAt,
      }
    })
  }

  function clearNewlyUnlocked() {
    newlyUnlocked.value = []
  }

  return {
    records,
    currentRecords,
    achievements,
    myAchievements,
    statistics,
    loading,
    newlyUnlocked,
    addRecord,
    updateRecord,
    deleteRecord,
    setRecords,
    setLoading,
    initMockData,
    checkin,
    fetchStatistics,
    fetchAchievements,
    checkAchievements,
    clearNewlyUnlocked,
  }
})
