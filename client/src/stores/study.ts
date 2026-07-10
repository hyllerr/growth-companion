import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { StudyRecord, StudyStatistics, KnowledgePoint } from '@/types'
import { useChildStore } from './child'

function generateMockRecords(childId: string): StudyRecord[] {
  return [
    {
      id: `${childId}_1`,
      childId,
      imageUrl: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=400&h=300&fit=crop',
      subject: '数学',
      questionText: '已知函数 f(x) = x² - 2x + 1，求 f(x) 在区间 [0, 3] 上的最大值和最小值。',
      knowledgePoints: ['二次函数', '函数最值', '区间分析'],
      aiAnalysis: '这道题考察二次函数在闭区间上的最值问题。解题关键是：1）找到函数的顶点坐标；2）判断顶点是否在给定区间内；3）比较顶点值和端点值。本题中顶点 x=1 在区间 [0,3] 内，f(1)=0 为最小值，端点 f(3)=4 为最大值。',
      mastered: false,
      createdAt: '2024-01-15 14:30:00',
    },
    {
      id: `${childId}_2`,
      childId,
      imageUrl: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?w=400&h=300&fit=crop',
      subject: '物理',
      questionText: '一个物体从高度 h 处自由下落，落地时的速度是多少？（重力加速度为 g）',
      knowledgePoints: ['自由落体', '运动学公式', '机械能守恒'],
      aiAnalysis: '这道题可以用两种方法解答：1）运动学公式：v² = 2gh，所以 v = √(2gh)；2）机械能守恒：mgh = ½mv²，同样得到 v = √(2gh)。需要注意自由落体的初速度为0。',
      mastered: true,
      createdAt: '2024-01-14 10:20:00',
    },
    {
      id: `${childId}_3`,
      childId,
      imageUrl: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=400&h=300&fit=crop',
      subject: '英语',
      questionText: 'Choose the correct answer: The book ___ on the table belongs to me.',
      knowledgePoints: ['定语从句', '现在分词', '句子结构'],
      aiAnalysis: '正确答案是 "lying"。这里用现在分词 lying 作后置定语修饰 book，表示主动进行的状态。相当于 which is lying on the table。注意区分 lie（躺，位于）和 lay（放置，下蛋）的用法。',
      mastered: false,
      createdAt: '2024-01-13 16:45:00',
    },
    {
      id: `${childId}_4`,
      childId,
      imageUrl: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=400&h=300&fit=crop',
      subject: '化学',
      questionText: '配平化学方程式：Fe + O₂ → Fe₂O₃',
      knowledgePoints: ['化学方程式配平', '氧化还原反应', '质量守恒'],
      aiAnalysis: '配平步骤：1）先配Fe：右边2个Fe，左边配4Fe；2）再配O：右边3个O₂共6个O，左边配3O₂；3）最终：4Fe + 3O₂ = 2Fe₂O₃。验证：Fe 4个，O 6个，两边相等。',
      mastered: false,
      createdAt: '2024-01-12 09:15:00',
    },
    {
      id: `${childId}_5`,
      childId,
      imageUrl: 'https://images.unsplash.com/photo-1596495578065-6e0763fa1178?w=400&h=300&fit=crop',
      subject: '数学',
      questionText: '求等差数列 2, 5, 8, 11, ... 的第10项和前10项和。',
      knowledgePoints: ['等差数列', '通项公式', '求和公式'],
      aiAnalysis: '等差数列首项 a₁=2，公差 d=3。第n项公式：aₙ = a₁ + (n-1)d = 2 + 3(n-1) = 3n-1。第10项：a₁₀ = 3×10-1 = 29。前n项和公式：Sₙ = n(a₁+aₙ)/2 = 10×(2+29)/2 = 155。',
      mastered: true,
      createdAt: '2024-01-11 20:30:00',
    },
    {
      id: `${childId}_6`,
      childId,
      imageUrl: 'https://images.unsplash.com/photo-1589859762195-47c39a234e75?w=400&h=300&fit=crop',
      subject: '物理',
      questionText: '一质量为2kg的物体，在水平面上受到10N的水平推力，摩擦力为4N，求加速度。',
      knowledgePoints: ['牛顿第二定律', '受力分析', '摩擦力'],
      aiAnalysis: '根据牛顿第二定律 F合 = ma。水平方向合力 F合 = 10N - 4N = 6N。所以加速度 a = F合/m = 6/2 = 3m/s²。方向与推力方向相同。',
      mastered: false,
      createdAt: '2024-01-10 15:00:00',
    },
  ]
}

