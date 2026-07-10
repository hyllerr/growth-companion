import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Pet, PetSkin, DailyTask, WeeklyGoal, ParentReward } from '@/types'
import { storage } from '@/utils/storage'

const defaultPet: Pet = {
  id: 'pet1',
  childId: 'c1',
  name: '小猫咪',
  type: 'cat',
  level: 5,
  exp: 120,
  maxExp: 200,
  hunger: 75,
  happiness: 80,
  coins: 580,
  currentSkin: '',
  currentBackground: '',
  createdAt: new Date().toISOString(),
  lastFeedAt: new Date().toISOString(),
  lastPlayAt: new Date().toISOString(),
}

const mockSkins: PetSkin[] = [
  { id: 's1', name: '皇冠', type: 'cat', category: 'hat', price: 200, owned: false, equipped: false, icon: '👑' },
  { id: 's2', name: '蝴蝶结', type: 'cat', category: 'hat', price: 150, owned: true, equipped: false, icon: '🎀' },
  { id: 's3', name: '墨镜', type: 'cat', category: 'accessory', price: 100, owned: false, equipped: false, icon: '🕶️' },
  { id: 's4', name: '围巾', type: 'cat', category: 'clothes', price: 80, owned: true, equipped: true, icon: '🧣' },
  { id: 's5', name: '太空服', type: 'cat', category: 'clothes', price: 300, owned: false, equipped: false, icon: '🚀' },
  { id: 's6', name: '草地背景', type: 'cat', category: 'background', price: 120, owned: true, equipped: true, icon: '🌿' },
  { id: 's7', name: '星空背景', type: 'cat', category: 'background', price: 250, owned: false, equipped: false, icon: '⭐' },
  { id: 's8', name: '花朵', type: 'cat', category: 'accessory', price: 60, owned: true, equipped: false, icon: '🌸' },
]

const mockDailyTasks: DailyTask[] = [
  { id: 't1', type: 'study', title: '学习打卡', description: '完成3道练习题', target: 3, unit: '道', coinsReward: 20, expReward: 10, progress: 2, completed: false, claimed: false },
  { id: 't2', type: 'sports', title: '运动锻炼', description: '运动30分钟', target: 30, unit: '分钟', coinsReward: 30, expReward: 15, progress: 25, completed: false, claimed: false },
  { id: 't3', type: 'mood', title: '心情记录', description: '记录今天的心情', target: 1, unit: '次', coinsReward: 10, expReward: 5, progress: 1, completed: true, claimed: false },
  { id: 't4', type: 'interest', title: '兴趣创作', description: '完成1件作品', target: 1, unit: '件', coinsReward: 25, expReward: 12, progress: 0, completed: false, claimed: false },
  { id: 't5', type: 'health', title: '健康检查', description: '记录今日饮水量', target: 8, unit: '杯', coinsReward: 15, expReward: 8, progress: 5, completed: false, claimed: false },
]

const mockWeeklyGoals: WeeklyGoal[] = [
  { id: 'g1', childId: 'c1', title: '阅读计划', description: '本周阅读5本书', type: 'reading', target: 5, unit: '本', current: 3, coinsReward: 100, expReward: 50, deadline: '2026-07-12', completed: false, claimed: false },
  { id: 'g2', childId: 'c1', title: '运动目标', description: '本周运动5天', type: 'sports', target: 5, unit: '天', current: 4, coinsReward: 80, expReward: 40, deadline: '2026-07-12', completed: false, claimed: false },
  { id: 'g3', childId: 'c1', title: '单词背诵', description: '本周背100个单词', type: 'study', target: 100, unit: '个', current: 75, coinsReward: 120, expReward: 60, deadline: '2026-07-12', completed: false, claimed: false },
]

const mockParentRewards: ParentReward[] = [
  { id: 'pr1', childId: 'c1', title: '周末游乐园', description: '兑换后周末可以去游乐园玩', requiredCoins: 500, claimed: false, createdAt: new Date().toISOString() },
  { id: 'pr2', childId: 'c1', title: '新玩具', description: '兑换一个新玩具', requiredCoins: 800, claimed: false, createdAt: new Date().toISOString() },
  { id: 'pr3', childId: 'c1', title: '看电影', description: '周末一起去看电影', requiredCoins: 300, claimed: false, createdAt: new Date().toISOString() },
]

