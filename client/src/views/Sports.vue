<template>
  <div class="page-container">
    <AppHeader title="运动" />
    <div class="page-content">
      <div class="today-card">
        <div class="today-header">
          <div class="today-info">
            <div class="today-label">今日运动</div>
            <div class="today-status" :class="{ checked: statistics.todayChecked }">
              {{ statistics.todayChecked ? '已打卡' : '未打卡' }}
            </div>
          </div>
          <div class="today-duration">
            <span class="duration-num">{{ statistics.todayDuration }}</span>
            <span class="duration-unit">分钟</span>
          </div>
        </div>
        <div class="streak-section">
          <div class="streak-item">
            <div class="streak-icon">🔥</div>
            <div class="streak-info">
              <div class="streak-num">{{ statistics.streakDays }}</div>
              <div class="streak-label">连续打卡</div>
            </div>
          </div>
          <div class="streak-divider"></div>
          <div class="streak-item">
            <div class="streak-icon">📅</div>
            <div class="streak-info">
              <div class="streak-num">{{ statistics.totalDays }}</div>
              <div class="streak-label">累计天数</div>
            </div>
          </div>
          <div class="streak-divider"></div>
          <div class="streak-item">
            <div class="streak-icon">⏱️</div>
            <div class="streak-info">
              <div class="streak-num">{{ statistics.totalDuration }}</div>
              <div class="streak-label">总时长(分)</div>
            </div>
          </div>
        </div>
      </div>

      <div class="section-card">
        <div class="section-header">
          <span class="section-title">本周运动</span>
          <span class="section-sub">本周已运动 {{ statistics.weeklyDays }} 天</span>
        </div>
        <div ref="chartRef" class="week-chart"></div>
      </div>

      <div class="section-card">
        <div class="section-header">
          <span class="section-title">成就徽章</span>
          <span class="section-sub">{{ myAchievements.length }} / {{ achievements.length }}</span>
        </div>
        <div class="achievement-grid">
          <div
            v-for="ach in achievements"
            :key="ach.id"
            class="achievement-item"
            :class="{ unlocked: ach.unlocked }"
            @click="showAchievementDetail(ach)"
          >
            <div class="achievement-icon">
              <van-icon :name="ach.icon" :size="28" />
            </div>
            <div class="achievement-name">{{ ach.name }}</div>
            <div class="achievement-level">
              <span v-for="n in ach.level" :key="n" class="level-star">★</span>
            </div>
          </div>
        </div>
      </div>

      <div class="section-card">
        <div class="section-header">
          <span class="section-title">打卡记录</span>
        </div>
        <div v-if="records.length === 0" class="empty-records">
          <EmptyState icon="fire-o" text="暂无运动记录" />
        </div>
        <div v-else class="record-list">
          <div
            v-for="item in displayRecords"
            :key="item.id"
            class="record-item"
          >
            <div class="record-icon">{{ getTypeIcon(item.type) }}</div>
            <div class="record-info">
              <div class="record-type">{{ item.type }}</div>
              <div class="record-date">
                {{ item.recordDate }}
                <span v-if="item.note" class="record-note">· {{ item.note }}</span>
              </div>
            </div>
            <div class="record-right">
              <div class="record-duration">{{ item.duration }}分钟</div>
              <div v-if="item.count > 0" class="record-count">{{ item.count }}次</div>
            </div>
          </div>
          <div v-if="records.length > 5" class="show-more" @click="showAllRecords = !showAllRecords">
            {{ showAllRecords ? '收起' : `查看全部 ${records.length} 条记录` }}
            <van-icon :name="showAllRecords ? 'arrow-up' : 'arrow-down'" :size="14" />
          </div>
        </div>
      </div>
    </div>

    <div class="fab-btn" @click="goCheckin">
      <van-icon name="plus" :size="24" />
      <span>运动打卡</span>
    </div>

    <van-popup
      v-model:show="showAchPopup"
      :style="{ padding: '32px 24px', textAlign: 'center' }"
      round
      closeable
    >
      <div v-if="currentAch" class="achievement-popup">
        <div class="ach-popup-icon" :class="{ unlocked: currentAch.unlocked }">
          <van-icon :name="currentAch.icon" :size="48" />
        </div>
        <div class="ach-popup-name">{{ currentAch.name }}</div>
        <div class="ach-popup-level">
          <span v-for="n in 5" :key="n" class="level-star" :class="{ active: n <= currentAch.level }">★</span>
        </div>
        <div class="ach-popup-desc">{{ currentAch.description }}</div>
        <div v-if="currentAch.unlocked" class="ach-popup-unlocked">
          🎉 解锁时间：{{ currentAch.unlockedAt }}
        </div>
        <div v-else class="ach-popup-locked">
          🔒 继续努力解锁此成就
        </div>
      </div>
    </van-popup>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, nextTick, watch } from 'vue'
