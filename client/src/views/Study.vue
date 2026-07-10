<template>
  <div class="page-container">
    <AppHeader title="智能错题本" />
    <div class="page-content">
      <div class="stats-card">
        <div class="stats-item">
          <span class="stats-value">{{ statistics.totalCount }}</span>
          <span class="stats-label">总错题</span>
        </div>
        <div class="stats-divider"></div>
        <div class="stats-item">
          <span class="stats-value mastered">{{ statistics.masteredCount }}</span>
          <span class="stats-label">已掌握</span>
        </div>
        <div class="stats-divider"></div>
        <div class="stats-item">
          <span class="stats-value review">{{ statistics.reviewCount }}</span>
          <span class="stats-label">待复习</span>
        </div>
      </div>

      <div class="section-header">
        <span class="section-title">学科筛选</span>
      </div>
      <div class="subject-tabs">
        <div
          v-for="subject in subjects"
          :key="subject"
          class="subject-tab"
          :class="{ active: currentSubject === subject }"
          @click="currentSubject = subject"
        >
          {{ subject }}
        </div>
      </div>

      <div class="section-header">
        <span class="section-title">知识点掌握</span>
      </div>
      <div class="heatmap-card">
        <div ref="heatmapRef" class="heatmap-chart"></div>
      </div>

      <div class="section-header">
        <span class="section-title">错题列表</span>
        <span class="section-count">共 {{ filteredRecords.length }} 道</span>
      </div>
      <div v-if="filteredRecords.length === 0" class="empty-wrap">
        <EmptyState icon="book-o" text="暂无错题记录" />
      </div>
      <div v-else class="question-list">
        <div
          v-for="item in filteredRecords"
          :key="item.id"
          class="question-card"
          @click="goToDetail(item.id)"
        >
          <div class="question-img-wrap">
            <img :src="item.imageUrl" class="question-img" alt="错题图片" />
            <div v-if="item.mastered" class="mastered-tag">已掌握</div>
          </div>
          <div class="question-info">
            <div class="question-subject">
              <span class="subject-tag">{{ item.subject }}</span>
              <span class="question-date">{{ item.createdAt }}</span>
            </div>
            <div class="question-text">{{ item.questionText }}</div>
            <div class="knowledge-tags">
              <span
                v-for="kp in item.knowledgePoints?.slice(0, 3)"
                :key="kp"
                class="kp-tag"
              >
                {{ kp }}
              </span>
            </div>
          </div>
          <van-icon name="arrow" class="arrow-icon" />
        </div>
      </div>
    </div>

    <van-button
      class="fab-btn"
      type="primary"
      round
      icon="photograph"
      @click="goToUpload"
    >
      上传错题
    </van-button>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick, watch } from 'vue'
import { useRouter } from 'vue-router'
import * as echarts from 'echarts'
import { AppHeader, EmptyState } from '@/components/common'
import { useStudyStore } from '@/stores'

const router = useRouter()
const studyStore = useStudyStore()

const heatmapRef = ref<HTMLDivElement | null>(null)
const currentSubject = ref('全部')
let chartInstance: echarts.ECharts | null = null

const statistics = computed(() => studyStore.statistics)
const subjects = computed(() => studyStore.subjects)
const knowledgePoints = computed(() => studyStore.knowledgePoints)

const filteredRecords = computed(() => {
  if (currentSubject.value === '全部') {
    return studyStore.records
  }
  return studyStore.records.filter((r) => r.subject === currentSubject.value)
})

function initChart() {
  if (!heatmapRef.value) return

  if (!chartInstance) {
    chartInstance = echarts.init(heatmapRef.value)
  }

  const data = knowledgePoints.value.map((kp) => ({
    name: kp.name,
    value: Math.round(kp.masteryRate * 100),
    subject: kp.subject,
  }))

  const option: echarts.EChartsOption = {
    grid: {
      left: 20,
      right: 20,
      top: 20,
      bottom: 20,
      containLabel: true,
    },
    tooltip: {
      trigger: 'item',
      formatter: (params: any) => {
        return `${params.data.name}<br/>掌握率: ${params.data.value}%`
      },
    },
    series: [
      {
        type: 'treemap',
        width: '100%',
        height: '100%',
        roam: false,
        nodeClick: false,
        breadcrumb: { show: false },
        label: {
          show: true,
          position: 'inside',
          fontSize: 12,
          color: '#fff',
          formatter: '{b}\n{c}%',
        },
        itemStyle: {
          borderColor: '#fff',
          borderWidth: 2,
          gapWidth: 2,
        },
        levels: [
          {
            itemStyle: {
              borderWidth: 0,
              gapWidth: 5,
            },
          },
        ],
        data: data.map((item) => ({
          name: item.name,
          value: item.value,
          itemStyle: {
            color: getColorByRate(item.value),
          },
        })),
      },
    ],
  }

  chartInstance.setOption(option)
}

