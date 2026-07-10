<template>
  <div class="page-container detail-page">
    <AppHeader :title="detailTitle" back-path="/health" />

    <div v-if="record" class="page-content">
      <!-- 头部信息 -->
      <div class="detail-header">
        <div class="detail-type-tag" :class="record.type">
          {{ record.type === 'checkup' ? '体检记录' : '体测记录' }}
        </div>
        <h2 class="detail-date">{{ record.recordDate }}</h2>
        <p v-if="record.grade" class="detail-grade">{{ record.grade }}</p>
      </div>

      <!-- 基础数据 -->
      <div class="data-grid">
        <div class="data-item" v-if="record.height">
          <van-icon name="smile-o" :size="20" />
          <span class="data-label">身高</span>
          <span class="data-value">{{ record.height }} <small>cm</small></span>
        </div>
        <div class="data-item" v-if="record.weight">
          <van-icon name="balance-o" :size="20" />
          <span class="data-label">体重</span>
          <span class="data-value">{{ record.weight }} <small>kg</small></span>
        </div>
        <div class="data-item" v-if="record.bmi">
          <van-icon name="chart-o" :size="20" />
          <span class="data-label">BMI</span>
          <span class="data-value">{{ record.bmi }}</span>
        </div>
        <div class="data-item" v-if="record.visionLeft || record.visionRight">
          <van-icon name="eye-o" :size="20" />
          <span class="data-label">视力</span>
          <span class="data-value">{{ record.visionLeft }} / {{ record.visionRight }}</span>
        </div>
        <div class="data-item" v-if="record.dental">
          <van-icon name="cluster-o" :size="20" />
          <span class="data-label">牙齿</span>
          <span class="data-value">{{ record.dental }}</span>
        </div>
        <div class="data-item" v-if="record.hearing">
          <van-icon name="volume-o" :size="20" />
          <span class="data-label">听力</span>
          <span class="data-value">{{ record.hearing }}</span>
        </div>
      </div>

      <!-- 体测项目详情 -->
      <div v-if="record.fitnessItems && record.fitnessItems.length > 0" class="fitness-detail">
        <h3 class="detail-section-title">体测成绩详情</h3>
        <div class="fitness-detail-list">
          <div
            v-for="item in record.fitnessItems"
            :key="item.item"
            class="fitness-detail-item"
            :class="item.level"
          >
            <div class="fitness-detail-top">
              <div class="fitness-detail-name">
                <van-icon :name="FITNESS_CONFIG[item.item].icon" :size="18" />
                <span>{{ FITNESS_CONFIG[item.item].label }}</span>
              </div>
              <span class="fitness-detail-value">{{ item.value }} {{ item.unit }}</span>
            </div>
            <div class="fitness-detail-bottom">
              <div class="fitness-detail-bar-bg">
                <div
                  class="fitness-detail-bar"
                  :style="{ width: `${item.score || 80}%` }"
                />
              </div>
              <span class="fitness-detail-level">{{ getLevelText(item.level) }}</span>
              <span v-if="item.score" class="fitness-detail-score">{{ item.score }}分</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 医生建议 -->
      <div v-if="record.doctorNotes" class="doctor-section">
        <h3 class="detail-section-title">
          <van-icon name="records-o" :size="18" />
          医生建议
        </h3>
        <div class="doctor-card">
          <p>{{ record.doctorNotes }}</p>
        </div>
      </div>

      <!-- 对比上次 -->
      <div v-if="comparison" class="comparison-section">
        <h3 class="detail-section-title">与上次对比</h3>
        <div class="comparison-card">
          <div class="comparison-row" v-if="comparison.height !== undefined">
            <span>身高</span>
            <span :class="comparison.height > 0 ? 'up' : comparison.height < 0 ? 'down' : 'same'">
              {{ comparison.height > 0 ? '+' : '' }}{{ comparison.height }}cm
            </span>
          </div>
          <div class="comparison-row" v-if="comparison.weight !== undefined">
            <span>体重</span>
            <span :class="comparison.weight > 0 ? 'up' : comparison.weight < 0 ? 'down' : 'same'">
              {{ comparison.weight > 0 ? '+' : '' }}{{ comparison.weight }}kg
            </span>
          </div>
          <div class="comparison-row" v-if="comparison.bmi !== undefined">
            <span>BMI</span>
            <span :class="comparison.bmi > 0 ? 'up' : comparison.bmi < 0 ? 'down' : 'same'">
              {{ comparison.bmi > 0 ? '+' : '' }}{{ comparison.bmi }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="page-content empty-wrap">
      <EmptyState icon="search" text="记录不存在" />
    </div>

    <!-- 底部操作 -->
    <div v-if="record" class="detail-actions">
      <van-button round block type="danger" plain size="small" @click="onDelete">
        删除此记录
      </van-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { showConfirmDialog, showToast } from 'vant'
import { AppHeader, EmptyState } from '@/components/common'
import { useHealthStore, FITNESS_CONFIG } from '@/stores/health'

const route = useRoute()
const router = useRouter()
const healthStore = useHealthStore()

const recordId = computed(() => route.params.id as string)
const record = computed(() => healthStore.getRecordById(recordId.value))

const detailTitle = computed(() => {
  if (!record.value) return '详情'
  return record.value.type === 'checkup' ? '体检详情' : '体测详情'
})

const comparison = computed(() => {
  if (!record.value) return null
  const list = healthStore.checkupRecords
  const idx = list.findIndex((r) => r.id === recordId.value)
  if (idx < 0 || idx >= list.length - 1) return null
  const prev = list[idx + 1]
  return {
    height: record.value.height && prev.height ? Math.round(((record.value.height - prev.height) + Number.EPSILON) * 10) / 10 : undefined,
    weight: record.value.weight && prev.weight ? Math.round(((record.value.weight - prev.weight) + Number.EPSILON) * 10) / 10 : undefined,
    bmi: record.value.bmi && prev.bmi ? Math.round(((record.value.bmi - prev.bmi) + Number.EPSILON) * 10) / 10 : undefined,
  }
})

function getLevelText(level?: string) {
  switch (level) {
    case 'excellent': return '优秀'
    case 'good': return '良好'
    case 'pass': return '及格'
    case 'fail': return '待提高'
    default: return '-'
  }
}

function onDelete() {
  showConfirmDialog({
    title: '确认删除',
    message: '删除后无法恢复，是否继续？',
  }).then(() => {
    healthStore.deleteRecord(recordId.value)
    showToast('已删除')
    router.push('/health')
  }).catch(() => {})
}
</script>

<style lang="scss" scoped>
.detail-page {
  background: $background-color;
  min-height: 100vh;
  padding-bottom: calc(80px + #{$safe-area-bottom});
}

.page-content {
  padding: $spacing-lg;
}

.detail-header {
  text-align: center;
  margin-bottom: $spacing-xl;

  .detail-type-tag {
    display: inline-block;
    font-size: $font-size-xs;
    padding: 4px 12px;
    border-radius: $border-radius-full;
    margin-bottom: $spacing-sm;

    &.checkup {
      color: #6B8EAF;
      background: rgba(107, 142, 175, 0.1);
    }

    &.fitness {
      color: #B89B72;
      background: rgba(184, 155, 114, 0.1);
    }
  }

  .detail-date {
    font-size: 22px;
    font-weight: 700;
    color: $text-color;
    margin-bottom: $spacing-xs;
  }

  .detail-grade {
    font-size: $font-size-sm;
    color: $text-light-color;
  }
}

.data-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: $spacing-md;
  margin-bottom: $spacing-xl;

  .data-item {
    background: $white;
    border-radius: $border-radius-xl;
    padding: $spacing-lg;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: $spacing-xs;
    box-shadow: $shadow-sm;

    .van-icon {
      color: #6B8EAF;
    }

    .data-label {
      font-size: $font-size-xs;
      color: $text-light-color;
    }

    .data-value {
      font-size: $font-size-xl;
      font-weight: 700;
      color: $text-color;

      small {
        font-size: $font-size-xs;
        font-weight: 400;
        color: $text-light-color;
      }
    }
  }
}

.detail-section-title {
  font-size: $font-size-md;
  font-weight: 600;
  color: $text-color;
  margin-bottom: $spacing-md;
  display: flex;
  align-items: center;
  gap: $spacing-xs;
}

.fitness-detail {
  margin-bottom: $spacing-xl;

  .fitness-detail-list {
    background: $white;
    border-radius: $border-radius-xl;
    padding: $spacing-md;
    box-shadow: $shadow-sm;
  }

  .fitness-detail-item {
    padding: $spacing-md;
    border-bottom: 1px solid $border-color;

    &:last-child {
      border-bottom: none;
    }

    &.excellent {
      border-left: 3px solid #5A8F6E;
    }

    &.good {
      border-left: 3px solid #6B8EAF;
    }

    &.pass {
      border-left: 3px solid #B89B72;
    }

    &.fail {
      border-left: 3px solid #D4895E;
    }

    .fitness-detail-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: $spacing-sm;

      .fitness-detail-name {
        display: flex;
        align-items: center;
        gap: $spacing-xs;
        font-size: $font-size-sm;
        color: $text-color;
        font-weight: 500;

        .van-icon {
          color: #6B8EAF;
        }
      }

      .fitness-detail-value {
        font-size: $font-size-lg;
        font-weight: 700;
        color: $text-color;
      }
    }

    .fitness-detail-bottom {
      display: flex;
      align-items: center;
      gap: $spacing-sm;

      .fitness-detail-bar-bg {
        flex: 1;
        height: 6px;
        background: #E5E2DC;
        border-radius: 3px;
        overflow: hidden;

        .fitness-detail-bar {
          height: 100%;
          background: linear-gradient(90deg, #6B8EAF, #8BAFC0);
          border-radius: 3px;
        }
      }

      .fitness-detail-level {
        font-size: $font-size-xs;
        font-weight: 500;
        flex-shrink: 0;
      }

      .fitness-detail-score {
        font-size: $font-size-xs;
        color: $text-light-color;
        flex-shrink: 0;
      }
    }
  }
}

.doctor-section {
  margin-bottom: $spacing-xl;

  .doctor-card {
    background: $white;
    border-radius: $border-radius-xl;
    padding: $spacing-lg;
    box-shadow: $shadow-sm;

    p {
      font-size: $font-size-sm;
      color: $text-color;
      line-height: 1.8;
    }
  }
}

.comparison-section {
  margin-bottom: $spacing-xl;

  .comparison-card {
    background: $white;
    border-radius: $border-radius-xl;
    padding: $spacing-md $spacing-lg;
    box-shadow: $shadow-sm;
  }

  .comparison-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: $spacing-sm 0;
    border-bottom: 1px solid $border-color;

    &:last-child {
      border-bottom: none;
    }

    span:first-child {
      font-size: $font-size-sm;
      color: $text-light-color;
    }

    span:last-child {
      font-size: $font-size-sm;
      font-weight: 600;

      &.up {
        color: #5A8F6E;
      }

      &.down {
        color: #D4895E;
      }

      &.same {
        color: $text-light-color;
      }
    }
  }
}

.empty-wrap {
  padding: $spacing-xl 0;
}

.detail-actions {
  position: fixed;
  bottom: calc(#{$safe-area-bottom} + #{$spacing-lg});
  left: $spacing-lg;
  right: $spacing-lg;
}
</style>
