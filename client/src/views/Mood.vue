<template>
  <div class="page-container mood-page">
    <AppHeader title="情绪晴雨表" show-back />
    <div class="page-content">
      <!-- 今日心情卡片 -->
      <div class="today-card" :style="{ background: todayCardBg }">
        <div class="today-date">{{ todayDateStr }}</div>
        <div v-if="moodStore.todayMood" class="today-mood">
          <span class="today-emoji">{{ todayMoodConfig.emoji }}</span>
          <div class="today-info">
            <div class="today-mood-label">今日心情：{{ todayMoodConfig.label }}</div>
            <div class="today-score">心情指数 {{ moodStore.todayMood.moodScore }}分</div>
          </div>
          <div class="checked-badge">已打卡</div>
        </div>
        <div v-else class="today-mood today-empty" @click="goCheckin">
          <span class="today-emoji">🤔</span>
          <div class="today-info">
            <div class="today-mood-label">今日心情待记录</div>
            <div class="today-score">点击打卡，记录今天的心情吧~</div>
          </div>
          <div class="checkin-badge">去打卡</div>
        </div>
      </div>

      <!-- 统计概览 -->
      <div class="stats-row">
        <div class="stat-item">
          <div class="stat-value">{{ stats?.recordsCount || 0 }}</div>
          <div class="stat-label">累计打卡</div>
        </div>
        <div class="stat-divider"></div>
        <div class="stat-item">
          <div class="stat-value">{{ stats?.avgScore || 0 }}</div>
          <div class="stat-label">平均心情</div>
        </div>
        <div class="stat-divider"></div>
        <div class="stat-item">
          <div class="stat-value">😊</div>
          <div class="stat-label">最佳心情日</div>
        </div>
      </div>

      <!-- 情绪日历 -->
      <div class="section-card">
        <div class="card-header">
          <span class="card-title">情绪日历</span>
          <div class="calendar-nav">
            <button class="nav-btn" @click="prevMonth">‹</button>
            <span class="current-month">{{ currentMonthStr }}</span>
            <button class="nav-btn" @click="nextMonth">›</button>
          </div>
        </div>
        <div class="calendar-grid">
          <div v-for="day in weekDays" :key="day" class="calendar-weekday">{{ day }}</div>
          <div
            v-for="(day, index) in calendarDays"
            :key="index"
            class="calendar-day"
            :class="{
              'other-month': !day.inMonth,
              'today': day.isToday,
              'has-record': day.record,
            }"
          >
            <span class="day-number">{{ day.date }}</span>
            <span v-if="day.record" class="day-emoji">{{ getMoodEmoji(day.record.mood) }}</span>
          </div>
        </div>
        <div class="calendar-legend">
          <span v-for="mood in moodLegend" :key="mood.value" class="legend-item">
            <span class="legend-emoji">{{ mood.emoji }}</span>
            <span class="legend-text">{{ mood.label }}</span>
          </span>
        </div>
      </div>

      <!-- 情绪趋势图 -->
      <div class="section-card">
        <div class="card-header">
          <span class="card-title">情绪趋势</span>
          <span class="card-subtitle">最近14天</span>
        </div>
        <div ref="trendChartEl" class="chart-container trend-chart"></div>
      </div>

      <!-- 情绪分布 -->
      <div class="section-card">
        <div class="card-header">
          <span class="card-title">情绪分布</span>
          <span class="card-subtitle">近30天</span>
        </div>
        <div class="distribution-wrapper">
          <div ref="pieChartEl" class="chart-container pie-chart"></div>
          <div class="distribution-list">
            <div
              v-for="mood in distributionList"
              :key="mood.value"
              class="dist-item"
            >
              <div class="dist-left">
                <span class="dist-emoji">{{ mood.emoji }}</span>
                <span class="dist-label">{{ mood.label }}</span>
              </div>
              <div class="dist-right">
                <span class="dist-count">{{ mood.count }}天</span>
                <span class="dist-percent">{{ mood.percent }}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 情绪关键词云 -->
      <div class="section-card">
        <div class="card-header">
          <span class="card-title">情绪关键词</span>
        </div>
        <div class="keyword-cloud">
          <span
            v-for="(kw, index) in keywords"
            :key="kw.word"
            class="keyword-tag"
            :style="getKeywordStyle(index)"
          >
            {{ kw.word }}
          </span>
        </div>
      </div>

      <!-- 心理洞察 -->
      <div class="section-card insight-card">
        <div class="card-header">
          <span class="card-title">💡 心理洞察</span>
        </div>
        <div class="insight-content">
          <p class="insight-text">{{ insightText }}</p>
          <div class="insight-tips">
            <div class="tip-item">
              <span class="tip-icon">🌿</span>
              <span class="tip-text">保持规律作息，心情更稳定</span>
            </div>
            <div class="tip-item">
              <span class="tip-icon">🎯</span>
              <span class="tip-text">记录情绪，更好地了解自己</span>
            </div>
            <div class="tip-item">
              <span class="tip-icon">💪</span>
              <span class="tip-text">接纳所有情绪，你已经很棒了</span>
            </div>
          </div>
        </div>
      </div>

      <div class="bottom-spacing"></div>
    </div>

    <!-- 悬浮打卡按钮 -->
    <button class="fab-btn" @click="goCheckin">
      <span class="fab-icon">✏️</span>
      <span class="fab-text">记录心情</span>
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import * as echarts from 'echarts'
import { AppHeader } from '@/components/common'
import { useMoodStore, MOOD_CONFIG } from '@/stores/mood'
import { formatDate, isToday } from '@/utils/date'
import type { MoodType, MoodRecord } from '@/types'

