<template>
  <div class="page-container home-page">
    <div class="hero-section">
      <div class="hero-bg"></div>
      <div class="hero-content">
        <div class="greeting-row">
          <div class="greeting-text">
            <h2>{{ greetingText }}，{{ displayName }} 👋</h2>
            <p class="greeting-subtitle">{{ greetingSubtitle }}</p>
          </div>
          <ChildSwitcher v-if="isParent" />
        </div>

        <div class="mood-checkin-card" @click="goTo('/mood/checkin')">
          <div class="mood-icon">
            <span v-if="todayMood">{{ moodEmoji }}</span>
            <van-icon v-else name="plus" :size="20" />
          </div>
          <div class="mood-info">
            <span class="mood-label">{{ todayMood ? '今日心情' : '今日心情打卡' }}</span>
            <span class="mood-text">{{ todayMood ? moodLabel : '点击记录今天的心情' }}</span>
          </div>
          <van-icon name="arrow" :size="16" color="#9AA8A0" />
        </div>
      </div>
    </div>

    <div class="quick-actions">
      <div class="action-item" @click="goTo('/study/upload')">
        <div class="action-icon study">
          <van-icon name="edit" :size="26" />
        </div>
        <span>错题上传</span>
      </div>
      <div class="action-item" @click="goTo('/sports/checkin')">
        <div class="action-icon sports">
          <van-icon name="fire-o" :size="26" />
        </div>
        <span>运动打卡</span>
      </div>
      <div class="action-item" @click="goTo('/interest/upload')">
        <div class="action-icon interest">
          <van-icon name="star-o" :size="26" />
        </div>
        <span>作品上传</span>
      </div>
      <div class="action-item" @click="goTo('/mood/checkin')">
        <div class="action-icon mood">
          <van-icon name="emoji-o" :size="26" />
        </div>
        <span>心情打卡</span>
      </div>
      <div class="action-item" @click="goTo('/trip/upload')">
        <div class="action-icon trip">
          <van-icon name="location-o" :size="26" />
        </div>
        <span>旅行记录</span>
      </div>
      <div class="action-item" @click="goTo('/health/record')">
        <div class="action-icon health">
          <van-icon name="shield-o" :size="26" />
        </div>
        <span>体检录入</span>
      </div>
    </div>

    <div class="section">
      <div class="section-header">
        <h3>四维概览</h3>
        <span class="section-tag">全面发展</span>
      </div>
      <div class="dimension-scroll">
        <div class="dimension-card study-card" @click="goTo('/study')">
          <div class="card-header">
            <div class="card-icon">
              <van-icon name="book-o" :size="24" />
            </div>
            <span class="card-title">学习</span>
          </div>
          <div class="card-main">
            <span class="card-value">{{ studyStats.totalCount }}</span>
            <span class="card-unit">道错题</span>
          </div>
          <div class="card-footer">
            <span class="card-change up">
              <van-icon name="arrow-up" :size="12" />
              本周 +5
            </span>
            <span class="card-desc">掌握 {{ studyStats.masteredCount }} 道</span>
          </div>
        </div>

        <div class="dimension-card sports-card" @click="goTo('/sports')">
          <div class="card-header">
            <div class="card-icon">
              <van-icon name="fire-o" :size="24" />
            </div>
            <span class="card-title">运动</span>
          </div>
          <div class="card-main">
            <span class="card-value">{{ sportsStats.streakDays }}</span>
            <span class="card-unit">天连续</span>
          </div>
          <div class="card-footer">
            <span class="card-change up">
              <van-icon name="arrow-up" :size="12" />
              本周 5天
            </span>
            <span class="card-desc">{{ sportsStats.totalDays }} 天累计</span>
          </div>
        </div>

        <div class="dimension-card interest-card" @click="goTo('/interest')">
          <div class="card-header">
            <div class="card-icon">
              <van-icon name="star-o" :size="24" />
            </div>
            <span class="card-title">兴趣</span>
          </div>
          <div class="card-main">
            <span class="card-value">{{ interestWorksCount }}</span>
            <span class="card-unit">件作品</span>
          </div>
          <div class="card-footer">
            <span class="card-change up">
              <van-icon name="arrow-up" :size="12" />
              本周 +4
            </span>
            <span class="card-desc">5个分类</span>
          </div>
        </div>

        <div class="dimension-card mood-card" @click="goTo('/mood')">
          <div class="card-header">
            <div class="card-icon">
              <van-icon name="emoji-o" :size="24" />
            </div>
            <span class="card-title">心理</span>
          </div>
          <div class="card-main">
            <span class="card-value">{{ moodStats.avgScore.toFixed(1) }}</span>
            <span class="card-unit">平均分</span>
          </div>
          <div class="card-footer">
            <span class="card-change up">
              <van-icon name="arrow-up" :size="12" />
              开心居多
            </span>
            <span class="card-desc">30天记录</span>
          </div>
        </div>
      </div>
    </div>

    <div class="section">
      <div class="section-header">
        <h3>成长趋势</h3>
        <span class="section-tag">最近7天</span>
      </div>
      <div class="chart-card">
        <div ref="trendChartEl" class="chart-container"></div>
      </div>
    </div>

    <div class="section">
      <div class="section-header">
        <h3>本周成长亮点</h3>
        <span class="more" @click="goTo('/report')">查看详情 ></span>
      </div>
      <div class="highlights-grid">
        <div class="highlight-item" v-for="hl in weekHighlights" :key="hl.id">
          <div class="highlight-icon" :class="hl.type">
            <van-icon :name="hl.icon" :size="22" />
          </div>
          <div class="highlight-info">
            <h4>{{ hl.title }}</h4>
            <p>{{ hl.description }}</p>
          </div>
        </div>
      </div>
    </div>

    <div class="section">
      <div class="report-entry-card" @click="goTo('/report')">
        <div class="report-entry-content">
          <div class="report-entry-header">
            <span class="report-badge">AI周报</span>
            <span class="report-date">{{ reportWeekText }}</span>
          </div>
          <h3 class="report-title">{{ weeklyReport?.title || '本周成长周报' }}</h3>
          <p class="report-summary">{{ weeklyReport?.summary || '点击查看本周详细成长报告' }}</p>
        </div>
        <div class="report-entry-action">
          <van-icon name="arrow" :size="20" color="#FFFFFF" />
        </div>
      </div>
    </div>

    <div class="bottom-spacer"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import * as echarts from 'echarts'
