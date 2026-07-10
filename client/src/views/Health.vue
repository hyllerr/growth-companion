<template>
  <div class="page-container health-page">
    <AppHeader title="体检体测" back-path="/home" />

    <div class="page-content">
      <!-- 最新体检数据概览 -->
      <div v-if="latest" class="latest-card">
        <div class="latest-header">
          <span class="latest-badge">最新数据</span>
          <span class="latest-date">{{ latest.recordDate }} · {{ latest.grade }}</span>
        </div>
        <div class="latest-grid">
          <div class="latest-item">
            <div class="latest-icon">
              <van-icon name="smile-o" :size="22" />
            </div>
            <div class="latest-data">
              <span class="latest-value">{{ latest.height }}<small>cm</small></span>
              <span class="latest-label">身高</span>
            </div>
          </div>
          <div class="latest-item">
            <div class="latest-icon">
              <van-icon name="balance-o" :size="22" />
            </div>
            <div class="latest-data">
              <span class="latest-value">{{ latest.weight }}<small>kg</small></span>
              <span class="latest-label">体重</span>
            </div>
          </div>
          <div class="latest-item">
            <div class="latest-icon">
              <van-icon name="chart-o" :size="22" />
            </div>
            <div class="latest-data">
              <span class="latest-value">{{ latest.bmi }}</span>
              <span class="latest-label">BMI</span>
            </div>
          </div>
          <div class="latest-item">
            <div class="latest-icon">
              <van-icon name="eye-o" :size="22" />
            </div>
            <div class="latest-data">
              <span class="latest-value">{{ latest.visionLeft }}<small>/</small>{{ latest.visionRight }}</span>
              <span class="latest-label">视力</span>
            </div>
          </div>
        </div>
        <div v-if="growthRate" class="growth-tips">
          <van-icon name="info-o" :size="14" />
          <span>相比上次体检，身高{{ growthRate.height > 0 ? '+' : '' }}{{ growthRate.height }}cm，体重{{ growthRate.weight > 0 ? '+' : '' }}{{ growthRate.weight }}kg</span>
        </div>
      </div>

      <!-- 生长曲线 -->
      <div class="section">
        <div class="section-header">
          <h3>生长曲线</h3>
          <span class="section-tag">追踪发育</span>
        </div>
        <div class="chart-tabs">
          <div
            v-for="tab in chartTabs"
            :key="tab.key"
            :class="['chart-tab', { active: activeChart === tab.key }]"
            @click="activeChart = tab.key"
          >
            {{ tab.label }}
          </div>
        </div>
        <div class="chart-card">
          <div ref="growthChartEl" class="chart-container"></div>
        </div>
        <div v-if="growthInsight" class="insight-card">
          <van-icon name="bulb-o" :size="18" />
          <span>{{ growthInsight }}</span>
        </div>
      </div>

      <!-- 体测成绩 -->
      <div class="section" v-if="latestFitness">
        <div class="section-header">
          <h3>最新体测成绩</h3>
          <span class="section-tag">{{ latestFitness.recordDate }}</span>
        </div>
        <div class="fitness-list">
          <div
            v-for="item in latestFitness.fitnessItems"
            :key="item.item"
            class="fitness-item"
          >
            <div class="fitness-icon">
              <van-icon :name="FITNESS_CONFIG[item.item].icon" :size="20" />
            </div>
            <div class="fitness-info">
              <span class="fitness-name">{{ FITNESS_CONFIG[item.item].label }}</span>
              <div class="fitness-bar-bg">
                <div class="fitness-bar" :style="{ width: `${item.score || 80}%`, background: getLevelColor(item.level) }" />
              </div>
            </div>
            <div class="fitness-score">
              <span class="fitness-value">{{ item.value }}{{ item.unit }}</span>
              <span class="fitness-level" :style="{ color: getLevelColor(item.level) }">{{ getLevelText(item.level) }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 体检记录列表 -->
      <div class="section">
        <div class="section-header">
          <h3>历史记录</h3>
          <span class="more" @click="showRecordPicker = true">筛选 ></span>
        </div>
        <van-cell-group inset>
          <van-cell
            v-for="r in displayRecords"
            :key="r.id"
            :title="r.recordDate"
            :label="r.grade"
            is-link
            @click="goToDetail(r.id)"
          >
            <template #value>
              <div class="record-value">
                <span v-if="r.type === 'checkup'" class="record-tag checkup">体检</span>
                <span v-else class="record-tag fitness">体测</span>
                <span v-if="r.height" class="record-data">{{ r.height }}cm</span>
              </div>
            </template>
          </van-cell>
        </van-cell-group>
        <div v-if="displayRecords.length === 0" class="empty-wrap">
          <EmptyState icon="shield-o" text="暂无体检体测记录" />
        </div>
      </div>
    </div>

    <!-- 录入按钮 -->
    <van-button
      class="add-btn"
      type="primary"
      round
      icon="plus"
      block
      @click="goTo('/health/record')"
    >
      录入体检/体测数据
    </van-button>

    <!-- 筛选弹窗 -->
    <van-action-sheet
      v-model:show="showRecordPicker"
      :actions="recordActions"
      @select="onSelectFilter"
      cancel-text="取消"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick, watch } from 'vue'
