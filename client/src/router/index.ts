import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/home',
  },
  {
    path: '/home',
    name: 'Home',
    component: () => import('@/views/Home.vue'),
    meta: { title: '首页', showTabbar: true },
  },
  {
    path: '/study',
    name: 'Study',
    component: () => import('@/views/Study.vue'),
    meta: { title: '智能错题本', showTabbar: true },
  },
  {
    path: '/study/upload',
    name: 'StudyUpload',
    component: () => import('@/views/StudyUpload.vue'),
    meta: { title: '上传错题', showTabbar: false },
  },
  {
    path: '/study/:id',
    name: 'StudyDetail',
    component: () => import('@/views/StudyDetail.vue'),
    meta: { title: '错题详情', showTabbar: false },
  },
  {
    path: '/sports',
    name: 'Sports',
    component: () => import('@/views/Sports.vue'),
    meta: { title: '运动', showTabbar: true },
  },
  {
    path: '/sports/checkin',
    name: 'SportsCheckin',
    component: () => import('@/views/SportsCheckin.vue'),
    meta: { title: '运动打卡', showTabbar: false },
  },
  {
    path: '/interest',
    name: 'Interest',
    component: () => import('@/views/Interest.vue'),
    meta: { title: '作品时光墙', showTabbar: true },
  },
  {
    path: '/interest/upload',
    name: 'InterestUpload',
    component: () => import('@/views/InterestUpload.vue'),
    meta: { title: '上传作品', showTabbar: false },
  },
  {
    path: '/interest/:id',
    name: 'InterestDetail',
    component: () => import('@/views/InterestDetail.vue'),
    meta: { title: '作品详情', showTabbar: false },
  },
  {
    path: '/user',
    name: 'User',
    component: () => import('@/views/User.vue'),
    meta: { title: '我的', showTabbar: true },
  },
  {
    path: '/mood',
    name: 'Mood',
    component: () => import('@/views/Mood.vue'),
    meta: { title: '情绪晴雨表', showTabbar: false },
  },
  {
    path: '/mood/checkin',
    name: 'MoodCheckin',
    component: () => import('@/views/MoodCheckin.vue'),
    meta: { title: '记录心情', showTabbar: false },
  },
  {
    path: '/report',
    name: 'Report',
    component: () => import('@/views/Report.vue'),
    meta: { title: '周报', showTabbar: false },
  },
  {
    path: '/health',
    name: 'Health',
    component: () => import('@/views/Health.vue'),
    meta: { title: '体检体测', showTabbar: false },
  },
  {
    path: '/health/record',
    name: 'HealthRecord',
    component: () => import('@/views/HealthRecord.vue'),
    meta: { title: '录入数据', showTabbar: false },
  },
  {
    path: '/health/:id',
    name: 'HealthDetail',
    component: () => import('@/views/HealthDetail.vue'),
    meta: { title: '体检详情', showTabbar: false },
  },
  {
    path: '/trip',
    name: 'Trip',
    component: () => import('@/views/Trip.vue'),
    meta: { title: '旅行足迹', showTabbar: false },
  },
  {
    path: '/trip/upload',
    name: 'TripUpload',
    component: () => import('@/views/TripUpload.vue'),
    meta: { title: '记录旅行', showTabbar: false },
  },
  {
    path: '/trip/:id',
    name: 'TripDetail',
    component: () => import('@/views/TripDetail.vue'),
    meta: { title: '旅行详情', showTabbar: false },
  },
  {
    path: '/children',
    name: 'Children',
    component: () => import('@/views/Children.vue'),
    meta: { title: '我的孩子们', showTabbar: false },
  },
  {
    path: '/ai',
    name: 'Ai',
    component: () => import('@/views/Ai.vue'),
    meta: { title: 'AI助手', showTabbar: true },
  },
  {
    path: '/pet',
    name: 'Pet',
    component: () => import('@/views/Pet.vue'),
    meta: { title: '萌宠乐园', showTabbar: true },
  },
  {
    path: '/pet/shop',
    name: 'PetShop',
    component: () => import('@/views/PetShop.vue'),
    meta: { title: '装扮商城', showTabbar: false },
  },
  {
    path: '/pet/rewards',
    name: 'PetRewards',
    component: () => import('@/views/PetRewards.vue'),
    meta: { title: '奖励兑换', showTabbar: false },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to, _from, next) => {
  if (to.meta.title) {
    document.title = to.meta.title as string
  }
  next()
})

export default router
