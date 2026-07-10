<template>
  <div class="page-container trip-page">
    <AppHeader title="旅行足迹" back-path="/home" />

    <div class="page-content">
      <!-- 统计卡片 -->
      <div class="stats-card">
        <div class="stat-item">
          <div class="stat-icon" style="background: #D4895E;">
            <van-icon name="location-o" :size="22" />
          </div>
          <div class="stat-data">
            <span class="stat-value">{{ statistics.totalCount }}</span>
            <span class="stat-label">次旅行</span>
          </div>
        </div>
        <div class="stat-item">
          <div class="stat-icon" style="background: #6B8EAF;">
            <van-icon name="home-o" :size="22" />
          </div>
          <div class="stat-data">
            <span class="stat-value">{{ statistics.familyCount }}</span>
            <span class="stat-label">家庭</span>
          </div>
        </div>
        <div class="stat-item">
          <div class="stat-icon" style="background: #5A8F6E;">
            <van-icon name="friends-o" :size="22" />
          </div>
          <div class="stat-data">
            <span class="stat-value">{{ statistics.schoolCount }}</span>
            <span class="stat-label">学校</span>
          </div>
        </div>
        <div class="stat-item">
          <div class="stat-icon" style="background: #B89B72;">
            <van-icon name="certificate" :size="22" />
          </div>
          <div class="stat-data">
            <span class="stat-value">{{ statistics.studyCount }}</span>
            <span class="stat-label">研学</span>
          </div>
        </div>
      </div>

      <!-- 类型筛选 -->
      <div class="filter-tabs">
        <div
          v-for="tab in typeTabs"
          :key="tab.key"
          :class="['filter-tab', { active: activeType === tab.key }]"
          @click="activeType = tab.key"
        >
          {{ tab.label }}
        </div>
      </div>

      <!-- 旅行时光墙 -->
      <div class="trip-timeline">
        <div v-for="trip in displayTrips" :key="trip.id" class="trip-card" @click="goToDetail(trip.id)">
          <div class="trip-cover">
            <van-image
              width="100%"
              height="180"
              fit="cover"
              :src="trip.photos[0]?.url || defaultCover"
              radius="12px 12px 0 0"
            />
            <div class="trip-type-tag" :style="{ background: TRIP_TYPE_CONFIG[trip.type].color }">
              {{ TRIP_TYPE_CONFIG[trip.type].label }}
            </div>
            <div class="trip-photo-count">
              <van-icon name="photograph" :size="14" />
              {{ trip.photos.length }}
            </div>
          </div>
          <div class="trip-info">
            <h3 class="trip-title">{{ trip.title }}</h3>
            <div class="trip-meta">
              <div class="trip-location">
                <van-icon name="location-o" :size="14" />
                <span>{{ trip.location }}</span>
              </div>
              <div class="trip-date">
                <van-icon name="calendar-o" :size="14" />
                <span>{{ formatDateRange(trip.startDate, trip.endDate) }}</span>
              </div>
            </div>
            <div v-if="trip.companions" class="trip-companions">
              <span class="companions-label">同行：</span>
              <span class="companions-list">{{ trip.companions.join('、') }}</span>
            </div>
            <div v-if="trip.feeling" class="trip-feeling-preview">
              "{{ trip.feeling.slice(0, 30) }}..."
            </div>
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <div v-if="displayTrips.length === 0" class="empty-wrap">
        <EmptyState icon="location-o" text="还没有旅行记录，快去记录第一次旅程吧！" />
      </div>
    </div>

    <!-- 添加按钮 -->
    <van-button
      class="add-btn"
      type="primary"
      round
      icon="plus"
      block
      @click="goTo('/trip/upload')"
    >
      记录新旅行
    </van-button>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { AppHeader, EmptyState } from '@/components/common'
import { useTripStore, TRIP_TYPE_CONFIG } from '@/stores/trip'
import type { TripType } from '@/types'

const router = useRouter()
const tripStore = useTripStore()