import { useRouter } from 'vue-router'
import * as echarts from 'echarts'
import { AppHeader, EmptyState } from '@/components/common'
import { useHealthStore, FITNESS_CONFIG } from '@/stores/health'
import type { HealthRecord } from '@/types'

const router = useRouter()
const healthStore = useHealthStore()

const growthChartEl = ref<HTMLElement | null>(null)
let growthChartInstance: echarts.ECharts | null = null
const activeChart = ref<'height' | 'weight' | 'bmi'>('height')
const showRecordPicker = ref(false)
const recordFilter = ref<'all' | 'checkup' | 'fitness'>('all')

const latest = computed(() => healthStore.latestRecord)
const statistics = computed(() => healthStore.statistics)
const latestFitness = computed(() => healthStore.fitnessRecords[0])

const growthRate = computed(() => {
  const list = healthStore.checkupRecords
  if (list.length < 2) return null
  const curr = list[0]
  const prev = list[1]
  return {
    height: (curr.height || 0) - (prev.height || 0),
    weight: (curr.weight || 0) - (prev.weight || 0),
  }
})

const growthInsight = computed(() => {
  const rate = growthRate.value
  if (!rate) return '记录体检数据，AI将为你分析生长发育趋势。'
  if (rate.height >= 3) return '孩子的身高增长非常理想，继续保持均衡营养和充足睡眠！'
  if (rate.height >= 1) return '身高稳步增长中，发育情况良好。'
  if (rate.height <= -1) return '身高变化较小，可以适当增加运动量和蛋白质摄入。'
  return '体重变化平稳，注意保持营养均衡。'
})

const chartTabs = [
  { key: 'height' as const, label: '身高' },
  { key: 'weight' as const, label: '体重' },
  { key: 'bmi' as const, label: 'BMI' },
]

const recordActions = [
  { name: '全部记录', value: 'all' },
  { name: '体检记录', value: 'checkup' },
  { name: '体测记录', value: 'fitness' },
]

const displayRecords = computed<HealthRecord[]>(() => {
  if (recordFilter.value === 'checkup') return healthStore.checkupRecords
  if (recordFilter.value === 'fitness') return healthStore.fitnessRecords
  return healthStore.records
})

function getLevelColor(level?: string) {
  switch (level) {
    case 'excellent': return '#5A8F6E'
    case 'good': return '#6B8EAF'
    case 'pass': return '#B89B72'
    case 'fail': return '#D4895E'
    default: return '#9AA8A0'
  }
}

function getLevelText(level?: string) {
  switch (level) {
    case 'excellent': return '优秀'
    case 'good': return '良好'
    case 'pass': return '及格'
    case 'fail': return '待提高'
    default: return '-'
  }
}

function onSelectFilter(action: { name: string; value: string }) {
  recordFilter.value = action.value as 'all' | 'checkup' | 'fitness'
  showRecordPicker.value = false
}

function goTo(path: string) {
  router.push(path)
}