const router = useRouter()
const moodStore = useMoodStore()

const trendChartEl = ref<HTMLElement | null>(null)
const pieChartEl = ref<HTMLElement | null>(null)
let trendChart: echarts.ECharts | null = null
let pieChart: echarts.ECharts | null = null

const currentMonth = ref(new Date())

const stats = computed(() => moodStore.statistics)

const todayDateStr = computed(() => {
  const d = new Date()
  const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  return `${d.getMonth() + 1}月${d.getDate()}日 ${weekdays[d.getDay()]}`
})

const todayMoodConfig = computed(() => {
  if (!moodStore.todayMood) return MOOD_CONFIG.calm
  return MOOD_CONFIG[moodStore.todayMood.mood]
})

const todayCardBg = computed(() => {
  const color = todayMoodConfig.value.color
  return `linear-gradient(135deg, ${color} 0%, ${lightenColor(color, 20)} 100%)`
})

const currentMonthStr = computed(() => {
  return `${currentMonth.value.getFullYear()}年${currentMonth.value.getMonth() + 1}月`
})

const weekDays = ['日', '一', '二', '三', '四', '五', '六']

const calendarDays = computed(() => {
  const year = currentMonth.value.getFullYear()
  const month = currentMonth.value.getMonth()
  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  const startDay = firstDay.getDay()
  const daysInMonth = lastDay.getDate()

  const days: Array<{
    date: number
    inMonth: boolean
    isToday: boolean
    record: MoodRecord | undefined
  }> = []

  const prevMonthLastDay = new Date(year, month, 0).getDate()
  for (let i = startDay - 1; i >= 0; i--) {
    const dateNum = prevMonthLastDay - i
    const dateStr = formatDate(new Date(year, month - 1, dateNum))
    days.push({
      date: dateNum,
      inMonth: false,
      isToday: false,
      record: moodStore.records.find((r) => r.recordDate === dateStr),
    })
  }

  for (let i = 1; i <= daysInMonth; i++) {
    const dateStr = formatDate(new Date(year, month, i))
    days.push({
      date: i,
      inMonth: true,
      isToday: isToday(dateStr),
      record: moodStore.records.find((r) => r.recordDate === dateStr),
    })
  }

  const remaining = 42 - days.length
  for (let i = 1; i <= remaining; i++) {
    const dateStr = formatDate(new Date(year, month + 1, i))
    days.push({
      date: i,
      inMonth: false,
      isToday: false,
      record: moodStore.records.find((r) => r.recordDate === dateStr),
    })
  }

  return days
})

const moodLegend = [
  { value: 'happy', emoji: '😊', label: '开心', color: '#5A8F6E' },
  { value: 'calm', emoji: '😌', label: '平静', color: '#6B8EAF' },
  { value: 'tired', emoji: '😔', label: '疲惫', color: '#B89B72' },
  { value: 'sad', emoji: '😢', label: '难过', color: '#8695A8' },
  { value: 'angry', emoji: '😤', label: '生气', color: '#D4895E' },
]