const activeType = ref<TripType | 'all'>('all')
const defaultCover = 'https://images.unsplash.com/photo-1488085061387-422e29b40080?w=600&h=400&fit=crop'

const statistics = computed(() => tripStore.statistics)

const typeTabs = [
  { key: 'all' as const, label: '全部' },
  { key: 'family' as TripType, label: '家庭' },
  { key: 'school' as TripType, label: '学校' },
  { key: 'study' as TripType, label: '研学' },
]

const displayTrips = computed(() => {
  if (activeType.value === 'all') return tripStore.currentTrips
  return tripStore.currentTrips.filter(t => t.type === activeType.value)
})

function formatDateRange(start: string, end: string) {
  if (start === end) return start.slice(5)
  return `${start.slice(5)} ~ ${end.slice(5)}`
}

function goTo(path: string) {
  router.push(path)
}

function goToDetail(id: string) {
  router.push(`/trip/${id}`)
}

onMounted(() => {
  tripStore.initMockData()
})
</script>

<style lang="scss" scoped>
.trip-page {
  background: $background-color;
  min-height: 100vh;
  padding-bottom: calc(80px + #{$safe-area-bottom});
}

.page-content {
  padding: $spacing-lg;
}

.stats-card {
  display: flex;
  gap: $spacing-md;
  background: $white;
  border-radius: $border-radius-xl;
  padding: $spacing-lg;
  box-shadow: $shadow-sm;
  margin-bottom: $spacing-lg;

  .stat-item {
    flex: 1;
    display: flex;
    align-items: center;
    gap: $spacing-sm;

    .stat-icon {
      width: 44px;
      height: 44px;
      border-radius: $border-radius-lg;
      @include flex-center;
      color: $white;
    }

    .stat-data {
      .stat-value {
        font-size: $font-size-xl;
        font-weight: 700;
        color: $text-color;
        display: block;
      }

      .stat-label {
        font-size: $font-size-xs;
        color: $text-light-color;
      }
    }
  }
}

.filter-tabs {
  display: flex;
  gap: $spacing-sm;
  margin-bottom: $spacing-lg;

  .filter-tab {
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
      background: #D4895E;
      border-color: transparent;
      font-weight: 600;
    }
  }
}

.trip-timeline {
  display: flex;
  flex-direction: column;
  gap: $spacing-lg;

  .trip-card {
    background: $white;
    border-radius: $border-radius-xl;
    box-shadow: $shadow-sm;
    overflow: hidden;
    transition: transform 0.2s;

    &:active {
      transform: scale(0.98);
    }

    .trip-cover {
      position: relative;

      .trip-type-tag {
        position: absolute;
        top: $spacing-sm;
        left: $spacing-sm;
        font-size: $font-size-xs;
        color: $white;
        padding: 4px 10px;
        border-radius: $border-radius-full;
        font-weight: 500;
      }

      .trip-photo-count {
        position: absolute;
        bottom: $spacing-sm;
        right: $spacing-sm;
        display: flex;
        align-items: center;
        gap: 4px;
        font-size: $font-size-xs;
        color: $white;
        background: rgba(0, 0, 0, 0.5);
        padding: 4px 8px;
        border-radius: $border-radius-full;
      }
    }

    .trip-info {
      padding: $spacing-md $spacing-lg $spacing-lg;

      .trip-title {
        font-size: $font-size-lg;
        font-weight: 600;
        color: $text-color;
        margin-bottom: $spacing-sm;
      }

      .trip-meta {
        display: flex;
        gap: $spacing-md;
        margin-bottom: $spacing-sm;

        .trip-location, .trip-date {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: $font-size-sm;
          color: $text-light-color;

          .van-icon {
            color: #D4895E;
          }
        }
      }

      .trip-companions {
        font-size: $font-size-sm;
        margin-bottom: $spacing-sm;

        .companions-label {
          color: $text-light-color;
        }

        .companions-list {
          color: $text-color;
        }
      }

      .trip-feeling-preview {
        font-size: $font-size-sm;
        color: $text-light-color;
        font-style: italic;
        line-height: 1.6;
      }
    }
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