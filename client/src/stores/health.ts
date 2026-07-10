import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { HealthRecord, HealthStatistics, FitnessItem } from '@/types'
import { useChildStore } from './child'

export const FITNESS_CONFIG: Record<FitnessItem, { label: string; unit: string; icon: string }> = {
  '50m': { label: '50米跑', unit: '秒', icon: 'guide-o' },
  rope_skipping: { label: '跳绳', unit: '个', icon: 'play-circle-o' },
  sit_up: { label: '仰卧起坐', unit: '个', icon: 'todo-list-o' },
  sit_reach: { label: '坐位体前屈', unit: 'cm', icon: 'wap-nav-o' },
  lung_capacity: { label: '肺活量', unit: 'ml', icon: 'cluster-o' },
  standing_jump: { label: '立定跳远', unit: 'cm', icon: 'wap-home-o' },
  '800m_1000m': { label: '800/1000米跑', unit: '秒', icon: 'location-o' },
  pull_up: { label: '引体向上', unit: '个', icon: ' ascending-o' },
  bmi: { label: 'BMI指数', unit: '', icon: 'chart-o' },
}

function calcBMI(height: number, weight: number): number {
  if (!height || !weight) return 0
  const h = height / 100
  return Math.round((weight / (h * h)) * 10) / 10
}

function calcLevel(item: FitnessItem, value: number): 'excellent' | 'good' | 'pass' | 'fail' {
  const rules: Record<FitnessItem, number[]> = {
    '50m': [8.5, 9.5, 11.5],
    rope_skipping: [160, 140, 100],
    sit_up: [50, 40, 25],
    sit_reach: [18, 13, 5],
    lung_capacity: [3000, 2500, 1500],
    standing_jump: [220, 190, 160],
    '800m_1000m': [220, 240, 280],
    pull_up: [15, 10, 5],
    bmi: [18.5, 24, 28],
  }

  const rule = rules[item]
  if (!rule) return 'pass'

  if (['50m', '800m_1000m'].includes(item)) {
    if (value <= rule[0]) return 'excellent'
    if (value <= rule[1]) return 'good'
    if (value <= rule[2]) return 'pass'
    return 'fail'
  } else if (item === 'bmi') {
    if (value >= 14 && value <= rule[0]) return 'excellent'
    if (value <= rule[1]) return 'good'
    if (value <= rule[2]) return 'pass'
    return 'fail'
  } else {
    if (value >= rule[0]) return 'excellent'
    if (value >= rule[1]) return 'good'
    if (value >= rule[2]) return 'pass'
    return 'fail'
  }
}

function generateMockRecords(childId: string, isOlder: boolean): HealthRecord[] {
  const baseHeight = isOlder ? 135 : 120
  const baseWeight = isOlder ? 32 : 22
  const gradePrefix = isOlder ? '四年级' : '一年级'

  return [
    {
      id: `${childId}_h1`,
      childId,
      userId: 'u1',
      type: 'checkup',
      recordDate: '2024-09-01',
      grade: `${gradePrefix}上学期`,
      height: baseHeight,
      weight: baseWeight,
      bmi: calcBMI(baseHeight, baseWeight),
      visionLeft: '5.0',
      visionRight: '4.9',
      dental: '龋齿1颗',
      doctorNotes: '身高体重发育良好，注意视力保护，建议减少电子产品使用时间。',
      createdAt: '2024-09-01',
      updatedAt: '2024-09-01',
    },
    {
      id: `${childId}_h2`,
      childId,
      userId: 'u1',
      type: 'checkup',
      recordDate: '2025-03-01',
      grade: `${gradePrefix}下学期`,
      height: baseHeight + 3,
      weight: baseWeight + 1.5,
      bmi: calcBMI(baseHeight + 3, baseWeight + 1.5),
      visionLeft: '4.9',
      visionRight: '4.8',
      dental: '正常',
      doctorNotes: '身高增长3cm，体重增长1.5kg，发育良好。视力略有下降，注意用眼卫生。',
      createdAt: '2025-03-01',
      updatedAt: '2025-03-01',
    },
    {
      id: `${childId}_h3`,
      childId,
      userId: 'u1',
      type: 'fitness',
      recordDate: '2025-06-15',
      grade: `${gradePrefix}下学期`,
      height: baseHeight + 4,
      weight: baseWeight + 2,
      bmi: calcBMI(baseHeight + 4, baseWeight + 2),
      fitnessItems: [
        { item: '50m', value: isOlder ? 9.2 : 10.5, unit: '秒', score: isOlder ? 85 : 75, level: isOlder ? 'good' : 'pass' },
        { item: 'rope_skipping', value: isOlder ? 152 : 120, unit: '个', score: isOlder ? 92 : 80, level: isOlder ? 'excellent' : 'good' },
        { item: 'sit_up', value: isOlder ? 42 : 30, unit: '个', score: isOlder ? 88 : 78, level: isOlder ? 'good' : 'pass' },
        { item: 'sit_reach', value: isOlder ? 15 : 12, unit: 'cm', score: isOlder ? 80 : 70, level: 'good' },
        { item: 'lung_capacity', value: isOlder ? 2200 : 1800, unit: 'ml', score: isOlder ? 85 : 75, level: 'good' },
      ],
      createdAt: '2025-06-15',
      updatedAt: '2025-06-15',
    },
    {
      id: `${childId}_h4`,
      childId,
      userId: 'u1',
      type: 'checkup',
      recordDate: '2025-09-01',
      grade: `${isOlder ? '五年级' : '二年级'}上学期`,
      height: baseHeight + 7,
      weight: baseWeight + 4,
      bmi: calcBMI(baseHeight + 7, baseWeight + 4),
      visionLeft: '4.8',
      visionRight: '4.7',
      dental: '正常',
      doctorNotes: '身高增长显著，已进入快速生长期。视力下降，建议复查并佩戴眼镜。',
      createdAt: '2025-09-01',
      updatedAt: '2025-09-01',
    },
    {
      id: `${childId}_h5`,
      childId,
      userId: 'u1',
      type: 'fitness',
      recordDate: '2025-12-20',
      grade: `${isOlder ? '五年级' : '二年级'}上学期`,
      height: baseHeight + 8,
      weight: baseWeight + 4.5,
      bmi: calcBMI(baseHeight + 8, baseWeight + 4.5),
      fitnessItems: [
        { item: '50m', value: isOlder ? 8.8 : 10.0, unit: '秒', score: isOlder ? 92 : 80, level: isOlder ? 'excellent' : 'good' },
        { item: 'rope_skipping', value: isOlder ? 168 : 135, unit: '个', score: isOlder ? 96 : 85, level: 'excellent' },
        { item: 'sit_up', value: isOlder ? 48 : 35, unit: '个', score: isOlder ? 95 : 82, level: isOlder ? 'excellent' : 'good' },
        { item: 'sit_reach', value: isOlder ? 17 : 14, unit: 'cm', score: isOlder ? 88 : 78, level: 'good' },
        { item: 'lung_capacity', value: isOlder ? 2600 : 2100, unit: 'ml', score: isOlder ? 90 : 80, level: 'excellent' },
        { item: 'standing_jump', value: isOlder ? 155 : 130, unit: 'cm', score: isOlder ? 82 : 72, level: 'good' },
      ],
      createdAt: '2025-12-20',
      updatedAt: '2025-12-20',
    },
    {
      id: `${childId}_h6`,
      childId,
      userId: 'u1',
      type: 'checkup',
      recordDate: '2026-03-15',
      grade: `${isOlder ? '五年级' : '二年级'}下学期`,
      height: baseHeight + 10,
      weight: baseWeight + 6,
      bmi: calcBMI(baseHeight + 10, baseWeight + 6),
      visionLeft: '4.7',
      visionRight: '4.6',
      dental: '正常',
      doctorNotes: '身高持续增长，发育健康。视力需持续关注，已佩戴眼镜矫正中。',
      createdAt: '2026-03-15',
      updatedAt: '2026-03-15',
    },
  ]
}

