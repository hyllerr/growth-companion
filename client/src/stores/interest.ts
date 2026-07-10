import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Work, CategoryStat } from '@/types'
import { useChildStore } from './child'

const CATEGORIES = ['绘画', '手工', '书法', '音乐', '其他']
const CATEGORY_ICONS: Record<string, string> = {
  '绘画': 'brush',
  '手工': 'gem',
  '书法': 'edit',
  '音乐': 'music-o',
  '其他': 'star-o',
}

const AI_COMMENTS_POOL: Record<string, string[]> = {
  '绘画': [
    '这幅画的色彩搭配很有创意，能看出你对色彩的敏感度很高，继续保持这份对美的感知力！',
    '笔触之间流淌着你的情感，每一笔都在诉说着独特的故事，绘画天赋正在慢慢绽放呢。',
    '构图非常有想法，画面的层次感很强，能感受到你在创作时的专注与用心。',
    '色彩运用大胆而和谐，你的画里有一种温暖的力量，让人看了心情都会变好。',
  ],
  '手工': [
    '手工制作的温度是机器无法替代的，每一个细节都藏着你的巧思和耐心，太棒了！',
    '能把想法变成实实在在的作品，这种动手能力真的很了不起，继续创造更多美好吧。',
    '作品里充满了生活的小确幸，你的手好像有魔法，能把平凡的材料变得闪闪发光。',
    '从选材到制作都能看出你的用心，这件作品不仅仅是手工，更是你对生活的热爱。',
  ],
  '书法': [
    '字里行间透着一股灵气，每一笔都很有力量，继续练习下去一定会有更大的进步！',
    '书法讲究的是心境，从你的字里能感受到内心的平静，这是非常难得的状态。',
    '结构匀称，笔法流畅，看得出来你在背后付出了很多努力，坚持就是胜利！',
    '墨色浓淡相宜，字体舒展大方，你的字有一种独特的韵味，很有自己的风格。',
  ],
  '音乐': [
    '音乐是心灵的语言，你用音符编织出了美好的画面，这份对音乐的热爱弥足珍贵。',
    '旋律里藏着你的情感，每一个音符都在跳动着你的热情，继续用音乐表达自己吧。',
    '演奏时的专注让人感动，音乐已经成为你表达自我的方式，这是多么棒的一件事啊。',
    '从你的音乐里能感受到对生活的热爱，愿你永远保持这份纯粹的音乐之心。',
  ],
  '其他': [
    '每一个兴趣都是生活的调味剂，你在认真地让生活变得更有趣，这本身就很了不起！',
    '能找到自己热爱的事情是一种幸运，而你正在用行动守护这份热爱，为你点赞！',
    '作品里充满了你的个性和创意，保持这份独特，你会在兴趣中收获更多快乐。',
    '兴趣是最好的老师，你在探索中不断成长，这份坚持和热爱一定会带你走得更远。',
  ],
}