function goToDetail(id: string) {
  router.push(`/health/${id}`)
}

function initGrowthChart() {
  if (!growthChartEl.value) return
  if (growthChartInstance) growthChartInstance.dispose()
  growthChartInstance = echarts.init(growthChartEl.value)

  const stats = statistics.value
  let data: { date: string; value: number }[] = []
  let title = ''
  let unit = ''

  switch (activeChart.value) {
    case 'height':
      data = stats.heightTrend
      title = '身高'
      unit = 'cm'
      break
    case 'weight':
      data = stats.weightTrend
      title = '体重'
      unit = 'kg'
      break
    case 'bmi':
      data = stats.bmiTrend
      title = 'BMI'
      unit = ''
      break
  }

  if (data.length === 0) {
    growthChartInstance.setOption({
      title: { text: '暂无数据', left: 'center', top: 'center', textStyle: { color: '#9AA8A0', fontSize: 14 } },
    })
    return
  }

  const option = {
    grid: { left: '3%', right: '4%', bottom: '3%', top: '12%', containLabel: true },
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(255,255,255,0.95)',
      borderColor: '#E5E2DC',
      borderWidth: 1,
      textStyle: { color: '#2C3E33', fontSize: 12 },
      formatter: (params: any) => {
        const d = params[0]
        return `${d.name}<br/>${title}：<b>${d.value}${unit}</b>`
      },
    },
    xAxis: {
      type: 'category',
      data: data.map((d) => d.date.slice(5)),
      axisLine: { lineStyle: { color: '#E5E2DC' } },
      axisLabel: { color: '#6B7B70', fontSize: 11 },
      axisTick: { show: false },
    },
    yAxis: {
      type: 'value',
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: '#6B7B70', fontSize: 11 },
      splitLine: { lineStyle: { color: '#E5E2DC', type: 'dashed' } },
    },
    series: [
      {
        type: 'line',
        data: data.map((d) => d.value),
        smooth: true,
        symbol: 'circle',
        symbolSize: 8,
        lineStyle: {
          width: 3,
          color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
            { offset: 0, color: '#6B8EAF' },
            { offset: 1, color: '#8BAFC0' },
          ]),
        },
        itemStyle: {
          color: '#6B8EAF',
          borderColor: '#FFFFFF',
          borderWidth: 2,
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(107, 142, 175, 0.25)' },
            { offset: 1, color: 'rgba(107, 142, 175, 0.02)' },
          ]),
        },
      },
    ],
  }
  growthChartInstance.setOption(option)
}

function resizeChart() {
  growthChartInstance?.resize()
}

watch(activeChart, () => {
  nextTick(() => initGrowthChart())
})

onMounted(() => {
  healthStore.initMockData()
  nextTick(() => {
    initGrowthChart()
    window.addEventListener('resize', resizeChart)
  })
})
</script>

<style lang="scss" scoped>
.health-page {
  background: $background-color;
  min-height: 100vh;
  padding-bottom: calc(80px + #{$safe-area-bottom});
}

.page-content {
  padding: $spacing-lg;
}

.latest-card {
  background: $white;
  border-radius: $border-radius-xl;
  padding: $spacing-lg;
  box-shadow: $shadow-sm;
  margin-bottom: $spacing-lg;

  .latest-header {
    display: flex;
    align-items: center;
    gap: $spacing-sm;
    margin-bottom: $spacing-md;

    .latest-badge {
      font-size: $font-size-xs;
      color: $white;
      background: linear-gradient(135deg, #6B8EAF, #8BAFC0);
      padding: 3px 10px;
      border-radius: $border-radius-full;
      font-weight: 500;
    }

    .latest-date {
      font-size: $font-size-sm;
      color: $text-light-color;
    }
  }

  .latest-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: $spacing-md;
    margin-bottom: $spacing-md;

    .latest-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: $spacing-xs;

      .latest-icon {
        width: 44px;
        height: 44px;
        border-radius: $border-radius-lg;
        background: rgba(107, 142, 175, 0.1);
        @include flex-center;
        color: #6B8EAF;
      }

      .latest-data {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 2px;

        .latest-value {
          font-size: $font-size-xl;
          font-weight: 700;
          color: $text-color;

          small {
            font-size: $font-size-xs;
            font-weight: 400;
            color: $text-light-color;
            margin-left: 2px;
          }
        }

        .latest-label {
          font-size: $font-size-xs;
          color: $text-light-color;
        }
      }
    }
  }

  .growth-tips {
    display: flex;
    align-items: center;
    gap: $spacing-xs;
    padding: $spacing-sm $spacing-md;
    background: rgba(107, 142, 175, 0.08);
    border-radius: $border-radius-lg;
    font-size: $font-size-sm;
    color: #6B8EAF;
  }
}