const distributionList = computed(() => {
  if (!stats.value) return []
  const total = stats.value.recordsCount || 1
  return (Object.keys(stats.value.moodDistribution) as MoodType[]).map((mood) => {
    const count = stats.value!.moodDistribution[mood]
    return {
      value: mood,
      ...MOOD_CONFIG[mood],
      count,
      percent: Math.round((count / total) * 100),
    }
  })
})

const keywords = computed(() => moodStore.getAllKeywords().slice(0, 12))

const insightText = computed(() => {
  if (!stats.value) return '开始记录心情，发现真实的自己~'
  const avg = stats.value.avgScore
  if (avg >= 4.5) return '你的心情整体很棒！继续保持这份积极乐观的心态吧，你的快乐会感染身边的每一个人。'
  if (avg >= 3.5) return '你的情绪整体比较平稳，大部分时间都能保持良好的状态，这已经很棒了！'
  if (avg >= 2.5) return '最近可能有些疲惫和压力，记得多关心自己，累了就休息，你已经很努力了。'
  return '最近心情有些低落，这很正常。允许自己难过，但别忘了太阳还会升起，一切都会好起来的。'
})

function lightenColor(color: string, percent: number): string {
  const num = parseInt(color.replace('#', ''), 16)
  const amt = Math.round(2.55 * percent)
  const R = (num >> 16) + amt
  const G = ((num >> 8) & 0x00ff) + amt
  const B = (num & 0x0000ff) + amt
  return (
    '#' +
    (
      0x1000000 +
      (R < 255 ? (R < 1 ? 0 : R) : 255) * 0x10000 +
      (G < 255 ? (G < 1 ? 0 : G) : 255) * 0x100 +
      (B < 255 ? (B < 1 ? 0 : B) : 255)
    )
      .toString(16)
      .slice(1)
  )
}

function getMoodEmoji(mood: MoodType): string {
  return MOOD_CONFIG[mood]?.emoji || '😊'
}

function getKeywordStyle(index: number) {
  const sizes = ['16px', '14px', '15px', '13px', '16px', '14px', '15px', '13px', '14px', '13px', '12px', '14px']
  const colors = ['#6B8EAF', '#5A8F6E', '#D4895E', '#B89B72', '#8695A8', '#6B8EAF']
  return {
    fontSize: sizes[index % sizes.length],
    color: colors[index % colors.length],
    opacity: 0.7 + (Math.random() * 0.3),
  }
}

function prevMonth() {
  const d = new Date(currentMonth.value)
  d.setMonth(d.getMonth() - 1)
  currentMonth.value = d
}

function nextMonth() {
  const d = new Date(currentMonth.value)
  d.setMonth(d.getMonth() + 1)
  currentMonth.value = d
}

function goCheckin() {
  router.push('/mood/checkin')
}

function initTrendChart() {
  if (!trendChartEl.value) return
  trendChart = echarts.init(trendChartEl.value)
  updateTrendChart()
}

function updateTrendChart() {
  if (!trendChart) return
  const trendData = moodStore.trend
  const dates = trendData.map((t) => t.date.slice(5))
  const scores = trendData.map((t) => t.score)

  const option = {
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '10%',
      containLabel: true,
    },
    tooltip: {
      trigger: 'axis',
      formatter: (params: any) => {
        const data = params[0]
        const moodItem = moodLegend.find((m) => MOOD_CONFIG[m.value as MoodType].score === data.value)
        return `${data.name}<br/>心情：${moodItem?.emoji || ''} ${data.value}分`
      },
    },
    xAxis: {
      type: 'category',
      data: dates,
      axisLine: {
        lineStyle: { color: '#E5E2DC' },
      },
      axisLabel: {
        color: '#6B7B70',
        fontSize: 11,
        rotate: 30,
      },
    },
    yAxis: {
      type: 'value',
      min: 0,
      max: 5,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: {
        color: '#6B7B70',
        fontSize: 11,
        formatter: (value: number) => {
          const labels = ['', '😤', '😢', '😔', '😌', '😊']
          return labels[value] || value
        },
      },
      splitLine: {
        lineStyle: { color: '#E5E2DC', type: 'dashed' },
      },
    },
    series: [
      {
        type: 'line',
        data: scores,
        smooth: true,
        symbol: 'circle',
        symbolSize: 8,
        itemStyle: {
          color: '#6B8EAF',
        },
        lineStyle: {
          color: '#6B8EAF',
          width: 3,
        },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(107, 142, 175, 0.3)' },
              { offset: 1, color: 'rgba(107, 142, 175, 0.02)' },
            ],
          },
        },
      },
    ],
  }
  trendChart.setOption(option)
}