import { useRouter } from 'vue-router'
import * as echarts from 'echarts'
import { AppHeader, EmptyState } from '@/components/common'
import { useSportsStore } from '@/stores'
import type { Achievement } from '@/types'

const router = useRouter()
const sportsStore = useSportsStore()

const chartRef = ref<HTMLElement | null>(null)
let chartInstance: echarts.ECharts | null = null

const showAchPopup = ref(false)
const currentAch = ref<Achievement | null>(null)
const showAllRecords = ref(false)

const records = computed(() => sportsStore.records)
const achievements = computed(() => sportsStore.achievements)
const myAchievements = computed(() => sportsStore.myAchievements)
const statistics = computed(() => sportsStore.statistics)

const displayRecords = computed(() => {
  if (showAllRecords.value) {
    return records.value
  }
  return records.value.slice(0, 5)
})

function getTypeIcon(type: string): string {
  const icons: Record<string, string> = {
    '跑步': '🏃',
    '跳绳': '⏱️',
    '游泳': '🏊',
    '骑行': '🚴',
    '篮球': '🏀',
    '其他': '💪',
  }
  return icons[type] || '💪'
}

function goCheckin() {
  router.push('/sports/checkin')
}

function showAchievementDetail(ach: Achievement) {
  currentAch.value = ach
  showAchPopup.value = true
}

function initChart() {
  if (!chartRef.value) return

  chartInstance = echarts.init(chartRef.value)
  updateChart()
}

function updateChart() {
  if (!chartInstance) return

  const weekDays = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
  const data = statistics.value.weekStats.map(s => s.duration)

  const option = {
    grid: {
      left: 0,
      right: 0,
      top: 20,
      bottom: 0,
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: weekDays,
      axisLine: {
        show: false,
      },
      axisTick: {
        show: false,
      },
      axisLabel: {
        color: '#9AA8A0',
        fontSize: 12,
      },
    },
    yAxis: {
      type: 'value',
      show: false,
    },
    series: [
      {
        type: 'bar',
        data: data,
        barWidth: 24,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#D4895E' },
            { offset: 1, color: '#F0C4A6' },
          ]),
          borderRadius: [6, 6, 0, 0],
        },
        label: {
          show: true,
          position: 'top',
          color: '#D4895E',
          fontSize: 12,
          formatter: (params: any) => {
            return params.value > 0 ? params.value : ''
          },
        },
      },
    ],
  }

  chartInstance.setOption(option)
}

function handleResize() {
  chartInstance?.resize()
}

onMounted(() => {
  if (sportsStore.records.length === 0) {
    sportsStore.initMockData()
  }

  nextTick(() => {
    initChart()
  })

  window.addEventListener('resize', handleResize)
})

watch(
  () => statistics.value.weekStats,
  () => {
    nextTick(() => {
      updateChart()
    })
  },
  { deep: true }
)

onUnmounted(() => {
  chartInstance?.dispose()
  window.removeEventListener('resize', handleResize)
})
</script>

<style lang="scss" scoped>
.page-content {
  padding: $spacing-lg;
  padding-bottom: 100px;
}

.today-card {
  background: linear-gradient(135deg, $secondary-color 0%, #E8A87C 100%);
  border-radius: $border-radius-xl;
  padding: $spacing-xl;
  color: $white;
  margin-bottom: $spacing-lg;
  box-shadow: 0 8px 20px rgba(212, 137, 94, 0.3);

  .today-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: $spacing-xl;

    .today-info {
      .today-label {
        font-size: $font-size-md;
        opacity: 0.9;
        margin-bottom: $spacing-xs;
      }

      .today-status {
        font-size: $font-size-xl;
        font-weight: 700;

        &.checked {
          color: #FFF5E6;
        }
      }
    }

    .today-duration {
      text-align: right;

      .duration-num {
        font-size: 36px;
        font-weight: 700;
        line-height: 1;
      }

      .duration-unit {
        font-size: $font-size-sm;
        opacity: 0.9;
        margin-left: 2px;
      }
    }
  }

  .streak-section {
    display: flex;
    background: rgba(255, 255, 255, 0.2);
    border-radius: $border-radius-lg;
    padding: $spacing-md;

    .streak-item {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;

      .streak-icon {
        font-size: 24px;
        margin-bottom: $spacing-xs;
      }

      .streak-info {
        text-align: center;

        .streak-num {
          font-size: $font-size-lg;
          font-weight: 700;
          line-height: 1.2;
        }

        .streak-label {
          font-size: $font-size-xs;
          opacity: 0.9;
          margin-top: 2px;
        }
      }
    }

    .streak-divider {
      width: 1px;
      background: rgba(255, 255, 255, 0.3);
      margin: 0 $spacing-sm;
    }
  }
}

