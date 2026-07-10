import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Trip, TripStatistics, TripType } from '@/types'
import { useChildStore } from './child'

export const TRIP_TYPE_CONFIG: Record<TripType, { label: string; icon: string; color: string }> = {
  family: { label: '家庭旅行', icon: 'home-o', color: '#D4895E' },
  school: { label: '学校活动', icon: 'friends-o', color: '#6B8EAF' },
  study: { label: '研学旅行', icon: 'certificate', color: '#5A8F6E' },
  other: { label: '其他出行', icon: 'location-o', color: '#B89B72' },
}

function generateMockTrips(childId: string): Trip[] {
  const baseTrips = [
    {
      title: '北京故宫之旅',
      location: '北京',
      startDate: '2025-10-01',
      endDate: '2025-10-05',
      type: 'family' as TripType,
      photos: [
        { url: 'https://images.unsplash.com/photo-1508804185872-a7badfc280ad?w=600&h=400&fit=crop', caption: '故宫大门' },
        { url: 'https://images.unsplash.com/photo-1547981609-4b6b8d842f27?w=600&h=400&fit=crop', caption: '太和殿' },
        { url: 'https://images.unsplash.com/photo-1584952831599-e5b8f3c0d424?w=600&h=400&fit=crop', caption: '红墙黄瓦' },
      ],
      companions: ['爸爸', '妈妈'],
      highlights: ['第一次看到故宫', '在天安门广场看升旗', '吃了北京烤鸭'],
      feeling: '故宫太壮观了！看到了好多古代皇帝住的地方，最喜欢太和殿的金碧辉煌。',
    },
    {
      title: '学校春游 · 植物园',
      location: '本市植物园',
      startDate: '2025-04-15',
      endDate: '2025-04-15',
      type: 'school' as TripType,
      photos: [
        { url: 'https://images.unsplash.com/photo-1585320806297-879719ef1f18?w=600&h=400&fit=crop', caption: '植物园大门' },
        { url: 'https://images.unsplash.com/photo-1518882605630-8eb7cbf8a3d0?w=600&h=400&fit=crop', caption: '美丽的花朵' },
      ],
      companions: ['全班同学', '王老师'],
      highlights: ['认识了很多植物', '和小伙伴一起野餐', '老师讲了植物的知识'],
      feeling: '和同学们一起玩很开心，还学到了好多关于植物的知识！',
    },
    {
      title: '上海研学之旅',
      location: '上海',
      startDate: '2024-11-20',
      endDate: '2024-11-23',
      type: 'study' as TripType,
      photos: [
        { url: 'https://images.unsplash.com/photo-1538428494232-9c0d8a5df9f2?w=600&h=400&fit=crop', caption: '外滩夜景' },
        { url: 'https://images.unsplash.com/photo-1474181487882-5abf3c0a8c3f?w=600&h=400&fit=crop', caption: '科技馆' },
        { url: 'https://images.unsplash.com/photo-1548919973-5cef531da6d5?w=600&h=400&fit=crop', caption: '东方明珠' },
      ],
      companions: ['研学小组', '张老师'],
      highlights: ['参观了科技馆', '看了外滩的夜景', '去了迪士尼', '学会了独立生活'],
      feeling: '这是我第一次离开爸爸妈妈单独出门！虽然有点紧张，但收获满满。',
    },
    {
      title: '海边度假',
      location: '三亚',
      startDate: '2024-07-15',
      endDate: '2024-07-20',
      type: 'family' as TripType,
      photos: [
        { url: 'https://images.unsplash.com/photo-1507525428034-b723cf961f3e?w=600&h=400&fit=crop', caption: '美丽海滩' },
        { url: 'https://images.unsplash.com/photo-1519046904882-ddddb8319f46?w=600&h=400&fit=crop', caption: '椰子树' },
        { url: 'https://images.unsplash.com/photo-1506905925346-21b9bc0fdcff?w=600&h=400&fit=crop', caption: '海边日落' },
      ],
      companions: ['爸爸', '妈妈', '妹妹'],
      highlights: ['第一次看到大海', '学会了游泳', '捡了很多贝壳', '吃了海鲜大餐'],
      feeling: '大海真的好蓝好大！我还学会了游泳，虽然刚开始有点怕水。',
    },
  ]

  return baseTrips.map((trip, index) => ({
    ...trip,
    id: `${childId}_trip_${index + 1}`,
    childId,
    createdAt: trip.startDate,
    updatedAt: trip.startDate,
    aiComment: generateAiComment(trip.title, trip.type),
  }))
}

function generateAiComment(_title: string, type: TripType): string {
  const comments: Record<TripType, string[]> = {
    family: [
      '这是一次温馨的家庭旅行，相信这次经历会成为孩子美好的回忆，增进家庭成员之间的感情。',
      '家庭旅行是孩子成长过程中最珍贵的时光，陪伴是最好的教育。',
    ],
    school: [
      '学校组织的活动让孩子在集体中成长，学会与同学合作，培养社交能力和团队意识。',
      '春游秋游是学校生活的重要组成部分，让孩子在快乐中学习，在实践中成长。',
    ],
    study: [
      '研学旅行让孩子走出课本，在实践中学习，开拓视野，培养独立思考的能力。',
      '知识不仅在书本里，更在路上。研学经历将成为孩子宝贵的财富。',
    ],
    other: [
      '每一次出行都是一次探索，让孩子用脚步丈量世界，用心感受生活。',
      '走出家门，拥抱世界，每一次旅程都是成长的印记。',
    ],
  }
  const typeComments = comments[type]
  return typeComments[Math.floor(Math.random() * typeComments.length)]
}

export const useTripStore = defineStore('trip', () => {
  const trips = ref<Trip[]>([])
  const loading = ref(false)

  const childStore = useChildStore()

  const currentTrips = computed(() => {
    if (!childStore.currentChildId) return []
    return trips.value
      .filter(t => t.childId === childStore.currentChildId)
      .sort((a, b) => b.startDate.localeCompare(a.startDate))
  })

  const statistics = computed<TripStatistics>(() => {
    const list = currentTrips.value
    return {
      totalCount: list.length,
      familyCount: list.filter(t => t.type === 'family').length,
      schoolCount: list.filter(t => t.type === 'school').length,
      studyCount: list.filter(t => t.type === 'study').length,
      recentLocations: list.slice(0, 5).map(t => t.location),
    }
  })

  function addTrip(trip: Omit<Trip, 'id' | 'createdAt' | 'updatedAt'>) {
    if (!childStore.currentChildId) return
    const newTrip: Trip = {
      ...trip,
      id: `trip_${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    trips.value.push(newTrip)
    return newTrip
  }

  function updateTrip(id: string, data: Partial<Trip>) {
    const index = trips.value.findIndex(t => t.id === id)
    if (index !== -1) {
      trips.value[index] = {
        ...trips.value[index],
        ...data,
        updatedAt: new Date().toISOString(),
      }
    }
  }

  function deleteTrip(id: string) {
    trips.value = trips.value.filter(t => t.id !== id)
  }

  function getTripById(id: string) {
    return trips.value.find(t => t.id === id)
  }

  function initMockData() {
    if (trips.value.length === 0) {
      trips.value = [
        ...generateMockTrips('1'),
        ...generateMockTrips('2'),
      ]
    }
  }

  return {
    trips,
    loading,
    currentTrips,
    statistics,
    addTrip,
    updateTrip,
    deleteTrip,
    getTripById,
    initMockData,
    TRIP_TYPE_CONFIG,
  }
})