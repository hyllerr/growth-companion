<template>
  <div class="page-container report-page">
    <AppHeader title="AI成长周报" show-back />

    <div v-if="weeklyReport" class="report-content">
      <div class="report-header">
        <div class="week-range">
          <van-icon name="arrow-left" :size="18" @click="prevWeek" class="nav-arrow" />
          <div class="week-text">
            <span class="week-date">{{ weekText }}</span>
            <span class="week-label">第 {{ currentWeekIndex + 1 }} 周</span>
          </div>
          <van-icon name="arrow" :size="18" @click="nextWeek" class="nav-arrow" :class="{ disabled: currentWeekIndex === 0 }" />
        </div>
        <h1 class="report-title">{{ weeklyReport.title }}</h1>
      </div>

      <div class="summary-card">
        <div class="summary-icon">
          <van-icon name="bulb-o" :size="24" />
        </div>
        <div class="summary-text">
          <span class="summary-label">AI 一句话总结</span>
          <p>{{ weeklyReport.summary }}</p>
        </div>
      </div>

      <div class="section">
        <div class="section-header">
          <div class="section-title-wrap">
            <span class="section-indicator study"></span>
            <h2 class="section-title">学习模块</h2>
          </div>
        </div>

        <div class="stat-grid">
          <div class="stat-item">
            <span class="stat-value">{{ weeklyReport.study.totalWrongQuestions }}</span>
            <span class="stat-label">累计错题</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">{{ weeklyReport.study.newWrongQuestions }}</span>
            <span class="stat-label">本周新增</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">{{ weeklyReport.study.masteredCount }}</span>
            <span class="stat-label">已掌握</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">{{ (weeklyReport.study.masteryRate * 100).toFixed(0) }}%</span>
            <span class="stat-label">掌握率</span>
          </div>
        </div>

        <div class="info-block">
          <h3 class="block-title">
            <van-icon name="passed" :size="16" />
            知识点进步
          </h3>
          <div class="tag-list">
            <span class="tag success" v-for="point in weeklyReport.study.improvedPoints" :key="point">
              {{ point }}
            </span>
          </div>
        </div>

        <div class="info-block">
          <h3 class="block-title">
            <van-icon name="warning-o" :size="16" />
            薄弱项提醒
          </h3>
          <div class="weak-list">
            <div class="weak-item" v-for="item in weeklyReport.study.weakPoints" :key="item.name">
              <span class="weak-name">{{ item.name }}</span>
              <div class="weak-bar">
                <div class="weak-progress" :style="{ width: Math.min(item.count * 20, 100) + '%' }"></div>
              </div>
              <span class="weak-count">{{ item.count }}题</span>
            </div>
          </div>
        </div>
      </div>

      <div class="section">
        <div class="section-header">
          <div class="section-title-wrap">
            <span class="section-indicator sports"></span>
            <h2 class="section-title">运动模块</h2>
          </div>
        </div>

        <div class="stat-grid">
          <div class="stat-item">
            <span class="stat-value">{{ weeklyReport.sports.checkinDays }}</span>
            <span class="stat-label">打卡天数</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">{{ formatDuration(weeklyReport.sports.totalDuration) }}</span>
            <span class="stat-label">总时长</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">{{ weeklyReport.sports.streakDays }}</span>
            <span class="stat-label">连续天数</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">{{ weeklyReport.sports.avgDuration }}</span>
            <span class="stat-label">平均分钟/天</span>
          </div>
        </div>

        <div class="chart-block">
          <h3 class="block-title">运动类型分布</h3>
          <div ref="sportsChartEl" class="chart-container-small"></div>
        </div>

        <div class="info-block" v-if="weeklyReport.sports.newBadges.length > 0">
          <h3 class="block-title">
            <van-icon name="medal-o" :size="16" />
            新解锁徽章
          </h3>
          <div class="badge-list">
            <div class="badge-item" v-for="badge in weeklyReport.sports.newBadges" :key="badge.id">
              <div class="badge-icon">
                <van-icon :name="badge.icon" :size="28" />
              </div>
              <div class="badge-info">
                <span class="badge-name">{{ badge.name }}</span>
                <span class="badge-desc">{{ badge.description }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="section">
        <div class="section-header">
          <div class="section-title-wrap">
            <span class="section-indicator interest"></span>
            <h2 class="section-title">兴趣模块</h2>
          </div>
        </div>

        <div class="stat-grid">
          <div class="stat-item">
            <span class="stat-value">{{ weeklyReport.interest.newWorks }}</span>
            <span class="stat-label">新增作品</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">{{ weeklyReport.interest.categoryStats.filter(c => c.count > 0).length }}</span>
            <span class="stat-label">涉及分类</span>
          </div>
        </div>

        <div class="category-stats">
          <div class="category-item" v-for="cat in weeklyReport.interest.categoryStats" :key="cat.name">
            <div class="category-icon">
              <van-icon :name="cat.icon" :size="18" />
            </div>
            <span class="category-name">{{ cat.name }}</span>
            <div class="category-bar">
              <div class="category-progress" :style="{ width: Math.min(cat.count * 25, 100) + '%' }"></div>
            </div>
            <span class="category-count">{{ cat.count }}件</span>
          </div>
        </div>

        <div class="info-block" v-if="weeklyReport.interest.featuredWork">
          <h3 class="block-title">
            <van-icon name="star-o" :size="16" />
            本周精选作品
          </h3>
          <div class="featured-work">
            <van-image
              :src="weeklyReport.interest.featuredWork.imageUrl"
              :radius="12"
              class="featured-image"
            />
            <div class="featured-info">
              <h4>{{ weeklyReport.interest.featuredWork.title }}</h4>
              <span class="featured-category">{{ weeklyReport.interest.featuredWork.category }}</span>
              <p class="featured-comment">{{ weeklyReport.interest.featuredWork.aiComment }}</p>
            </div>
          </div>
        </div>
      </div>

      <div class="section">
        <div class="section-header">
          <div class="section-title-wrap">
            <span class="section-indicator mood"></span>
            <h2 class="section-title">心理模块</h2>
          </div>
        </div>

        <div class="stat-grid">
          <div class="stat-item">
            <span class="stat-value">{{ weeklyReport.mood.avgScore.toFixed(1) }}</span>
            <span class="stat-label">平均心情</span>
          </div>
          <div class="stat-item">
            <span class="stat-value best">{{ weeklyReport.mood.bestDay }}</span>
            <span class="stat-label">心情最好</span>
          </div>
        </div>

        <div class="chart-block">
          <h3 class="block-title">情绪分布</h3>
          <div ref="moodChartEl" class="chart-container-small"></div>
        </div>

        <div class="info-block">
          <h3 class="block-title">
            <van-icon name="chat-o" :size="16" />
            心理洞察
          </h3>
          <p class="insight-text">{{ weeklyReport.mood.insight }}</p>
        </div>

        <div class="info-block">
          <h3 class="block-title">
            <van-icon name="like-o" :size="16" />
            心情建议
          </h3>
          <ul class="suggestion-list">
            <li v-for="(sug, idx) in weeklyReport.mood.suggestions" :key="idx">
              <span class="suggestion-num">{{ idx + 1 }}</span>
              {{ sug }}
            </li>
          </ul>
        </div>
      </div>

      <div class="section">
        <div class="section-header">
          <h2 class="section-title">本周成长趋势</h2>
        </div>
        <div class="chart-card-large">
          <div ref="growthChartEl" class="chart-container-large"></div>
        </div>
      </div>

      <div class="section">
        <div class="section-header">
          <h2 class="section-title">本周亮点</h2>
        </div>
        <div class="highlights-list">
          <div class="highlight-card" v-for="hl in weeklyReport.highlights" :key="hl.id">
            <div class="highlight-icon" :class="hl.type">
              <van-icon :name="hl.icon" :size="26" />
            </div>
            <div class="highlight-content">
              <h4>{{ hl.title }}</h4>
              <p>{{ hl.description }}</p>
            </div>
          </div>
        </div>
      </div>

      <div class="section">
        <div class="section-header">
          <h2 class="section-title">AI 成长建议</h2>
        </div>
        <div class="suggestions-card">
          <div class="suggestion-item" v-for="(sug, idx) in weeklyReport.suggestions" :key="idx">
            <div class="suggestion-bullet"></div>
            <p>{{ sug }}</p>
          </div>
        </div>
      </div>

      <div class="share-section">
        <button class="share-btn" @click="handleShare">
          <van-icon name="share-o" :size="20" />
          分享周报
        </button>
      </div>

      <div class="bottom-spacer"></div>
    </div>

    <div v-else class="loading-wrap">
      <van-loading size="32px" color="#5A8F6E">加载中...</van-loading>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue'
import * as echarts from 'echarts'
import { AppHeader } from '@/components/common'
import { useReportStore } from '@/stores'
import { formatDuration as formatDur } from '@/utils/date'
import { showToast } from 'vant'
import { MOOD_CONFIG } from '@/stores/mood'
import type { MoodType } from '@/types'

const reportStore = useReportStore()

const growthChartEl = ref<HTMLElement | null>(null)
const sportsChartEl = ref<HTMLElement | null>(null)
const moodChartEl = ref<HTMLElement | null>(null)

let growthChartInstance: echarts.ECharts | null = null
let sportsChartInstance: echarts.ECharts | null = null
let moodChartInstance: echarts.ECharts | null = null

const currentWeekIndex = ref(0)

const weeklyReport = computed(() => {
  if (reportStore.reportList.length > 0) {
    return reportStore.reportList[currentWeekIndex.value] || null
  }
  return reportStore.weeklyReport
})

const weekText = computed(() => {
  if (!weeklyReport.value) return ''
  return `${weeklyReport.value.weekStart.slice(5)} ~ ${weeklyReport.value.weekEnd.slice(5)}`
})

function formatDuration(minutes: number): string {
  return formatDur(minutes)
}

function prevWeek() {
  if (currentWeekIndex.value < reportStore.reportList.length - 1) {
    currentWeekIndex.value++
    nextTick(() => {
      initAllCharts()
    })
  }
}

function nextWeek() {
  if (currentWeekIndex.value > 0) {
    currentWeekIndex.value--
    nextTick(() => {
      initAllCharts()
    })
  }
}

function initGrowthChart() {
  if (!growthChartEl.value || !weeklyReport.value) return
  if (!growthChartInstance) {
    growthChartInstance = echarts.init(growthChartEl.value)
  }

  const data = weeklyReport.value.growthIndex
  const dates = weeklyReport.value.dailyStats.map(d => d.date)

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
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      borderColor: '#E5E2DC',
      borderWidth: 1,
      textStyle: {
        color: '#2C3E33',
        fontSize: 12,
      },
    },
    xAxis: {
      type: 'category',
      data: dates,
      boundaryGap: false,
      axisLine: {
        lineStyle: { color: '#E5E2DC' },
      },
      axisLabel: {
        color: '#6B7B70',
        fontSize: 11,
      },
      axisTick: { show: false },
    },
    yAxis: {
      type: 'value',
      min: 60,
      max: 100,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: {
        color: '#6B7B70',
        fontSize: 11,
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
        data,
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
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
            { offset: 0, color: 'rgba(90, 143, 110, 0.2)' },
            { offset: 1, color: 'rgba(90, 143, 110, 0.02)' },
          ]),
        },
      },
    ],
  }
  growthChartInstance.setOption(option)
}