import { useUserStore, useStudyStore, useSportsStore, useInterestStore, useMoodStore, useReportStore, useChildStore } from '@/stores'
import { MOOD_CONFIG } from '@/stores/mood'
import { ChildSwitcher } from '@/components/common'

const router = useRouter()
const userStore = useUserStore()
const studyStore = useStudyStore()
const sportsStore = useSportsStore()
const interestStore = useInterestStore()
const moodStore = useMoodStore()
const reportStore = useReportStore()
const childStore = useChildStore()

const trendChartEl = ref<HTMLElement | null>(null)
let trendChartInstance: echarts.ECharts | null = null

const userName = computed(() => userStore.userInfo?.nickname || '小伙伴')
const currentChildName = computed(() => childStore.currentChild?.name || userName.value)
const isParent = computed(() => userStore.isParent)
const displayName = computed(() => {
  if (isParent.value) {
    return currentChildName.value
  }
  return userName.value
})

const greetingText = computed(() => {
  const hour = new Date().getHours()
  if (hour < 6) return '凌晨好'
  if (hour < 9) return '早上好'
  if (hour < 12) return '上午好'
  if (hour < 14) return '中午好'
  if (hour < 18) return '下午好'
  if (hour < 22) return '晚上好'
  return '夜深了'
})

const greetingSubtitle = computed(() => {
  const hour = new Date().getHours()
  if (hour < 6) return '记得早点休息哦~'
  if (hour < 9) return '新的一天，元气满满！'
  if (hour < 12) return '上午学习效率最高啦'
  if (hour < 14) return '中午休息一下吧~'
  if (hour < 18) return '继续加油，胜利在望！'
  if (hour < 22) return '晚上好，今天过得怎么样？'
  return '早点休息，明天见~'
})

const todayMood = computed(() => moodStore.todayMood)
const moodEmoji = computed(() => todayMood.value ? MOOD_CONFIG[todayMood.value.mood].emoji : '')
const moodLabel = computed(() => todayMood.value ? MOOD_CONFIG[todayMood.value.mood].label : '')

