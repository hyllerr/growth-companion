import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { MoodRecord, MoodStatistics, MoodTrendItem, MoodType } from '@/types'
import { formatDate, isToday } from '@/utils/date'
import { useChildStore } from './child'

export const MOOD_CONFIG = {
  happy: { emoji: '😊', label: '开心', color: '#5A8F6E', score: 5 },
  calm: { emoji: '😌', label: '平静', color: '#6B8EAF', score: 4 },
  tired: { emoji: '😔', label: '疲惫', color: '#B89B72', score: 3 },
  sad: { emoji: '😢', label: '难过', color: '#8695A8', score: 2 },
  angry: { emoji: '😤', label: '生气', color: '#D4895E', score: 1 },
} as const

const KEYWORDS_MAP: Record<MoodType, string[]> = {
  happy: ['开心', '快乐', '喜悦', '满足', '幸福', '兴奋', '愉快', '舒畅'],
  calm: ['平静', '安宁', '放松', '舒适', '悠闲', '自在', '安心', '宁静'],
  tired: ['疲惫', '困倦', '乏力', '劳累', '没精神', '想睡觉', '好累', '乏累'],
  sad: ['难过', '伤心', '失落', '沮丧', '孤独', '委屈', '想哭', '郁闷'],
  angry: ['生气', '愤怒', '烦躁', '恼火', '不爽', '气炸', '气愤', '暴怒'],
}

const CONTENT_TEMPLATES: Record<MoodType, string[]> = {
  happy: [
    '今天阳光明媚，心情特别好！',
    '完成了一件很有成就感的事情~',
    '和朋友度过了愉快的一天',
    '收到了意外的惊喜，开心！',
    '一切都很顺利，感恩每一天',
  ],
  calm: [
    '今天过得很平静，很舒服',
    '享受独处的时光，内心安宁',
    '喝了一杯好茶，放松身心',
    '看了本好书，心灵得到滋养',
    '慢下来，感受生活的美好',
  ],
  tired: [
    '工作/学习了一天，好累啊',
    '最近睡眠不太好，有点乏',
    '事情太多了，感觉精力不够',
    '身体有点沉重，需要休息',
    '忙忙碌碌一天，只想躺着',
  ],
  sad: [
    '今天遇到了不开心的事...',
    '有点想家，想念亲人',
    '感觉有点孤独，没人理解',
    '努力了却没有结果，有点失落',
    '下雨天，心情也跟着低落',
  ],
  angry: [
    '今天遇到了很气人的事！',
    '被人误解了，心里不爽',
    '计划被打乱了，有点烦躁',
    '等待太久了，耐心耗尽',
    '有些人真的很让人恼火',
  ],
}

function generateMockRecords(childId: string): MoodRecord[] {
  const records: MoodRecord[] = []
  const today = new Date()

  for (let i = 29; i >= 0; i--) {
    const date = new Date(today)
    date.setDate(today.getDate() - i)
    const dateStr = formatDate(date)

    const rand = Math.random()
    let mood: MoodType
    if (rand < 0.3) mood = 'happy'
    else if (rand < 0.55) mood = 'calm'
    else if (rand < 0.75) mood = 'tired'
    else if (rand < 0.9) mood = 'sad'
    else mood = 'angry'

    const config = MOOD_CONFIG[mood]
    const keywords = KEYWORDS_MAP[mood]
    const contents = CONTENT_TEMPLATES[mood]

    const selectedKeywords: string[] = []
    const keywordCount = Math.floor(Math.random() * 3) + 1
    const shuffled = [...keywords].sort(() => Math.random() - 0.5)
    for (let j = 0; j < keywordCount; j++) {
      selectedKeywords.push(shuffled[j])
    }

    records.push({
      id: `${childId}_mood_${dateStr}`,
      childId,
      mood,
      moodScore: config.score,
      content: contents[Math.floor(Math.random() * contents.length)],
      keywords: selectedKeywords,
      recordDate: dateStr,
    })
  }

  return records
}