.section-card {
  @include card;
  margin-bottom: $spacing-lg;

  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: $spacing-md;

    .section-title {
      font-size: $font-size-lg;
      font-weight: 600;
      color: $text-color;
    }

    .section-sub {
      font-size: $font-size-sm;
      color: $secondary-color;
      font-weight: 500;
    }
  }
}

.week-chart {
  width: 100%;
  height: 200px;
}

.achievement-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: $spacing-md;
}

.achievement-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: $spacing-md $spacing-xs;
  border-radius: $border-radius-md;
  background: $background-color;
  cursor: pointer;
  transition: all 0.3s ease;

  &.unlocked {
    background: rgba(212, 137, 94, 0.1);

    .achievement-icon {
      background: $secondary-color;
      color: $white;
    }

    .achievement-name {
      color: $text-color;
    }

    .achievement-level .level-star {
      color: $secondary-color;
    }
  }

  &:not(.unlocked) {
    opacity: 0.5;
    filter: grayscale(100%);
  }

  .achievement-icon {
    width: 48px;
    height: 48px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: $border-color;
    border-radius: $border-radius-full;
    color: $text-light-color;
    margin-bottom: $spacing-xs;
  }

  .achievement-name {
    font-size: $font-size-xs;
    color: $text-light-color;
    margin-bottom: 2px;
    white-space: nowrap;
  }

  .achievement-level {
    display: flex;
    gap: 1px;

    .level-star {
      font-size: 10px;
      color: $border-color;
    }
  }
}

.empty-records {
  padding: $spacing-xl 0;
}

.record-list {
  .record-item {
    display: flex;
    align-items: center;
    padding: $spacing-md 0;
    border-bottom: 1px solid $border-color;

    &:last-child {
      border-bottom: none;
    }

    .record-icon {
      width: 40px;
      height: 40px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(212, 137, 94, 0.1);
      border-radius: $border-radius-md;
      font-size: 20px;
      margin-right: $spacing-md;
    }

    .record-info {
      flex: 1;
      min-width: 0;

      .record-type {
        font-size: $font-size-md;
        font-weight: 500;
        color: $text-color;
        margin-bottom: 2px;
      }

      .record-date {
        font-size: $font-size-sm;
        color: $text-light-color;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;

        .record-note {
          color: $text-muted-color;
        }
      }
    }

    .record-right {
      text-align: right;

      .record-duration {
        font-size: $font-size-md;
        font-weight: 600;
        color: $secondary-color;
      }

      .record-count {
        font-size: $font-size-xs;
        color: $text-light-color;
        margin-top: 2px;
      }
    }
  }

  .show-more {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: $spacing-xs;
    padding: $spacing-md 0 0;
    font-size: $font-size-sm;
    color: $secondary-color;
    cursor: pointer;
  }
}

.fab-btn {
  position: fixed;
  bottom: calc(#{$tabbar-height} + #{$safe-area-bottom} + #{$spacing-lg});
  right: $spacing-lg;
  display: flex;
  align-items: center;
  gap: $spacing-sm;
  padding: $spacing-md $spacing-lg;
  background: $secondary-color;
  color: $white;
  border-radius: $border-radius-full;
  box-shadow: 0 4px 16px rgba(212, 137, 94, 0.4);
  font-size: $font-size-md;
  font-weight: 500;
  cursor: pointer;
  z-index: 100;
  transition: all 0.3s ease;

  &:active {
    transform: scale(0.95);
  }
}

.achievement-popup {
  .ach-popup-icon {
    width: 80px;
    height: 80px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: $border-color;
    border-radius: $border-radius-full;
    color: $text-light-color;
    margin: 0 auto $spacing-lg;

    &.unlocked {
      background: rgba(212, 137, 94, 0.1);
      color: $secondary-color;
    }
  }

  .ach-popup-name {
    font-size: $font-size-xl;
    font-weight: 700;
    color: $text-color;
    margin-bottom: $spacing-sm;
  }

  .ach-popup-level {
    display: flex;
    justify-content: center;
    gap: 4px;
    margin-bottom: $spacing-md;

    .level-star {
      font-size: 16px;
      color: $border-color;

      &.active {
        color: $secondary-color;
      }
    }
  }

  .ach-popup-desc {
    font-size: $font-size-md;
    color: $text-light-color;
    margin-bottom: $spacing-lg;
  }

  .ach-popup-unlocked {
    font-size: $font-size-sm;
    color: $secondary-color;
    background: rgba(212, 137, 94, 0.1);
    padding: $spacing-sm $spacing-md;
    border-radius: $border-radius-md;
    display: inline-block;
  }

  .ach-popup-locked {
    font-size: $font-size-sm;
    color: $text-muted-color;
  }
}
</style>