const studyStats = computed(() => studyStore.statistics)
const sportsStats = computed(() => sportsStore.statistics)
const interestWorksCount = computed(() => interestStore.worksCount)
const moodStats = computed(() => moodStore.statistics || { avgScore: 0, recordsCount: 0 })

const weeklyReport = computed(() => reportStore.weeklyReport)
const reportWeekText = computed(() => {
  if (!weeklyReport.value) return ''
  return `${weeklyReport.value.weekStart.slice(5)} ~ ${weeklyReport.value.weekEnd.slice(5)}`
})

const weekHighlights = computed(() => {
  if (weeklyReport.value?.highlights) {
    return weeklyReport.value.highlights.slice(0, 4)
  }
  return [
    { id: '1', icon: 'book-o', title: '学习小达人', description: '本周掌握了3个新知识点', type: 'study' as const },
    { id: '2', icon: 'fire-o', title: '运动坚持者', description: '连续运动打卡5天', type: 'sports' as const },
    { id: '3', icon: 'star-o', title: '创作小能手', description: '发布了4件精彩作品', type: 'interest' as const },
    { id: '4', icon: 'emoji-o', title: '心情阳光', description: '本周心情整体积极向上', type: 'mood' as const },
  ]
})

function goTo(path: string) {
  router.push(path)
}

function initTrendChart() {
  if (!trendChartEl.value) return
  trendChartInstance = echarts.init(trendChartEl.value)

  const growthData = weeklyReport.value?.growthIndex || [72, 75, 78, 74, 80, 82, 79]
  const dates = weeklyReport.value?.dailyStats.map(d => d.date) || ['周一', '周二', '周三', '周四', '周五', '周六', '周日']

  const option = {
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '15%',
      containLabel: true,
    },
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      borderColor: '#E5E2DC',
      borderWidth: 1,
      textStyle: {
        color: '#2C3E33',
        fontSize: 12,
      },
      formatter: (params: any) => {
        const data = params[0]
        return `${data.name}<br/>成长指数：<b>${data.value}</b>`
      },
    },
    xAxis: {
      type: 'category',
      data: dates,
      boundaryGap: false,
      axisLine: {
        lineStyle: {
          color: '#E5E2DC',
        },
      },
      axisLabel: {
        color: '#6B7B70',
        fontSize: 12,
      },
      axisTick: {
        show: false,
      },
    },
    yAxis: {
      type: 'value',
      min: 60,
      max: 100,
      axisLine: {
        show: false,
      },
      axisTick: {
        show: false,
      },
      axisLabel: {
        color: '#6B7B70',
        fontSize: 12,
      },
      splitLine: {
        lineStyle: {
          color: '#E5E2DC',
          type: 'dashed',
        },
      },
    },
    series: [
      {
        name: '成长指数',
        type: 'line',
        data: growthData,
        smooth: true,
        symbol: 'circle',
        symbolSize: 8,
        lineStyle: {
          width: 3,
          color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
            { offset: 0, color: '#5A8F6E' },
            { offset: 1, color: '#7AAE8E' },
          ]),
        },
        itemStyle: {
          color: '#5A8F6E',
          borderColor: '#FFFFFF',
          borderWidth: 2,
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(90, 143, 110, 0.25)' },
            { offset: 1, color: 'rgba(90, 143, 110, 0.02)' },
          ]),
        },
      },
    ],
  }
  trendChartInstance.setOption(option)
}

function resizeChart() {
  trendChartInstance?.resize()
}

onMounted(async () => {
  childStore.initMockData()
  studyStore.fetchRecords()
  studyStore.fetchStatistics()
  sportsStore.initMockData()
  interestStore.initMockData()
  moodStore.initMockData()
  moodStore.fetchStatistics()
  await reportStore.fetchWeeklyReport()

  await nextTick()
  initTrendChart()
  window.addEventListener('resize', resizeChart)
})
</script>