export const useHealthStore = defineStore('health', () => {
  const childStore = useChildStore()
  const records = ref<HealthRecord[]>([])
  const loading = ref(false)

  const currentRecords = computed(() => {
    return records.value.filter((r) => r.childId === childStore.currentChildId)
  })

  const checkupRecords = computed(() =>
    currentRecords.value.filter((r) => r.type === 'checkup').sort((a, b) => b.recordDate.localeCompare(a.recordDate)),
  )
  const fitnessRecords = computed(() =>
    currentRecords.value.filter((r) => r.type === 'fitness').sort((a, b) => b.recordDate.localeCompare(a.recordDate)),
  )
  const latestRecord = computed(() => (currentRecords.value.length > 0 ? currentRecords.value[0] : null))

  const statistics = computed<HealthStatistics>(() => {
    const sorted = [...currentRecords.value].sort((a, b) => a.recordDate.localeCompare(b.recordDate))
    const heightTrend = sorted
      .filter((r) => r.height)
      .map((r) => ({ date: r.recordDate, value: r.height! }))
    const weightTrend = sorted
      .filter((r) => r.weight)
      .map((r) => ({ date: r.recordDate, value: r.weight! }))
    const bmiTrend = sorted
      .filter((r) => r.bmi)
      .map((r) => ({ date: r.recordDate, value: r.bmi! }))

    const fitnessMap = new Map<FitnessItem, { date: string; value: number }[]>()
    sorted.forEach((r) => {
      r.fitnessItems?.forEach((fi) => {
        if (!fitnessMap.has(fi.item)) fitnessMap.set(fi.item, [])
        fitnessMap.get(fi.item)!.push({ date: r.recordDate, value: fi.value })
      })
    })
    const fitnessTrend = Array.from(fitnessMap.entries()).map(([item, data]) => ({ item, data }))

    return {
      latest: latestRecord.value,
      recordsCount: currentRecords.value.length,
      heightTrend,
      weightTrend,
      bmiTrend,
      fitnessTrend,
    }
  })

  function addRecord(record: HealthRecord) {
    records.value.unshift({ ...record, childId: childStore.currentChildId! })
    records.value.sort((a, b) => b.recordDate.localeCompare(a.recordDate))
  }

  function deleteRecord(id: string) {
    records.value = records.value.filter((r) => r.id !== id)
  }

  function getRecordById(id: string) {
    return currentRecords.value.find((r) => r.id === id)
  }

  function initMockData() {
    if (records.value.length === 0) {
      const child1Records = generateMockRecords('child_1', true)
      const child2Records = generateMockRecords('child_2', false)
      records.value = [...child1Records, ...child2Records]
    }
  }

  return {
    records,
    currentRecords,
    loading,
    checkupRecords,
    fitnessRecords,
    latestRecord,
    statistics,
    addRecord,
    deleteRecord,
    getRecordById,
    initMockData,
    calcBMI,
    calcLevel,
  }
})