function initSportsChart() {
  if (!sportsChartEl.value || !weeklyReport.value) return
  if (!sportsChartInstance) {
    sportsChartInstance = echarts.init(sportsChartEl.value)
  }

  const typeStats = weeklyReport.value.sports.typeStats
  const colors = ['#5A8F6E', '#D4895E', '#6B8E9F', '#9F7F6B']

  const option = {
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      borderColor: '#E5E2DC',
      borderWidth: 1,
      textStyle: {
        color: '#2C3E33',
        fontSize: 12,
      },
      formatter: '{b}: {c}分钟 ({d}%)',
    },
    legend: {
      orient: 'vertical',
      right: '5%',
      top: 'center',
      itemWidth: 10,
      itemHeight: 10,
      textStyle: {
        color: '#6B7B70',
        fontSize: 12,
      },
    },
    series: [
      {
        type: 'pie',
        radius: ['45%', '70%'],
        center: ['35%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 6,
          borderColor: '#fff',
          borderWidth: 2,
        },
        label: {
          show: false,
        },
        emphasis: {
          label: {
            show: false,
          },
        },
        data: typeStats.map((t, i) => ({
          value: t.duration,
          name: t.type,
          itemStyle: { color: colors[i % colors.length] },
        })),
      },
    ],
  }
  sportsChartInstance.setOption(option)
}