const mockKnowledgePoints: KnowledgePoint[] = [
  { id: 'kp1', name: '二次函数', subject: '数学', masteryRate: 0.6, totalCount: 5 },
  { id: 'kp2', name: '函数最值', subject: '数学', masteryRate: 0.4, totalCount: 3 },
  { id: 'kp3', name: '等差数列', subject: '数学', masteryRate: 0.8, totalCount: 4 },
  { id: 'kp4', name: '自由落体', subject: '物理', masteryRate: 0.9, totalCount: 2 },
  { id: 'kp5', name: '牛顿第二定律', subject: '物理', masteryRate: 0.5, totalCount: 3 },
  { id: 'kp6', name: '定语从句', subject: '英语', masteryRate: 0.3, totalCount: 4 },
  { id: 'kp7', name: '化学方程式配平', subject: '化学', masteryRate: 0.7, totalCount: 2 },
  { id: 'kp8', name: '氧化还原反应', subject: '化学', masteryRate: 0.4, totalCount: 3 },
]

export const useStudyStore = defineStore('study', () => {
  const childStore = useChildStore()
  const records = ref<StudyRecord[]>([])
  const knowledgePoints = ref<KnowledgePoint[]>([])
  const statistics = ref<StudyStatistics>({
    totalCount: 0,
    masteredCount: 0,
    reviewCount: 0,
    weakPoints: [],
  })
  const loading = ref(false)
  const uploading = ref(false)

  const currentRecords = computed(() => {
    return records.value.filter((r) => r.childId === childStore.currentChildId)
  })

  const subjects = computed(() => {
    const set = new Set(currentRecords.value.map((r) => r.subject))
    return ['全部', ...Array.from(set)]
  })

  function initMockData() {
    if (records.value.length === 0) {
      const child1Records = generateMockRecords('child_1')
      const child2Records = generateMockRecords('child_2')
      records.value = [...child1Records, ...child2Records]
    }
  }

  function fetchRecords() {
    loading.value = true
    setTimeout(() => {
      if (records.value.length === 0) {
        initMockData()
      }
      loading.value = false
    }, 300)
  }

  function fetchStatistics() {
    loading.value = true
    setTimeout(() => {
      const total = currentRecords.value.length
      const mastered = currentRecords.value.filter((r) => r.mastered).length
      const review = total - mastered

      const pointCount: Record<string, number> = {}
      currentRecords.value.forEach((r) => {
        if (r.knowledgePoints) {
          r.knowledgePoints.forEach((kp) => {
            pointCount[kp] = (pointCount[kp] || 0) + 1
          })
        }
      })

      const weakPoints = Object.entries(pointCount)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5)

      statistics.value = {
        totalCount: total,
        masteredCount: mastered,
        reviewCount: review,
        weakPoints,
      }
      loading.value = false
    }, 200)
  }

  function fetchKnowledgePoints() {
    loading.value = true
    setTimeout(() => {
      knowledgePoints.value = mockKnowledgePoints
      loading.value = false
    }, 200)
  }

  function getRecordById(id: string) {
    return currentRecords.value.find((r) => r.id === id)
  }

  function uploadWrongQuestion(imageUrl: string, subject: string): Promise<StudyRecord> {
    uploading.value = true
    return new Promise((resolve) => {
      setTimeout(() => {
        const newRecord: StudyRecord = {
          id: Date.now().toString(),
          childId: childStore.currentChildId!,
          imageUrl,
          subject,
          questionText: '如图所示，已知△ABC中，AB=AC，D是BC的中点，求证：AD⊥BC。',
          knowledgePoints: ['等腰三角形', '全等三角形', '几何证明'],
          aiAnalysis:
            '这道题考察等腰三角形的性质。证明思路：1）由AB=AC可知△ABC是等腰三角形；2）D是BC中点，所以BD=DC；3）AD是公共边；4）根据SSS，△ABD≌△ACD；5）所以∠ADB=∠ADC=90°，即AD⊥BC。也可以直接用等腰三角形"三线合一"的性质。',
          mastered: false,
          createdAt: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-'),
        }
        records.value.unshift(newRecord)
        uploading.value = false
        resolve(newRecord)
      }, 2000)
    })
  }

  function markMastered(id: string, mastered: boolean = true) {
    const index = records.value.findIndex((r) => r.id === id)
    if (index > -1) {
      records.value[index].mastered = mastered
    }
  }

  function addRecord(record: StudyRecord) {
    records.value.unshift({ ...record, childId: childStore.currentChildId! })
  }

  function updateRecord(id: string, data: Partial<StudyRecord>) {
    const index = records.value.findIndex((r) => r.id === id)
    if (index > -1) {
      records.value[index] = { ...records.value[index], ...data }
    }
  }

  function deleteRecord(id: string) {
    records.value = records.value.filter((r) => r.id !== id)
  }

  function setRecords(list: StudyRecord[]) {
    records.value = list
  }

  function setLoading(val: boolean) {
    loading.value = val
  }

  return {
    records,
    currentRecords,
    knowledgePoints,
    statistics,
    loading,
    uploading,
    subjects,
    initMockData,
    fetchRecords,
    fetchStatistics,
    fetchKnowledgePoints,
    getRecordById,
    uploadWrongQuestion,
    markMastered,
    addRecord,
    updateRecord,
    deleteRecord,
    setRecords,
    setLoading,
  }
})