.section {
  margin-bottom: $spacing-lg;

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
      color: #6B8EAF;
      background: rgba(107, 142, 175, 0.1);
      padding: 4px 10px;
      border-radius: $border-radius-full;
    }

    .more {
      font-size: $font-size-sm;
      color: $text-light-color;
    }
  }
}

.chart-tabs {
  display: flex;
  gap: $spacing-sm;
  margin-bottom: $spacing-md;

  .chart-tab {
    flex: 1;
    text-align: center;
    padding: $spacing-sm 0;
    border-radius: $border-radius-lg;
    font-size: $font-size-sm;
    color: $text-light-color;
    background: $white;
    border: 1px solid $border-color;
    transition: all 0.2s;

    &.active {
      color: $white;
      background: linear-gradient(135deg, #6B8EAF, #8BAFC0);
      border-color: transparent;
      font-weight: 600;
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

.insight-card {
  display: flex;
  align-items: flex-start;
  gap: $spacing-sm;
  margin-top: $spacing-md;
  padding: $spacing-md;
  background: rgba(107, 142, 175, 0.08);
  border-radius: $border-radius-lg;
  font-size: $font-size-sm;
  color: #6B8EAF;
  line-height: 1.6;
}

.fitness-list {
  background: $white;
  border-radius: $border-radius-xl;
  padding: $spacing-md;
  box-shadow: $shadow-sm;

  .fitness-item {
    display: flex;
    align-items: center;
    gap: $spacing-md;
    padding: $spacing-sm 0;
    border-bottom: 1px solid $border-color;

    &:last-child {
      border-bottom: none;
    }

    .fitness-icon {
      width: 40px;
      height: 40px;
      border-radius: $border-radius-lg;
      background: rgba(107, 142, 175, 0.1);
      @include flex-center;
      color: #6B8EAF;
      flex-shrink: 0;
    }

    .fitness-info {
      flex: 1;
      min-width: 0;

      .fitness-name {
        font-size: $font-size-sm;
        color: $text-color;
        font-weight: 500;
        display: block;
        margin-bottom: 4px;
      }

      .fitness-bar-bg {
        height: 6px;
        background: #E5E2DC;
        border-radius: 3px;
        overflow: hidden;

        .fitness-bar {
          height: 100%;
          border-radius: 3px;
          transition: width 0.5s ease;
        }
      }
    }

    .fitness-score {
      text-align: right;
      flex-shrink: 0;

      .fitness-value {
        display: block;
        font-size: $font-size-md;
        font-weight: 600;
        color: $text-color;
      }

      .fitness-level {
        font-size: $font-size-xs;
        margin-top: 2px;
      }
    }
  }
}

.record-value {
  display: flex;
  align-items: center;
  gap: $spacing-xs;

  .record-tag {
    font-size: $font-size-xs;
    padding: 2px 8px;
    border-radius: $border-radius-full;
    font-weight: 500;

    &.checkup {
      color: #6B8EAF;
      background: rgba(107, 142, 175, 0.1);
    }

    &.fitness {
      color: #B89B72;
      background: rgba(184, 155, 114, 0.1);
    }
  }

  .record-data {
    font-size: $font-size-sm;
    color: $text-light-color;
  }
}

.empty-wrap {
  padding: $spacing-xl 0;
}

.add-btn {
  position: fixed;
  bottom: calc(#{$safe-area-bottom} + #{$spacing-lg});
  left: $spacing-lg;
  right: $spacing-lg;
}
</style>