function initMoodChart() {
  if (!moodChartEl.value || !weeklyReport.value) return
  if (!moodChartInstance) {
    moodChartInstance = echarts.init(moodChartEl.value)
  }

  const moodDist = weeklyReport.value.mood.moodDistribution
  const moods: MoodType[] = ['happy', 'calm', 'tired', 'sad', 'angry']

  const data = moods.map(mood => ({
    value: moodDist[mood] || 0,
    name: MOOD_CONFIG[mood].label,
    itemStyle: { color: MOOD_CONFIG[mood].color },
  })).filter(d => d.value > 0)

  const option = {
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      borderColor: '#E5E2DC',
      borderWidth: 1,
      textStyle: {
        color: '#2C3E33',
        fontSize: 12,
      },
      formatter: '{b}: {c}天 ({d}%)',
    },
    legend: {
      orient: 'vertical',
      right: '5%',
      top: 'center',
      itemWidth: 10,
      itemHeight: 10,
      textStyle: {
        color: '#6B7B70',
        fontSize: 12,
      },
    },
    series: [
      {
        type: 'pie',
        radius: ['45%', '70%'],
        center: ['35%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 6,
          borderColor: '#fff',
          borderWidth: 2,
        },
        label: {
          show: false,
        },
        emphasis: {
          label: {
            show: false,
          },
        },
        data,
      },
    ],
  }
  moodChartInstance.setOption(option)
}