export const useMoodStore = defineStore('mood', () => {
  const childStore = useChildStore()
  const records = ref<MoodRecord[]>([])
  const loading = ref(false)
  const todayMood = ref<MoodRecord | null>(null)
  const statistics = ref<MoodStatistics | null>(null)
  const trend = ref<MoodTrendItem[]>([])

  const currentRecords = computed(() => {
    return records.value.filter((r) => r.childId === childStore.currentChildId)
  })

  function initMockData() {
    if (records.value.length === 0) {
      const child1Records = generateMockRecords('child_1')
      const child2Records = generateMockRecords('child_2')
      records.value = [...child1Records, ...child2Records]
    }
    const todayRecord = currentRecords.value.find((r) => isToday(r.recordDate))
    if (todayRecord) {
      todayMood.value = todayRecord
    }
  }

  function checkin(mood: MoodType, content?: string) {
    const config = MOOD_CONFIG[mood]
    const dateStr = formatDate(new Date())
    const keywords = KEYWORDS_MAP[mood].slice(0, 3)

    const existingIndex = records.value.findIndex((r) => isToday(r.recordDate) && r.childId === childStore.currentChildId)
    const newRecord: MoodRecord = {
      id: `${childStore.currentChildId!}_mood_${dateStr}`,
      childId: childStore.currentChildId!,
      mood,
      moodScore: config.score,
      content: content || CONTENT_TEMPLATES[mood][0],
      keywords,
      recordDate: dateStr,
    }

    if (existingIndex > -1) {
      records.value[existingIndex] = newRecord
    } else {
      records.value.unshift(newRecord)
    }

    todayMood.value = newRecord
    return newRecord
  }

  function fetchTodayMood() {
    initMockData()
    const record = currentRecords.value.find((r) => isToday(r.recordDate))
    todayMood.value = record || null
    return todayMood.value
  }

  function fetchStatistics() {
    initMockData()
    const moodDistribution: Record<MoodType, number> = {
      happy: 0,
      calm: 0,
      tired: 0,
      sad: 0,
      angry: 0,
    }

    let totalScore = 0
    let bestScore = 0
    let bestDay = ''

    currentRecords.value.forEach((record) => {
      moodDistribution[record.mood]++
      totalScore += record.moodScore
      if (record.moodScore > bestScore) {
        bestScore = record.moodScore
        bestDay = record.recordDate
      }
    })

    const avgScore = currentRecords.value.length > 0 ? +(totalScore / currentRecords.value.length).toFixed(1) : 0

    statistics.value = {
      moodDistribution,
      avgScore,
      bestDay,
      recordsCount: currentRecords.value.length,
    }

    return statistics.value
  }

  function fetchTrend(days = 14) {
    initMockData()
    const today = new Date()
    const trendItems: MoodTrendItem[] = []

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(today.getDate() - i)
      const dateStr = formatDate(date)
      const record = currentRecords.value.find((r) => r.recordDate === dateStr)

      if (record) {
        trendItems.push({
          date: dateStr,
          score: record.moodScore,
          mood: record.mood,
        })
      }
    }

    trend.value = trendItems
    return trend.value
  }

  function getAllKeywords() {
    initMockData()
    const keywordCount: Record<string, number> = {}
    currentRecords.value.forEach((record) => {
      record.keywords.forEach((kw) => {
        keywordCount[kw] = (keywordCount[kw] || 0) + 1
      })
    })
    return Object.entries(keywordCount)
      .sort((a, b) => b[1] - a[1])
      .map(([word, count]) => ({ word, count }))
  }

  const hasCheckedInToday = computed(() => {
    return todayMood.value !== null
  })

  return {
    records,
    currentRecords,
    loading,
    todayMood,
    statistics,
    trend,
    hasCheckedInToday,
    initMockData,
    checkin,
    fetchTodayMood,
    fetchStatistics,
    fetchTrend,
    getAllKeywords,
  }
})