function initPieChart() {
  if (!pieChartEl.value) return
  pieChart = echarts.init(pieChartEl.value)
  updatePieChart()
}

function updatePieChart() {
  if (!pieChart || !stats.value) return
  const data = (Object.keys(stats.value.moodDistribution) as MoodType[]).map((mood) => ({
    value: stats.value!.moodDistribution[mood],
    name: MOOD_CONFIG[mood].label,
    itemStyle: { color: MOOD_CONFIG[mood].color },
  }))

  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c}天 ({d}%)',
    },
    series: [
      {
        type: 'pie',
        radius: ['50%', '75%'],
        center: ['50%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 6,
          borderColor: '#fff',
          borderWidth: 2,
        },
        label: {
          show: false,
        },
        data,
      },
    ],
  }
  pieChart.setOption(option)
}

onMounted(() => {
  moodStore.initMockData()
  moodStore.fetchTodayMood()
  moodStore.fetchStatistics()
  moodStore.fetchTrend(14)

  nextTick(() => {
    initTrendChart()
    initPieChart()
  })

  window.addEventListener('resize', () => {
    trendChart?.resize()
    pieChart?.resize()
  })
})
</script>

<style lang="scss" scoped>
.mood-page {
  min-height: 100vh;
  background: #f0f4f8;

  .page-content {
    padding: $spacing-md;
    padding-bottom: 100px;
  }

  .today-card {
    color: $white;
    border-radius: $border-radius-xl;
    padding: $spacing-xl;
    margin-bottom: $spacing-md;
    box-shadow: 0 8px 24px rgba(107, 142, 175, 0.3);

    .today-date {
      font-size: $font-size-sm;
      opacity: 0.9;
      margin-bottom: $spacing-md;
    }

    .today-mood {
      display: flex;
      align-items: center;
      gap: $spacing-md;

      .today-emoji {
        font-size: 56px;
        line-height: 1;
      }

      .today-info {
        flex: 1;

        .today-mood-label {
          font-size: $font-size-lg;
          font-weight: 600;
          margin-bottom: 4px;
        }

        .today-score {
          font-size: $font-size-sm;
          opacity: 0.9;
        }
      }

      .checked-badge,
      .checkin-badge {
        padding: 6px 12px;
        background: rgba(255, 255, 255, 0.25);
        border-radius: $border-radius-full;
        font-size: $font-size-xs;
        font-weight: 500;
      }
    }

    .today-empty {
      cursor: pointer;

      &:active {
        opacity: 0.9;
      }
    }
  }

  .stats-row {
    display: flex;
    align-items: center;
    justify-content: space-around;
    background: $white;
    border-radius: $border-radius-lg;
    padding: $spacing-md;
    margin-bottom: $spacing-md;
    box-shadow: $shadow-sm;

    .stat-item {
      text-align: center;

      .stat-value {
        font-size: $font-size-xl;
        font-weight: 600;
        color: #6B8EAF;
        margin-bottom: 2px;
      }

      .stat-label {
        font-size: $font-size-xs;
        color: $text-light-color;
      }
    }

    .stat-divider {
      width: 1px;
      height: 30px;
      background: $border-color;
    }
  }

  .section-card {
    background: $white;
    border-radius: $border-radius-lg;
    padding: $spacing-md;
    margin-bottom: $spacing-md;
    box-shadow: $shadow-sm;

    .card-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: $spacing-md;

      .card-title {
        font-size: $font-size-md;
        font-weight: 600;
        color: $text-color;
      }

      .card-subtitle {
        font-size: $font-size-xs;
        color: $text-muted-color;
      }
    }
  }

  .calendar-nav {
    display: flex;
    align-items: center;
    gap: $spacing-sm;

    .nav-btn {
      width: 24px;
      height: 24px;
      border: none;
      background: #f0f4f8;
      color: #6B8EAF;
      border-radius: 50%;
      font-size: 16px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;

      &:active {
        background: #e0e8f0;
      }
    }

    .current-month {
      font-size: $font-size-sm;
      color: $text-color;
      min-width: 80px;
      text-align: center;
    }
  }

  .calendar-grid {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 2px;
    margin-bottom: $spacing-md;

    .calendar-weekday {
      text-align: center;
      font-size: $font-size-xs;
      color: $text-muted-color;
      padding: $spacing-xs 0;
      font-weight: 500;
    }

    .calendar-day {
      position: relative;
      aspect-ratio: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      border-radius: $border-radius-sm;
      font-size: $font-size-xs;
      color: $text-color;
      transition: all 0.2s;

      &.other-month {
        color: $text-muted-color;
        opacity: 0.4;
      }

      &.today {
        background: rgba(107, 142, 175, 0.15);
        font-weight: 600;
        color: #6B8EAF;
      }

      &.has-record {
        background: rgba(107, 142, 175, 0.08);
      }

      .day-number {
        font-size: 11px;
      }

      .day-emoji {
        font-size: 16px;
        margin-top: 2px;
      }
    }
  }

  .calendar-legend {
    display: flex;
    justify-content: space-around;
    padding-top: $spacing-sm;
    border-top: 1px solid $border-color;

    .legend-item {
      display: flex;
      align-items: center;
      gap: 4px;

      .legend-emoji {
        font-size: 14px;
      }

      .legend-text {
        font-size: 10px;
        color: $text-muted-color;
      }
    }
  }

  .chart-container {
    width: 100%;
    height: 200px;
  }

  .trend-chart {
    height: 220px;
  }

  .distribution-wrapper {
    display: flex;
    align-items: center;
    gap: $spacing-md;

    .pie-chart {
      width: 140px;
      height: 140px;
      flex-shrink: 0;
    }

    .distribution-list {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: $spacing-sm;

      .dist-item {
        display: flex;
        align-items: center;
        justify-content: space-between;

        .dist-left {
          display: flex;
          align-items: center;
          gap: $spacing-sm;

          .dist-emoji {
            font-size: 18px;
          }

          .dist-label {
            font-size: $font-size-sm;
            color: $text-color;
          }
        }

        .dist-right {
          display: flex;
          align-items: center;
          gap: $spacing-sm;

          .dist-count {
            font-size: $font-size-sm;
            color: $text-light-color;
          }

          .dist-percent {
            font-size: $font-size-sm;
            font-weight: 600;
            color: #6B8EAF;
            min-width: 36px;
            text-align: right;
          }
        }
      }
    }
  }

  .keyword-cloud {
    display: flex;
    flex-wrap: wrap;
    gap: $spacing-sm;
    justify-content: center;
    padding: $spacing-sm 0;

    .keyword-tag {
      padding: 6px 12px;
      background: #f0f4f8;
      border-radius: $border-radius-full;
      font-weight: 500;
      transition: all 0.2s;

      &:hover {
        transform: scale(1.05);
      }
    }
  }

  .insight-card {
    background: linear-gradient(135deg, #f8f9fc 0%, #f0f4f8 100%);

    .insight-content {
      .insight-text {
        font-size: $font-size-md;
        color: $text-color;
        line-height: 1.7;
        margin-bottom: $spacing-md;
      }

      .insight-tips {
        display: flex;
        flex-direction: column;
        gap: $spacing-sm;

        .tip-item {
          display: flex;
          align-items: center;
          gap: $spacing-sm;
          padding: $spacing-sm;
          background: rgba(255, 255, 255, 0.6);
          border-radius: $border-radius-md;

          .tip-icon {
            font-size: 18px;
          }

          .tip-text {
            font-size: $font-size-sm;
            color: $text-light-color;
          }
        }
      }
    }
  }

  .bottom-spacing {
    height: 20px;
  }

  .fab-btn {
    position: fixed;
    right: $spacing-lg;
    bottom: calc(#{$spacing-xl} + #{$safe-area-bottom});
    display: flex;
    align-items: center;
    gap: $spacing-xs;
    padding: $spacing-md $spacing-lg;
    background: linear-gradient(135deg, #6B8EAF 0%, #5A7D9E 100%);
    color: $white;
    border: none;
    border-radius: $border-radius-full;
    font-size: $font-size-md;
    font-weight: 600;
    cursor: pointer;
    box-shadow: 0 6px 20px rgba(107, 142, 175, 0.4);
    z-index: 100;
    transition: all 0.2s;

    &:active {
      transform: scale(0.96);
    }

    .fab-icon {
      font-size: 18px;
    }
  }
}
</style>