function initAllCharts() {
  initGrowthChart()
  initSportsChart()
  initMoodChart()
}

function handleShare() {
  showToast({
    message: '周报已生成，快分享给家人吧~',
    position: 'middle',
  })
}

function handleResize() {
  growthChartInstance?.resize()
  sportsChartInstance?.resize()
  moodChartInstance?.resize()
}

onMounted(async () => {
  await reportStore.fetchReportList()
  await nextTick()
  initAllCharts()
  window.addEventListener('resize', handleResize)
})
</script>

<style lang="scss" scoped>
.report-page {
  background: $background-color;
  min-height: 100vh;

  .report-content {
    padding: $spacing-lg;
  }

  .loading-wrap {
    @include flex-center;
    padding: 100px 0;
  }

  .report-header {
    text-align: center;
    margin-bottom: $spacing-lg;

    .week-range {
      @include flex-center;
      gap: $spacing-lg;
      margin-bottom: $spacing-md;

      .nav-arrow {
        color: $text-light-color;
        cursor: pointer;
        padding: $spacing-sm;

        &.disabled {
          opacity: 0.3;
          cursor: not-allowed;
        }
      }

      .week-text {
        display: flex;
        flex-direction: column;
        gap: 2px;

        .week-date {
          font-size: $font-size-md;
          font-weight: 600;
          color: $text-color;
        }

        .week-label {
          font-size: $font-size-xs;
          color: $text-light-color;
        }
      }
    }

    .report-title {
      font-size: 22px;
      font-weight: 700;
      color: $text-color;
      background: linear-gradient(135deg, $primary-color 0%, #7AAE8E 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
  }

  .summary-card {
    display: flex;
    gap: $spacing-md;
    background: linear-gradient(135deg, #FFF9F0 0%, #FFF3E5 100%);
    border-radius: $border-radius-xl;
    padding: $spacing-lg;
    margin-bottom: $spacing-xxl;
    border-left: 4px solid $secondary-color;

    .summary-icon {
      width: 44px;
      height: 44px;
      border-radius: $border-radius-lg;
      background: rgba(212, 137, 94, 0.15);
      color: $secondary-color;
      @include flex-center;
      flex-shrink: 0;
    }

    .summary-text {
      flex: 1;

      .summary-label {
        font-size: $font-size-xs;
        color: $secondary-color;
        font-weight: 600;
        display: block;
        margin-bottom: $spacing-xs;
      }

      p {
        font-size: $font-size-md;
        color: $text-color;
        line-height: 1.6;
      }
    }
  }

  .section {
    margin-bottom: $spacing-xxl;

    .section-header {
      margin-bottom: $spacing-md;

      .section-title-wrap {
        display: flex;
        align-items: center;
        gap: $spacing-sm;
      }

      .section-indicator {
        width: 4px;
        height: 18px;
        border-radius: 2px;

        &.study { background: $primary-color; }
        &.sports { background: $secondary-color; }
        &.interest { background: #6B8E9F; }
        &.mood { background: #9F7F6B; }
      }

      .section-title {
        font-size: $font-size-lg;
        font-weight: 600;
        color: $text-color;
      }
    }
  }

  .stat-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: $spacing-sm;
    background: $white;
    border-radius: $border-radius-xl;
    padding: $spacing-lg $spacing-md;
    margin-bottom: $spacing-md;
    box-shadow: $shadow-sm;

    .stat-item {
      text-align: center;
      display: flex;
      flex-direction: column;
      gap: 4px;

      .stat-value {
        font-size: 20px;
        font-weight: 700;
        color: $text-color;

        &.best {
          color: $primary-color;
        }
      }

      .stat-label {
        font-size: $font-size-xs;
        color: $text-light-color;
      }
    }
  }

  .info-block {
    background: $white;
    border-radius: $border-radius-lg;
    padding: $spacing-md;
    margin-bottom: $spacing-md;
    box-shadow: $shadow-sm;

    .block-title {
      font-size: $font-size-md;
      font-weight: 600;
      color: $text-color;
      margin-bottom: $spacing-md;
      display: flex;
      align-items: center;
      gap: $spacing-xs;
      color: $text-color;
    }
  }

  .tag-list {
    display: flex;
    flex-wrap: wrap;
    gap: $spacing-sm;

    .tag {
      font-size: $font-size-xs;
      padding: 4px 12px;
      border-radius: $border-radius-full;
      background: rgba(90, 143, 110, 0.1);
      color: $primary-color;
      font-weight: 500;

      &.success {
        background: rgba(90, 143, 110, 0.1);
        color: $primary-color;
      }
    }
  }

  .weak-list {
    display: flex;
    flex-direction: column;
    gap: $spacing-md;

    .weak-item {
      display: flex;
      align-items: center;
      gap: $spacing-md;

      .weak-name {
        font-size: $font-size-sm;
        color: $text-color;
        width: 100px;
        flex-shrink: 0;
      }

      .weak-bar {
        flex: 1;
        height: 8px;
        background: #F0EDE8;
        border-radius: $border-radius-full;
        overflow: hidden;

        .weak-progress {
          height: 100%;
          background: linear-gradient(90deg, $secondary-color 0%, #E8A678 100%);
          border-radius: $border-radius-full;
          transition: width 0.3s ease;
        }
      }

      .weak-count {
        font-size: $font-size-xs;
        color: $text-light-color;
        width: 40px;
        text-align: right;
        flex-shrink: 0;
      }
    }
  }

  .chart-block {
    background: $white;
    border-radius: $border-radius-lg;
    padding: $spacing-md;
    margin-bottom: $spacing-md;
    box-shadow: $shadow-sm;

    .block-title {
      font-size: $font-size-md;
      font-weight: 600;
      color: $text-color;
      margin-bottom: $spacing-md;
    }
  }

  .chart-container-small {
    width: 100%;
    height: 160px;
  }

  .chart-container-large {
    width: 100%;
    height: 200px;
  }

  .badge-list {
    display: flex;
    flex-direction: column;
    gap: $spacing-md;

    .badge-item {
      display: flex;
      align-items: center;
      gap: $spacing-md;
      padding: $spacing-sm;
      background: linear-gradient(135deg, #FFF9F0 0%, #FFF3E5 100%);
      border-radius: $border-radius-lg;

      .badge-icon {
        width: 48px;
        height: 48px;
        border-radius: $border-radius-lg;
        background: rgba(212, 137, 94, 0.2);
        color: $secondary-color;
        @include flex-center;
      }

      .badge-info {
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 2px;

        .badge-name {
          font-size: $font-size-md;
          font-weight: 600;
          color: $text-color;
        }

        .badge-desc {
          font-size: $font-size-xs;
          color: $text-light-color;
        }
      }
    }
  }

  .category-stats {
    background: $white;
    border-radius: $border-radius-lg;
    padding: $spacing-md;
    margin-bottom: $spacing-md;
    box-shadow: $shadow-sm;

    .category-item {
      display: flex;
      align-items: center;
      gap: $spacing-md;
      padding: $spacing-sm 0;

      &:not(:last-child) {
        border-bottom: 1px solid $border-color;
      }

      .category-icon {
        width: 32px;
        height: 32px;
        border-radius: $border-radius-md;
        background: rgba(107, 142, 159, 0.15);
        color: #6B8E9F;
        @include flex-center;
        flex-shrink: 0;
      }

      .category-name {
        font-size: $font-size-sm;
        color: $text-color;
        width: 60px;
        flex-shrink: 0;
      }

      .category-bar {
        flex: 1;
        height: 6px;
        background: #F0EDE8;
        border-radius: $border-radius-full;
        overflow: hidden;

        .category-progress {
          height: 100%;
          background: linear-gradient(90deg, #6B8E9F 0%, #8FAFBD 100%);
          border-radius: $border-radius-full;
        }
      }

      .category-count {
        font-size: $font-size-xs;
        color: $text-light-color;
        width: 40px;
        text-align: right;
        flex-shrink: 0;
      }
    }
  }

  .featured-work {
    display: flex;
    gap: $spacing-md;

    .featured-image {
      width: 100px;
      height: 100px;
      flex-shrink: 0;
    }

    .featured-info {
      flex: 1;
      min-width: 0;

      h4 {
        font-size: $font-size-md;
        font-weight: 600;
        color: $text-color;
        margin-bottom: 4px;
      }

      .featured-category {
        font-size: $font-size-xs;
        color: #6B8E9F;
        background: rgba(107, 142, 159, 0.1);
        padding: 2px 8px;
        border-radius: $border-radius-full;
        display: inline-block;
        margin-bottom: $spacing-sm;
      }

      .featured-comment {
        font-size: $font-size-xs;
        color: $text-light-color;
        line-height: 1.5;
        display: -webkit-box;
        -webkit-line-clamp: 3;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
    }
  }

  .insight-text {
    font-size: $font-size-sm;
    color: $text-color;
    line-height: 1.6;
    background: #F9F6F2;
    padding: $spacing-md;
    border-radius: $border-radius-md;
  }

  .suggestion-list {
    list-style: none;
    padding: 0;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: $spacing-md;

    li {
      font-size: $font-size-sm;
      color: $text-color;
      line-height: 1.5;
      display: flex;
      gap: $spacing-sm;
      align-items: flex-start;

      .suggestion-num {
        width: 20px;
        height: 20px;
        border-radius: 50%;
        background: $primary-color;
        color: $white;
        font-size: $font-size-xs;
        @include flex-center;
        flex-shrink: 0;
        font-weight: 600;
      }
    }
  }

  .chart-card-large {
    background: $white;
    border-radius: $border-radius-xl;
    padding: $spacing-md;
    box-shadow: $shadow-sm;
  }

  .highlights-list {
    display: flex;
    flex-direction: column;
    gap: $spacing-md;

    .highlight-card {
      display: flex;
      align-items: center;
      gap: $spacing-md;
      background: $white;
      border-radius: $border-radius-lg;
      padding: $spacing-md;
      box-shadow: $shadow-sm;

      .highlight-icon {
        width: 52px;
        height: 52px;
        border-radius: $border-radius-xl;
        @include flex-center;
        flex-shrink: 0;

        &.study {
          background: linear-gradient(135deg, #E8F3EC 0%, #D4E9DB 100%);
          color: $primary-color;
        }

        &.sports {
          background: linear-gradient(135deg, #FFF0E5 0%, #FFDBC4 100%);
          color: $secondary-color;
        }

        &.interest {
          background: linear-gradient(135deg, #E8EEF2 0%, #D4DFE7 100%);
          color: #6B8E9F;
        }

        &.mood {
          background: linear-gradient(135deg, #F5EDE7 0%, #E8D8CC 100%);
          color: #9F7F6B;
        }
      }

      .highlight-content {
        flex: 1;

        h4 {
          font-size: $font-size-md;
          font-weight: 600;
          color: $text-color;
          margin-bottom: 4px;
        }

        p {
          font-size: $font-size-sm;
          color: $text-light-color;
          line-height: 1.4;
        }
      }
    }
  }

  .suggestions-card {
    background: linear-gradient(135deg, #F0F7F3 0%, #E8F3EC 100%);
    border-radius: $border-radius-xl;
    padding: $spacing-lg;
    border-left: 4px solid $primary-color;

    .suggestion-item {
      display: flex;
      gap: $spacing-md;
      padding: $spacing-sm 0;

      &:not(:last-child) {
        border-bottom: 1px solid rgba(90, 143, 110, 0.1);
      }

      .suggestion-bullet {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: $primary-color;
        margin-top: 6px;
        flex-shrink: 0;
      }

      p {
        flex: 1;
        font-size: $font-size-sm;
        color: $text-color;
        line-height: 1.6;
      }
    }
  }

  .share-section {
    padding: $spacing-lg 0;
    text-align: center;

    .share-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: $spacing-sm;
      width: 100%;
      max-width: 300px;
      height: 48px;
      background: linear-gradient(135deg, $primary-color 0%, #7AAE8E 100%);
      color: $white;
      border: none;
      border-radius: $border-radius-full;
      font-size: $font-size-md;
      font-weight: 600;
      cursor: pointer;
      box-shadow: 0 6px 16px rgba(90, 143, 110, 0.3);
      transition: transform 0.2s ease;

      &:active {
        transform: scale(0.98);
      }
    }
  }

  .bottom-spacer {
    height: $spacing-xl;
  }
}
</style>