function getColorByRate(rate: number): string {
  if (rate >= 80) return '#52c41a'
  if (rate >= 60) return '#5A8F6E'
  if (rate >= 40) return '#faad14'
  return '#ff4d4f'
}

function goToUpload() {
  router.push('/study/upload')
}

function goToDetail(id: string) {
  router.push(`/study/${id}`)
}

onMounted(() => {
  studyStore.fetchRecords()
  studyStore.fetchKnowledgePoints()
  nextTick(() => {
    studyStore.fetchStatistics()
    setTimeout(() => {
      initChart()
    }, 300)
  })
})

watch(
  () => studyStore.knowledgePoints,
  () => {
    nextTick(() => {
      initChart()
    })
  },
  { deep: true }
)

window.addEventListener('resize', () => {
  chartInstance?.resize()
})
</script>

<style lang="scss" scoped>
.page-content {
  padding: $spacing-md;
  padding-bottom: calc(#{$tabbar-height} + #{$safe-area-bottom} + #{$spacing-xxl});
}

.stats-card {
  @include card;
  display: flex;
  align-items: center;
  padding: $spacing-xl $spacing-lg;
  margin-bottom: $spacing-lg;

  .stats-item {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;

    .stats-value {
      font-size: $font-size-xxl;
      font-weight: 700;
      color: $primary-color;

      &.mastered {
        color: $success-color;
      }

      &.review {
        color: $warning-color;
      }
    }
    .stats-label {
      font-size: $font-size-sm;
      color: $text-light-color;
      margin-top: $spacing-xs;
    }
  }

  .stats-divider {
    width: 1px;
    height: 40px;
    background: $border-color;
  }
}

.section-header {
  @include flex-between;
  margin: $spacing-lg 0 $spacing-md;

  .section-title {
    font-size: $font-size-lg;
    font-weight: 600;
    color: $text-color;
  }

  .section-count {
    font-size: $font-size-sm;
    color: $text-muted-color;
  }
}

.subject-tabs {
  display: flex;
  gap: $spacing-sm;
  overflow-x: auto;
  padding-bottom: $spacing-xs;
  margin-bottom: $spacing-xs;

  .subject-tab {
    flex-shrink: 0;
    padding: $spacing-sm $spacing-lg;
    background: $white;
    border-radius: $border-radius-full;
    font-size: $font-size-sm;
    color: $text-light-color;
    @include tap-scale;

    &.active {
      background: $primary-color;
      color: $white;
    }
  }
}

.heatmap-card {
  @include card;
  padding: $spacing-md;
  margin-bottom: $spacing-md;

  .heatmap-chart {
    width: 100%;
    height: 200px;
  }
}

.empty-wrap {
  padding: $spacing-xxl 0;
}

.question-list {
  display: flex;
  flex-direction: column;
  gap: $spacing-md;
}

.question-card {
  @include card;
  display: flex;
  padding: $spacing-md;
  gap: $spacing-md;
  @include tap-scale;

  .question-img-wrap {
    position: relative;
    width: 100px;
    height: 100px;
    flex-shrink: 0;
    border-radius: $border-radius-md;
    overflow: hidden;

    .question-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .mastered-tag {
      position: absolute;
      top: 4px;
      left: 4px;
      padding: 2px 6px;
      background: $success-color;
      color: $white;
      font-size: $font-size-xs;
      border-radius: $border-radius-sm;
    }
  }

  .question-info {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-width: 0;

    .question-subject {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: $spacing-xs;

      .subject-tag {
        padding: 2px 8px;
        background: rgba($primary-color, 0.1);
        color: $primary-color;
        font-size: $font-size-xs;
        border-radius: $border-radius-sm;
      }

      .question-date {
        font-size: $font-size-xs;
        color: $text-muted-color;
      }
    }

    .question-text {
      font-size: $font-size-sm;
      color: $text-color;
      line-height: 1.5;
      @include text-ellipsis-multi(2);
      margin-bottom: $spacing-xs;
    }

    .knowledge-tags {
      display: flex;
      flex-wrap: wrap;
      gap: $spacing-xs;
      margin-top: auto;

      .kp-tag {
        padding: 2px 6px;
        background: $background-color;
        color: $text-light-color;
        font-size: $font-size-xs;
        border-radius: $border-radius-sm;
      }
    }
  }

  .arrow-icon {
    color: $text-muted-color;
    align-self: center;
  }
}

.fab-btn {
  position: fixed;
  bottom: calc(#{$tabbar-height} + #{$safe-area-bottom} + #{$spacing-lg});
  right: $spacing-lg;
  height: 48px;
  padding: 0 $spacing-xl;
  box-shadow: $shadow-lg;
}
</style>
