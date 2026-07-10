import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { ReportData, Achievement, Work, MoodType, CategoryStat } from '@/types'
import { getWeekStart, getWeekEnd } from '@/utils/date'
import { useChildStore } from './child'

function generateMockReport(childId: string, weekOffset: number = 0): ReportData {
  const baseDate = new Date()
  baseDate.setDate(baseDate.getDate() - weekOffset * 7)
  const weekStart = getWeekStart(baseDate)
  const weekEnd = getWeekEnd(baseDate)

  const growthIndex = [72, 75, 78, 74, 80, 82, 79].map(v => v + weekOffset * 2 + Math.floor(Math.random() * 5))

  const dailyStats = [
    { date: '周一', study: 60, sports: 30, interest: 20, mood: 4, growthIndex: growthIndex[0] },
    { date: '周二', study: 80, sports: 45, interest: 30, mood: 5, growthIndex: growthIndex[1] },
    { date: '周三', study: 90, sports: 20, interest: 25, mood: 4, growthIndex: growthIndex[2] },
    { date: '周四', study: 50, sports: 60, interest: 40, mood: 3, growthIndex: growthIndex[3] },
    { date: '周五', study: 70, sports: 40, interest: 35, mood: 4, growthIndex: growthIndex[4] },
    { date: '周六', study: 40, sports: 30, interest: 20, mood: 5, growthIndex: growthIndex[5] },
    { date: '周日', study: 30, sports: 15, interest: 10, mood: 4, growthIndex: growthIndex[6] },
  ]

  const newBadges: Achievement[] = weekOffset === 0 ? [
    {
      id: `${childId}_ach_new_1`,
      name: '学习新星',
      description: '本周错题数突破新高',
      icon: 'bookmark-o',
      type: 'weekly',
      level: 2,
      unlocked: true,
      unlockedAt: weekEnd,
    },
  ] : []

  const featuredWork: Work | null = weekOffset === 0 ? {
    id: `${childId}_work-featured`,
    childId,
    imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=' + encodeURIComponent('水彩风景画，山川湖泊，柔和的色彩，温暖的阳光') + '&image_size=square_hd',
    title: '秋日山间',
    category: '绘画',
    aiComment: '这幅画的色彩搭配很有创意，能看出你对色彩的敏感度很高，继续保持这份对美的感知力！',
    tags: ['风景', '治愈', '水彩'],
    createdAt: weekStart,
  } : null

  const moodDistribution: Record<MoodType, number> = {
    happy: 3,
    calm: 2,
    tired: 1,
    sad: 0,
    angry: 1,
  }

  const categoryStats: CategoryStat[] = [
    { name: '绘画', count: 2, icon: 'brush' },
    { name: '手工', count: 1, icon: 'gem' },
    { name: '书法', count: 1, icon: 'edit' },
    { name: '音乐', count: 0, icon: 'music-o' },
    { name: '其他', count: 0, icon: 'star-o' },
  ]

  const highlights = [
    {
      id: `${childId}_hl1`,
      icon: 'book-o',
      title: '学习小达人',
      description: '本周掌握了3个新知识点',
      type: 'study' as const,
    },
    {
      id: `${childId}_hl2`,
      icon: 'fire-o',
      title: '运动坚持者',
      description: '连续运动打卡5天',
      type: 'sports' as const,
    },
    {
      id: `${childId}_hl3`,
      icon: 'star-o',
      title: '创作小能手',
      description: '发布了4件精彩作品',
      type: 'interest' as const,
    },
    {
      id: `${childId}_hl4`,
      icon: 'emoji-o',
      title: '心情阳光',
      description: '本周心情整体积极向上',
      type: 'mood' as const,
    },
  ]

  const suggestions = [
    '继续保持数学的学习节奏，建议多练习二次函数相关题目。',
    '运动方面可以尝试增加一些力量训练，让身体更加强壮。',
    '兴趣爱好发展得很好，继续保持创作热情！',
    '注意劳逸结合，保证充足的睡眠时间。',
  ]

  const weekTitles = [
    '稳步成长的一周',
    '收获满满的一周',
    '努力发光的一周',
    '持续进步的一周',
  ]

  const summaries = [
    '本周你在学习和运动上都有不错的表现，继续保持这份热情，你会越来越棒的！',
    '这一周你展现了很强的自律和坚持，每一点进步都值得被看见，为你骄傲！',
    '看着你一天天成长，每一天都在变得更好，继续加油，未来可期！',
    '你的努力和坚持都有目共睹，继续保持这份热爱，奔赴更远的山海！',
  ]

  const insights = [
    '本周心情整体积极向上，开心和平静的日子占大多数，继续保持乐观的心态！',
    '你在周三和周六心情最好，看来周末的休息很有效，继续保持良好的作息。',
    '情绪整体状态不错，建议多做一些让自己开心的事情，保持好心情。',
  ]

  const moodSuggestions = [
    '多和朋友聊聊天，分享快乐会加倍哦~',
    '心情不好的时候可以听听音乐，放松一下。',
    '适当的运动能让心情变得更好。',
  ]

  return {
    id: `${childId}_report_${weekStart}`,
    childId,
    weekStart,
    weekEnd,
    title: weekTitles[weekOffset % weekTitles.length],
    summary: summaries[weekOffset % summaries.length],
    study: {
      totalWrongQuestions: 12 + weekOffset,
      newWrongQuestions: 5 + weekOffset,
      masteredCount: 8 + weekOffset,
      masteryRate: 0.65 + weekOffset * 0.03,
      improvedPoints: ['等差数列', '自由落体', '定语从句'],
      weakPoints: [
        { name: '二次函数', count: 4 },
        { name: '牛顿第二定律', count: 3 },
        { name: '化学方程式配平', count: 2 },
      ],
      subjectStats: [
        { subject: '数学', count: 5 },
        { subject: '物理', count: 3 },
        { subject: '英语', count: 2 },
        { subject: '化学', count: 2 },
      ],
    },
    sports: {
      checkinDays: 5 + (weekOffset === 0 ? 0 : 1),
      totalDuration: 240 + weekOffset * 20,
      avgDuration: 40,
      newBadges,
      typeStats: [
        { type: '跑步', duration: 90 },
        { type: '跳绳', duration: 60 },
        { type: '游泳', duration: 45 },
        { type: '骑行', duration: 45 },
      ],
      streakDays: 5 + weekOffset,
    },
    interest: {
      newWorks: 4 + weekOffset,
      categoryStats,
      featuredWork,
    },
    mood: {
      avgScore: 4.2 + weekOffset * 0.1,
      moodDistribution,
      bestDay: '周六',
      insight: insights[weekOffset % insights.length],
      suggestions: moodSuggestions,
    },
    highlights,
    suggestions,
    growthIndex,
    dailyStats,
    createdAt: weekEnd,
  }
}

