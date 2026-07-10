export type UserRole = 'parent' | 'child'

export interface UserInfo {
  id: string
  nickname: string
  avatar: string
  gender: 'male' | 'female' | 'unknown'
  phone?: string
  role?: UserRole
}

export interface Child {
  id: string
  userId: string
  name: string
  avatar: string
  gender: 'boy' | 'girl'
  birthday: string
  grade?: string
  school?: string
  birthOrder: number
  createdAt: string
}

export type TripType = 'family' | 'school' | 'study' | 'other'

export interface TripPhoto {
  url: string
  caption?: string
}

export interface Trip {
  id: string
  childId: string
  title: string
  location: string
  startDate: string
  endDate: string
  type: TripType
  photos: TripPhoto[]
  companions?: string[]
  highlights?: string[]
  aiComment?: string
  feeling?: string
  createdAt: string
  updatedAt: string
}

export interface TripStatistics {
  totalCount: number
  familyCount: number
  schoolCount: number
  studyCount: number
  recentLocations: string[]
}

export interface StudyRecord {
  id: string
  childId: string
  imageUrl: string
  subject: string
  questionText?: string
  knowledgePoints?: string[]
  aiAnalysis?: string
  mastered?: boolean
  createdAt: string
}

export interface StudyStatistics {
  totalCount: number
  masteredCount: number
  reviewCount: number
  weakPoints: { name: string; count: number }[]
}

export interface KnowledgePoint {
  id: string
  name: string
  subject: string
  masteryRate: number
  totalCount: number
}

export interface SportsRecord {
  id: string
  childId: string
  type: string
  duration: number
  calories: number
  date: string
  count: number
  note: string
  recordDate: string
}

export interface Achievement {
  id: string
  name: string
  description: string
  icon: string
  type: 'first' | 'streak' | 'weekly' | 'total' | 'master'
  level: number
  unlocked: boolean
  unlockedAt: string
}

export interface SportsStatistics {
  totalDuration: number
  totalCount: number
  totalDays: number
  streakDays: number
  weeklyDays: number
  todayChecked: boolean
  todayDuration: number
  weekStats: { date: string; duration: number }[]
}

export interface Work {
  id: string
  childId: string
  imageUrl: string
  title: string
  category: string
  aiComment: string
  tags: string[]
  createdAt: string
}

export interface CategoryStat {
  name: string
  count: number
  icon: string
}

export type MoodType = 'happy' | 'calm' | 'tired' | 'sad' | 'angry'

export interface MoodRecord {
  id: string
  childId: string
  mood: MoodType
  moodScore: number
  content: string
  keywords: string[]
  recordDate: string
}

export interface MoodStatistics {
  moodDistribution: Record<MoodType, number>
  avgScore: number
  bestDay: string
  recordsCount: number
}

export interface MoodTrendItem {
  date: string
  score: number
  mood: MoodType
}

export interface ReportStudyData {
  totalWrongQuestions: number
  newWrongQuestions: number
  masteredCount: number
  masteryRate: number
  improvedPoints: string[]
  weakPoints: { name: string; count: number }[]
  subjectStats: { subject: string; count: number }[]
}

export interface ReportSportsData {
  checkinDays: number
  totalDuration: number
  avgDuration: number
  newBadges: Achievement[]
  typeStats: { type: string; duration: number }[]
  streakDays: number
}

export interface ReportInterestData {
  newWorks: number
  categoryStats: CategoryStat[]
  featuredWork: Work | null
}

export interface ReportMoodData {
  avgScore: number
  moodDistribution: Record<MoodType, number>
  bestDay: string
  insight: string
  suggestions: string[]
}

export interface WeeklyHighlight {
  id: string
  icon: string
  title: string
  description: string
  type: 'study' | 'sports' | 'interest' | 'mood'
}

export interface ReportData {
  id: string
  childId: string
  weekStart: string
  weekEnd: string
  title: string
  summary: string
  study: ReportStudyData
  sports: ReportSportsData
  interest: ReportInterestData
  mood: ReportMoodData
  highlights: WeeklyHighlight[]
  suggestions: string[]
  growthIndex: number[]
  dailyStats: DailyStat[]
  createdAt: string
}

export interface DailyStat {
  date: string
  study: number
  sports: number
  interest: number
  mood: number
  growthIndex: number
}

export type HealthRecordType = 'checkup' | 'fitness'

export type FitnessItem =
  | '50m'
  | 'rope_skipping'
  | 'sit_up'
  | 'sit_reach'
  | 'lung_capacity'
  | 'standing_jump'
  | '800m_1000m'
  | 'pull_up'
  | 'bmi'

export interface FitnessItemData {
  item: FitnessItem
  value: number
  unit: string
  score?: number
  level?: 'excellent' | 'good' | 'pass' | 'fail'
}

export interface HealthRecord {
  id: string
  childId: string
  userId: string
  type: HealthRecordType
  recordDate: string
  grade?: string
  height?: number
  weight?: number
  bmi?: number
  visionLeft?: string
  visionRight?: string
  dental?: string
  hearing?: string
  fitnessItems?: FitnessItemData[]
  doctorNotes?: string
  createdAt: string
  updatedAt: string
}

export interface HealthStatistics {
  latest: HealthRecord | null
  recordsCount: number
  heightTrend: { date: string; value: number }[]
  weightTrend: { date: string; value: number }[]
  bmiTrend: { date: string; value: number }[]
  fitnessTrend: { item: FitnessItem; data: { date: string; value: number }[] }[]
}

export interface Pet {
  id: string
  childId: string
  name: string
  type: 'cat' | 'dog' | 'rabbit' | 'bird' | 'bear'
  level: number
  exp: number
  maxExp: number
  hunger: number
  happiness: number
  coins: number
  currentSkin: string
  currentBackground: string
  createdAt: string
  lastFeedAt: string
  lastPlayAt: string
}

export interface PetSkin {
  id: string
  name: string
  type: 'cat' | 'dog' | 'rabbit' | 'bird' | 'bear'
  category: 'hat' | 'clothes' | 'accessory' | 'background'
  price: number
  owned: boolean
  equipped: boolean
  icon: string
}

export interface DailyTask {
  id: string
  type: 'study' | 'sports' | 'mood' | 'interest' | 'health'
  title: string
  description: string
  target: number
  unit: string
  coinsReward: number
  expReward: number
  progress: number
  completed: boolean
  claimed: boolean
}

export interface WeeklyGoal {
  id: string
  childId: string
  title: string
  description: string
  type: 'study' | 'sports' | 'reading' | 'habit' | 'travel'
  target: number
  unit: string
  current: number
  coinsReward: number
  expReward: number
  deadline: string
  completed: boolean
  claimed: boolean
}

export interface ParentReward {
  id: string
  childId: string
  title: string
  description: string
  requiredCoins: number
  claimed: boolean
  createdAt: string
}

export interface HolidayPlan {
  id: string
  childId: string
  title: string
  type: 'summer' | 'winter' | 'vacation'
  startDate: string
  endDate: string
  goals: WeeklyGoal[]
  completed: boolean
  createdAt: string
}

export interface ApiResponse<T = unknown> {
  code: number
  message: string
  data: T
}
