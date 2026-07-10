export interface IUser {
  id: string;
  nickname: string;
  avatar?: string;
  phone: string;
  password?: string;
  childName?: string;
  childAge?: number;
  childGender?: 'boy' | 'girl';
  createdAt: string;
  updatedAt: string;
}

export interface IChild {
  id: string;
  userId: string;
  name: string;
  age: number;
  gender: 'boy' | 'girl';
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}

export interface IStudyRecord {
  id: string;
  userId: string;
  childId?: string;
  imageUrl?: string;
  subject: string;
  questionText?: string;
  knowledgePoints?: string[];
  aiAnalysis?: string;
  practiceQuestions?: string[];
  mastered: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ISportsRecord {
  id: string;
  userId: string;
  childId?: string;
  type: string;
  duration: number;
  count?: number;
  note?: string;
  recordDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface IInterestRecord {
  id: string;
  userId: string;
  childId?: string;
  imageUrl: string;
  title: string;
  category: string;
  aiComment?: string;
  tags?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface IAchievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  type: 'study' | 'sports' | 'interest' | 'mood' | 'overall';
  condition: number;
  level: number;
  createdAt: string;
  updatedAt: string;
}

export interface IUserAchievement {
  id: string;
  userId: string;
  achievementId: string;
  unlockedAt: string;
  createdAt: string;
}

export interface IMoodRecord {
  id: string;
  userId: string;
  childId?: string;
  mood: string;
  moodScore: number;
  content?: string;
  keywords?: string[];
  recordDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface IWeeklyReport {
  id: string;
  userId: string;
  childId?: string;
  weekStart: string;
  weekEnd: string;
  studySummary: string;
  sportsSummary: string;
  interestSummary: string;
  moodSummary: string;
  aiSummary: string;
  highlights: string[];
  suggestions: string[];
  createdAt: string;
  updatedAt: string;
}

export interface IHealthRecord {
  id: string;
  userId: string;
  childId?: string;
  recordType: 'physical' | 'fitness';
  height?: number;
  weight?: number;
  visionLeft?: number;
  visionRight?: number;
  run50m?: number;
  ropeSkip?: number;
  sitUp?: number;
  pullUp?: number;
  recordDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface ITrip {
  id: string;
  userId: string;
  childId?: string;
  title: string;
  location: string;
  startDate: string;
  endDate?: string;
  photos?: string[];
  description?: string;
  type: 'family' | 'school' | 'other';
  createdAt: string;
  updatedAt: string;
}

export interface IPet {
  id: string;
  userId: string;
  childId?: string;
  name: string;
  emoji: string;
  level: number;
  exp: number;
  coins: number;
  hunger: number;
  happiness: number;
  currentSkinId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface IPetSkin {
  id: string;
  name: string;
  category: 'hat' | 'clothes' | 'accessory';
  price: number;
  owned: boolean;
  createdAt: string;
}

export interface IDailyTask {
  id: string;
  userId: string;
  childId?: string;
  type: string;
  title: string;
  description: string;
  target: number;
  unit: string;
  progress: number;
  coinsReward: number;
  expReward: number;
  completed: boolean;
  claimed: boolean;
}

export interface IWeeklyGoal {
  id: string;
  userId: string;
  childId?: string;
  title: string;
  description: string;
  type: string;
  target: number;
  unit: string;
  current: number;
  coinsReward: number;
  expReward: number;
  deadline: string;
  completed: boolean;
  claimed: boolean;
}

export interface IParentReward {
  id: string;
  userId: string;
  childId?: string;
  title: string;
  description: string;
  requiredCoins: number;
  claimed: boolean;
  createdAt: string;
}

export interface IHolidayPlan {
  id: string;
  userId: string;
  childId?: string;
  title: string;
  type: 'study' | 'sports' | 'trip' | 'other';
  description: string;
  target: string;
  startDate: string;
  endDate: string;
  progress: number;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface JwtPayload {
  userId: string;
  phone: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

export interface AuthRequest extends Request {
  user?: {
    id: string;
    phone: string;
  };
}

export interface DatabaseSchema {
  users: IUser[];
  children: IChild[];
  studyRecords: IStudyRecord[];
  sportsRecords: ISportsRecord[];
  interestRecords: IInterestRecord[];
  moodRecords: IMoodRecord[];
  healthRecords: IHealthRecord[];
  trips: ITrip[];
  pets: IPet[];
  petSkins: IPetSkin[];
  dailyTasks: IDailyTask[];
  weeklyGoals: IWeeklyGoal[];
  parentRewards: IParentReward[];
  holidayPlans: IHolidayPlan[];
  achievements: IAchievement[];
  userAchievements: IUserAchievement[];
  weeklyReports: IWeeklyReport[];
  uploads?: string[];
}