<style lang="scss" scoped>
.home-page {
  background: $background-color;
  min-height: 100vh;
  padding-bottom: calc(#{$tabbar-height} + #{$safe-area-bottom} + #{$spacing-xl});

  .hero-section {
    position: relative;
    padding: calc(#{$header-height} + #{$spacing-lg}) $spacing-lg $spacing-xxl;
    overflow: hidden;

    .hero-bg {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 280px;
      background: linear-gradient(135deg, $primary-color 0%, #7AAE8E 50%, #9CC4A8 100%);
      border-radius: 0 0 32px 32px;
    }

    .hero-content {
      position: relative;
      z-index: 1;
    }

    .greeting-row {
      @include flex-between;
      margin-bottom: $spacing-xl;

      .greeting-text {
        h2 {
          font-size: 22px;
          font-weight: 600;
          color: $white;
          margin-bottom: $spacing-xs;
        }

        .greeting-subtitle {
          font-size: $font-size-sm;
          color: rgba(255, 255, 255, 0.85);
        }
      }

      .avatar {
        border: 2px solid rgba(255, 255, 255, 0.3);
      }
    }

    .mood-checkin-card {
      @include flex-between;
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(10px);
      border-radius: $border-radius-xl;
      padding: $spacing-md $spacing-lg;
      gap: $spacing-md;
      @include tap-scale;

      .mood-icon {
        width: 44px;
        height: 44px;
        border-radius: $border-radius-lg;
        background: linear-gradient(135deg, #FFF5EB 0%, #FFE8D6 100%);
        @include flex-center;
        font-size: 24px;
      }

      .mood-info {
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 2px;

        .mood-label {
          font-size: $font-size-xs;
          color: $text-light-color;
        }

        .mood-text {
          font-size: $font-size-md;
          font-weight: 500;
          color: $text-color;
        }
      }
    }
  }

  .quick-actions {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: $spacing-md;
    padding: 0 $spacing-lg;
    margin-top: -$spacing-xl;
    margin-bottom: $spacing-lg;
    position: relative;
    z-index: 2;

    .action-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: $spacing-sm;
      @include tap-scale;

      .action-icon {
        width: 56px;
        height: 56px;
        border-radius: 50%;
        @include flex-center;
        background: $white;
        box-shadow: $shadow-md;

        &.study {
          color: $primary-color;
          background: linear-gradient(135deg, #E8F3EC 0%, #D4E9DB 100%);
        }

        &.sports {
          color: $secondary-color;
          background: linear-gradient(135deg, #FFF0E5 0%, #FFDBC4 100%);
        }

        &.interest {
          color: #6B8E9F;
          background: linear-gradient(135deg, #E8EEF2 0%, #D4DFE7 100%);
        }

        &.mood {
          color: #9F7F6B;
          background: linear-gradient(135deg, #F5EDE7 0%, #E8D8CC 100%);
        }

        &.health {
          color: #6B8EAF;
          background: linear-gradient(135deg, #E8EEF4 0%, #D4DFEB 100%);
        }

        &.trip {
          color: #D4895E;
          background: linear-gradient(135deg, #FFF0E5 0%, #FFDBC4 100%);
        }
      }

      span {
        font-size: $font-size-xs;
        color: $text-color;
        font-weight: 500;
      }
    }
  }

  .section {
    padding: $spacing-lg;

    .section-header {
      @include flex-between;
      margin-bottom: $spacing-md;

      h3 {
        font-size: $font-size-lg;
        font-weight: 600;
        color: $text-color;
      }

      .section-tag {
        font-size: $font-size-xs;
        color: $primary-color;
        background: rgba(90, 143, 110, 0.1);
        padding: 4px 10px;
        border-radius: $border-radius-full;
      }

      .more {
        font-size: $font-size-sm;
        color: $text-light-color;
      }
    }
  }

  .dimension-scroll {
    display: flex;
    gap: $spacing-md;
    overflow-x: auto;
    padding-bottom: $spacing-sm;
    margin: 0 (-$spacing-lg);
    padding-left: $spacing-lg;
    padding-right: $spacing-lg;
    scrollbar-width: none;
    -ms-overflow-style: none;

    &::-webkit-scrollbar {
      display: none;
    }
  }

  .dimension-card {
    flex-shrink: 0;
    width: 160px;
    border-radius: $border-radius-xl;
    padding: $spacing-lg;
    @include tap-scale;

    .card-header {
      display: flex;
      align-items: center;
      gap: $spacing-sm;
      margin-bottom: $spacing-md;

      .card-icon {
        width: 36px;
        height: 36px;
        border-radius: $border-radius-lg;
        @include flex-center;
      }

      .card-title {
        font-size: $font-size-md;
        font-weight: 600;
      }
    }

    .card-main {
      margin-bottom: $spacing-sm;

      .card-value {
        font-size: 28px;
        font-weight: 700;
        line-height: 1;
      }

      .card-unit {
        font-size: $font-size-xs;
        margin-left: $spacing-xs;
        opacity: 0.8;
      }
    }

    .card-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: $font-size-xs;

      .card-change {
        display: flex;
        align-items: center;
        gap: 2px;

        &.up {
          color: $primary-color;
        }

        &.down {
          color: $error-color;
        }
      }

      .card-desc {
        opacity: 0.7;
      }
    }

    &.study-card {
      background: linear-gradient(135deg, #E8F3EC 0%, #D4E9DB 100%);
      color: #3D6B4F;

      .card-icon {
        background: rgba(255, 255, 255, 0.6);
      }
    }

    &.sports-card {
      background: linear-gradient(135deg, #FFF0E5 0%, #FFDBC4 100%);
      color: #9C623E;

      .card-icon {
        background: rgba(255, 255, 255, 0.6);
      }
    }

    &.interest-card {
      background: linear-gradient(135deg, #E8EEF2 0%, #D4DFE7 100%);
      color: #4A6B7D;

      .card-icon {
        background: rgba(255, 255, 255, 0.6);
      }
    }

    &.mood-card {
      background: linear-gradient(135deg, #F5EDE7 0%, #E8D8CC 100%);
      color: #7D5F4E;

      .card-icon {
        background: rgba(255, 255, 255, 0.6);
      }
    }
  }

  .chart-card {
    background: $white;
    border-radius: $border-radius-xl;
    padding: $spacing-md;
    box-shadow: $shadow-sm;

    .chart-container {
      width: 100%;
      height: 220px;
    }
  }

  .highlights-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: $spacing-md;

    .highlight-item {
      background: $white;
      border-radius: $border-radius-lg;
      padding: $spacing-md;
      display: flex;
      align-items: flex-start;
      gap: $spacing-md;
      box-shadow: $shadow-sm;
      @include tap-scale;

      .highlight-icon {
        width: 40px;
        height: 40px;
        border-radius: $border-radius-md;
        flex-shrink: 0;
        @include flex-center;

        &.study {
          background: rgba(90, 143, 110, 0.15);
          color: $primary-color;
        }

        &.sports {
          background: rgba(212, 137, 94, 0.15);
          color: $secondary-color;
        }

        &.interest {
          background: rgba(107, 142, 159, 0.15);
          color: #6B8E9F;
        }

        &.mood {
          background: rgba(159, 127, 107, 0.15);
          color: #9F7F6B;
        }
      }

      .highlight-info {
        flex: 1;
        min-width: 0;

        h4 {
          font-size: $font-size-sm;
          font-weight: 600;
          color: $text-color;
          margin-bottom: 4px;
        }

        p {
          font-size: $font-size-xs;
          color: $text-light-color;
          line-height: 1.4;
        }
      }
    }
  }

  .report-entry-card {
    display: flex;
    align-items: center;
    gap: $spacing-lg;
    background: linear-gradient(135deg, #5A8F6E 0%, #7AAE8E 100%);
    border-radius: $border-radius-xl;
    padding: $spacing-lg;
    color: $white;
    @include tap-scale;
    box-shadow: 0 8px 20px rgba(90, 143, 110, 0.3);

    .report-entry-content {
      flex: 1;

      .report-entry-header {
        display: flex;
        align-items: center;
        gap: $spacing-sm;
        margin-bottom: $spacing-sm;

        .report-badge {
          font-size: $font-size-xs;
          background: rgba(255, 255, 255, 0.2);
          padding: 3px 8px;
          border-radius: $border-radius-full;
          font-weight: 500;
        }

        .report-date {
          font-size: $font-size-xs;
          opacity: 0.8;
        }
      }

      .report-title {
        font-size: $font-size-lg;
        font-weight: 600;
        margin-bottom: $spacing-xs;
      }

      .report-summary {
        font-size: $font-size-sm;
        opacity: 0.9;
        line-height: 1.5;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
    }

    .report-entry-action {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.2);
      @include flex-center;
      flex-shrink: 0;
    }
  }

  .bottom-spacer {
    height: $spacing-lg;
  }
}
</style>