function generateMockWorks(childId: string): Work[] {
  const works: Work[] = []
  const imagePrompts = [
    '水彩风景画，山川湖泊，柔和的色彩',
    '手工编织的毛线围巾，温暖的橙色系',
    '毛笔书法作品，行云流水的行书',
    '吉他演奏的照片，温暖的午后阳光',
    '数字插画，可爱的卡通动物',
    '手工陶艺杯子，简约风格',
    '楷书书法，端庄大气',
    '钢琴键盘特写，黑白琴键',
    '油画静物，水果与花瓶',
    '手工折纸，千纸鹤与花朵',
    '草书书法，飘逸洒脱',
    '小提琴演奏，音乐厅舞台',
  ]

  const titles = [
    '秋日山间',
    '温暖围巾',
    '宁静致远',
    '午后旋律',
    '森林小鹿',
    '一杯时光',
    '风华正茂',
    '夜曲',
    '夏日果实',
    '纸鹤寄情',
    '醉墨',
    '春之歌',
  ]

  const tagOptions = [
    ['风景', '治愈', '水彩'],
    ['编织', '温暖', '手工'],
    ['书法', '行书', '练字'],
    ['吉他', '民谣', '音乐'],
    ['插画', '可爱', '治愈'],
    ['陶艺', '手工', '生活'],
    ['楷书', '书法', '传统'],
    ['钢琴', '古典', '优雅'],
    ['油画', '静物', '艺术'],
    ['折纸', '手工', '创意'],
    ['草书', '书法', '艺术'],
    ['小提琴', '古典', '音乐'],
  ]

  const now = new Date()
  for (let i = 0; i < 12; i++) {
    const category = CATEGORIES[i % 5]
    const date = new Date(now)
    date.setDate(date.getDate() - i * 5 - Math.floor(Math.random() * 3))
    const comments = AI_COMMENTS_POOL[category] || AI_COMMENTS_POOL['其他']

    works.push({
      id: `${childId}_work-${i + 1}`,
      childId,
      imageUrl: `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(imagePrompts[i])}&image_size=square_hd`,
      title: titles[i],
      category,
      aiComment: comments[i % comments.length],
      tags: tagOptions[i],
      createdAt: date.toISOString(),
    })
  }

  return works.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
}

export const useInterestStore = defineStore('interest', () => {
  const childStore = useChildStore()
  const works = ref<Work[]>([])
  const categories = ref<CategoryStat[]>([])
  const loading = ref(false)
  const generatingComment = ref(false)

  const currentWorks = computed(() => {
    return works.value.filter((w) => w.childId === childStore.currentChildId)
  })

  const worksCount = computed(() => currentWorks.value.length)

  function initMockData() {
    if (works.value.length === 0) {
      const child1Works = generateMockWorks('child_1')
      const child2Works = generateMockWorks('child_2')
      works.value = [...child1Works, ...child2Works]
      updateCategoryStats()
    }
  }

  function updateCategoryStats() {
    const stats: CategoryStat[] = CATEGORIES.map((cat) => ({
      name: cat,
      count: currentWorks.value.filter((w) => w.category === cat).length,
      icon: CATEGORY_ICONS[cat] || 'star-o',
    }))
    categories.value = stats
  }

  function fetchWorks() {
    loading.value = true
    return new Promise<void>((resolve) => {
      setTimeout(() => {
        if (works.value.length === 0) {
          initMockData()
        }
        updateCategoryStats()
        loading.value = false
        resolve()
      }, 300)
    })
  }

  function fetchCategories() {
    return new Promise<void>((resolve) => {
      setTimeout(() => {
        updateCategoryStats()
        resolve()
      }, 200)
    })
  }

  function getWorkById(id: string): Work | undefined {
    return currentWorks.value.find((w) => w.id === id)
  }

  function generateAiComment(_title: string, category: string, _tags: string[]): Promise<string> {
    generatingComment.value = true
    return new Promise((resolve) => {
      setTimeout(() => {
        const comments = AI_COMMENTS_POOL[category] || AI_COMMENTS_POOL['其他']
        const randomComment = comments[Math.floor(Math.random() * comments.length)]
        generatingComment.value = false
        resolve(randomComment)
      }, 1500 + Math.random() * 1000)
    })
  }

  function uploadWork(data: {
    imageUrl: string
    title: string
    category: string
    aiComment: string
    tags: string[]
  }) {
    const newWork: Work = {
      id: `work-${Date.now()}`,
      childId: childStore.currentChildId!,
      imageUrl: data.imageUrl,
      title: data.title,
      category: data.category,
      aiComment: data.aiComment,
      tags: data.tags,
      createdAt: new Date().toISOString(),
    }
    works.value.unshift(newWork)
    updateCategoryStats()
    return newWork
  }

  return {
    works,
    currentWorks,
    categories,
    loading,
    generatingComment,
    worksCount,
    initMockData,
    fetchWorks,
    fetchCategories,
    getWorkById,
    generateAiComment,
    uploadWork,
  }
})