export const useReportStore = defineStore('report', () => {
  const childStore = useChildStore()
  const weeklyReport = ref<ReportData | null>(null)
  const reportList = ref<ReportData[]>([])
  const loading = ref(false)

  const currentReportList = computed(() => {
    return reportList.value.filter((r) => r.childId === childStore.currentChildId)
  })

  const currentWeeklyReport = computed(() => {
    if (weeklyReport.value && weeklyReport.value.childId === childStore.currentChildId) {
      return weeklyReport.value
    }
    return currentReportList.value[0] || null
  })

  function generateReport(): Promise<ReportData> {
    loading.value = true
    return new Promise((resolve) => {
      setTimeout(() => {
        const report = generateMockReport(childStore.currentChildId!, 0)
        weeklyReport.value = report
        loading.value = false
        resolve(report)
      }, 500)
    })
  }

  function fetchReportList(): Promise<ReportData[]> {
    loading.value = true
    return new Promise((resolve) => {
      setTimeout(() => {
        if (reportList.value.length === 0) {
          const reports: ReportData[] = []
          for (let i = 0; i < 4; i++) {
            reports.push(generateMockReport('child_1', i))
            reports.push(generateMockReport('child_2', i))
          }
          reportList.value = reports
        }
        if (!weeklyReport.value && currentReportList.value.length > 0) {
          weeklyReport.value = currentReportList.value[0]
        }
        loading.value = false
        resolve(currentReportList.value)
      }, 400)
    })
  }

  function fetchWeeklyReport(): Promise<ReportData | null> {
    loading.value = true
    return new Promise((resolve) => {
      setTimeout(() => {
        if (!weeklyReport.value || weeklyReport.value.childId !== childStore.currentChildId) {
          if (currentReportList.value.length > 0) {
            weeklyReport.value = currentReportList.value[0]
          } else {
            weeklyReport.value = generateMockReport(childStore.currentChildId!, 0)
          }
        }
        loading.value = false
        resolve(currentWeeklyReport.value)
      }, 300)
    })
  }

  function getReportById(id: string): ReportData | undefined {
    return currentReportList.value.find(r => r.id === id)
  }

  function setWeeklyReport(report: ReportData) {
    weeklyReport.value = report
  }

  function setLoading(val: boolean) {
    loading.value = val
  }

  return {
    weeklyReport,
    reportList,
    currentReportList,
    currentWeeklyReport,
    loading,
    generateReport,
    fetchReportList,
    fetchWeeklyReport,
    getReportById,
    setWeeklyReport,
    setLoading,
  }
})