export const usePetStore = defineStore('pet', () => {
  const pet = ref<Pet>(storage.get<Pet>('pet') || defaultPet)
  const skins = ref<PetSkin[]>(mockSkins)
  const dailyTasks = ref<DailyTask[]>(mockDailyTasks)
  const weeklyGoals = ref<WeeklyGoal[]>(mockWeeklyGoals)
  const parentRewards = ref<ParentReward[]>(mockParentRewards)

  const expProgress = computed(() => (pet.value.exp / pet.value.maxExp) * 100)
  
  const hungerStatus = computed(() => {
    if (pet.value.hunger >= 70) return 'full'
    if (pet.value.hunger >= 40) return 'normal'
    return 'hungry'
  })
  
  const happinessStatus = computed(() => {
    if (pet.value.happiness >= 70) return 'happy'
    if (pet.value.happiness >= 40) return 'normal'
    return 'sad'
  })

  const petEmoji = computed(() => {
    const baseEmojis: Record<string, string> = {
      cat: '🐱',
      dog: '🐶',
      rabbit: '🐰',
      bird: '🐦',
      bear: '🐻',
    }
    return baseEmojis[pet.value.type] || '🐱'
  })

  const completedTasksCount = computed(() => 
    dailyTasks.value.filter(t => t.completed && !t.claimed).length
  )

  const completedGoalsCount = computed(() =>
    weeklyGoals.value.filter(g => g.completed && !g.claimed).length
  )

  function savePet() {
    storage.set('pet', pet.value)
  }

  function feedPet() {
    if (pet.value.hunger < 100) {
      pet.value.hunger = Math.min(100, pet.value.hunger + 20)
      pet.value.lastFeedAt = new Date().toISOString()
      savePet()
      return true
    }
    return false
  }

  function playPet() {
    if (pet.value.happiness < 100) {
      pet.value.happiness = Math.min(100, pet.value.happiness + 15)
      pet.value.lastPlayAt = new Date().toISOString()
      savePet()
      return true
    }
    return false
  }

  function addCoins(amount: number) {
    pet.value.coins += amount
    savePet()
  }

  function spendCoins(amount: number): boolean {
    if (pet.value.coins >= amount) {
      pet.value.coins -= amount
      savePet()
      return true
    }
    return false
  }

  function addExp(amount: number) {
    pet.value.exp += amount
    while (pet.value.exp >= pet.value.maxExp) {
      pet.value.exp -= pet.value.maxExp
      pet.value.level += 1
      pet.value.maxExp = Math.floor(pet.value.maxExp * 1.2)
      pet.value.coins += 100
    }
    savePet()
  }

  function claimTask(taskId: string) {
    const task = dailyTasks.value.find(t => t.id === taskId)
    if (task && task.completed && !task.claimed) {
      task.claimed = true
      addCoins(task.coinsReward)
      addExp(task.expReward)
      return true
    }
    return false
  }

  function claimAllTasks() {
    const unclaimed = dailyTasks.value.filter(t => t.completed && !t.claimed)
    unclaimed.forEach(task => claimTask(task.id))
    return unclaimed.length
  }

  function claimGoal(goalId: string) {
    const goal = weeklyGoals.value.find(g => g.id === goalId)
    if (goal && goal.completed && !goal.claimed) {
      goal.claimed = true
      addCoins(goal.coinsReward)
      addExp(goal.expReward)
      return true
    }
    return false
  }

  function buySkin(skinId: string): boolean {
    const skin = skins.value.find(s => s.id === skinId)
    if (skin && !skin.owned && spendCoins(skin.price)) {
      skin.owned = true
      return true
    }
    return false
  }

  function equipSkin(skinId: string) {
    const skin = skins.value.find(s => s.id === skinId)
    if (skin && skin.owned) {
      skins.value.forEach(s => {
        if (s.category === skin.category) {
          s.equipped = false
        }
      })
      skin.equipped = true
      if (skin.category === 'background') {
        pet.value.currentBackground = skinId
      } else {
        pet.value.currentSkin = skinId
      }
      savePet()
    }
  }

  function claimParentReward(rewardId: string): boolean {
    const reward = parentRewards.value.find(r => r.id === rewardId)
    if (reward && !reward.claimed && spendCoins(reward.requiredCoins)) {
      reward.claimed = true
      return true
    }
    return false
  }

  function updateTaskProgress(taskId: string, progress: number) {
    const task = dailyTasks.value.find(t => t.id === taskId)
    if (task) {
      task.progress = Math.min(task.target, progress)
      task.completed = task.progress >= task.target
    }
  }

  function updateGoalProgress(goalId: string, progress: number) {
    const goal = weeklyGoals.value.find(g => g.id === goalId)
    if (goal) {
      goal.current = Math.min(goal.target, progress)
      goal.completed = goal.current >= goal.target
    }
  }

  function resetDailyTasks() {
    dailyTasks.value = mockDailyTasks.map(t => ({ ...t, progress: 0, completed: false, claimed: false }))
  }

  function decreaseStats() {
    pet.value.hunger = Math.max(0, pet.value.hunger - 2)
    pet.value.happiness = Math.max(0, pet.value.happiness - 1)
    savePet()
  }

  return {
    pet,
    skins,
    dailyTasks,
    weeklyGoals,
    parentRewards,
    expProgress,
    hungerStatus,
    happinessStatus,
    petEmoji,
    completedTasksCount,
    completedGoalsCount,
    feedPet,
    playPet,
    addCoins,
    spendCoins,
    addExp,
    claimTask,
    claimAllTasks,
    claimGoal,
    buySkin,
    equipSkin,
    claimParentReward,
    updateTaskProgress,
    updateGoalProgress,
    resetDailyTasks,
    decreaseStats,
  }
})
