<template>
  <div class="page-container detail-page">
    <AppHeader title="旅行详情" back-path="/trip" />

    <div v-if="trip" class="page-content">
      <!-- 封面大图 -->
      <div class="cover-section">
        <van-image
          width="100%"
          height="220"
          fit="cover"
          :src="trip.photos[0]?.url || defaultCover"
        />
        <div class="cover-overlay">
          <h2 class="trip-title">{{ trip.title }}</h2>
          <div class="trip-type-badge" :style="{ background: TRIP_TYPE_CONFIG[trip.type].color }">
            {{ TRIP_TYPE_CONFIG[trip.type].label }}
          </div>
        </div>
      </div>

      <!-- 基本信息 -->
      <div class="info-card">
        <div class="info-row">
          <div class="info-item">
            <van-icon name="location-o" :size="18" color="#D4895E" />
            <span>{{ trip.location }}</span>
          </div>
          <div class="info-item">
            <van-icon name="calendar-o" :size="18" color="#D4895E" />
            <span>{{ trip.startDate }} ~ {{ trip.endDate }}</span>
          </div>
        </div>
        <div v-if="trip.companions" class="companions-row">
          <span class="companions-label">同行人员：</span>
          <span class="companions-value">{{ trip.companions.join('、') }}</span>
        </div>
      </div>

      <!-- 旅行照片 -->
      <div v-if="trip.photos.length > 1" class="photos-section">
        <h3 class="section-title">旅行照片</h3>
        <div class="photos-grid">
          <div
            v-for="(photo, index) in trip.photos.slice(1)"
            :key="index"
            class="photo-item"
            @click="previewPhoto(index + 1)"
          >
            <van-image width="100%" height="100" fit="cover" :src="photo.url" radius="8px" />
          </div>
        </div>
      </div>

      <!-- 旅行亮点 -->
      <div v-if="trip.highlights && trip.highlights.length > 0" class="highlights-section">
        <h3 class="section-title">旅行亮点</h3>
        <div class="highlights-list">
          <div v-for="(h, index) in trip.highlights" :key="index" class="highlight-item">
            <div class="highlight-icon">
              <van-icon name="star-o" :size="16" color="#D4895E" />
            </div>
            <span>{{ h }}</span>
          </div>
        </div>
      </div>

      <!-- 旅行感想 -->
      <div v-if="trip.feeling" class="feeling-section">
        <h3 class="section-title">旅行感想</h3>
        <div class="feeling-card">
          <p>{{ trip.feeling }}</p>
        </div>
      </div>

      <!-- AI点评 -->
      <div v-if="trip.aiComment" class="ai-section">
        <h3 class="section-title">
          <van-icon name="chat-o" :size="18" />
          AI点评
        </h3>
        <div class="ai-card">
          <p>{{ trip.aiComment }}</p>
        </div>
      </div>
    </div>

    <div v-else class="page-content empty-wrap">
      <EmptyState icon="search" text="旅行记录不存在" />
    </div>

    <!-- 底部操作 -->
    <div v-if="trip" class="detail-actions">
      <van-button round block type="danger" plain size="small" @click="onDelete">
        删除此记录
      </van-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { showConfirmDialog, showToast, showImagePreview } from 'vant'
import { AppHeader, EmptyState } from '@/components/common'
import { useTripStore, TRIP_TYPE_CONFIG } from '@/stores/trip'

const route = useRoute()
const router = useRouter()
const tripStore = useTripStore()

const tripId = computed(() => route.params.id as string)
const trip = computed(() => tripStore.getTripById(tripId.value))
const defaultCover = 'https://images.unsplash.com/photo-1488085061387-422e29b40080?w=600&h=400&fit=crop'

function previewPhoto(startIndex: number) {
  if (!trip.value) return
  showImagePreview({
    images: trip.value.photos.map(p => p.url),
    startPosition: startIndex,
  })
}

function onDelete() {
  showConfirmDialog({
    title: '确认删除',
    message: '删除后无法恢复，是否继续？',
  }).then(() => {
    tripStore.deleteTrip(tripId.value)
    showToast('已删除')
    router.push('/trip')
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
  padding-bottom: $spacing-lg;
}

.cover-section {
  position: relative;

  .cover-overlay {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    padding: $spacing-lg;
    background: linear-gradient(transparent, rgba(0, 0, 0, 0.6));

    .trip-title {
      font-size: $font-size-xl;
      font-weight: 700;
      color: $white;
      margin-bottom: $spacing-sm;
    }

    .trip-type-badge {
      display: inline-block;
      font-size: $font-size-xs;
      color: $white;
      padding: 4px 12px;
      border-radius: $border-radius-full;
    }
  }
}

.info-card {
  margin: $spacing-lg;
  background: $white;
  border-radius: $border-radius-xl;
  padding: $spacing-lg;
  box-shadow: $shadow-sm;

  .info-row {
    display: flex;
    gap: $spacing-lg;
    margin-bottom: $spacing-sm;

    .info-item {
      display: flex;
      align-items: center;
      gap: $spacing-xs;
      font-size: $font-size-sm;
      color: $text-color;
    }
  }

  .companions-row {
    font-size: $font-size-sm;

    .companions-label {
      color: $text-light-color;
    }

    .companions-value {
      color: $text-color;
    }
  }
}

.photos-section, .highlights-section, .feeling-section, .ai-section {
  margin: $spacing-lg;
}

.section-title {
  font-size: $font-size-md;
  font-weight: 600;
  color: $text-color;
  margin-bottom: $spacing-md;
  display: flex;
  align-items: center;
  gap: $spacing-xs;
}

.photos-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: $spacing-sm;

  .photo-item {
    aspect-ratio: 1;
    overflow: hidden;
  }
}

.highlights-list {
  background: $white;
  border-radius: $border-radius-xl;
  padding: $spacing-md;

  .highlight-item {
    display: flex;
    align-items: center;
    gap: $spacing-sm;
    padding: $spacing-sm 0;
    border-bottom: 1px solid $border-color;

    &:last-child {
      border-bottom: none;
    }

    .highlight-icon {
      width: 24px;
      height: 24px;
      border-radius: 50%;
      background: rgba(212, 137, 94, 0.1);
      @include flex-center;
    }

    span {
      font-size: $font-size-sm;
      color: $text-color;
    }
  }
}

.feeling-card, .ai-card {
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

.ai-card {
  background: linear-gradient(135deg, rgba(212, 137, 94, 0.1), rgba(184, 155, 114, 0.05));
  border-left: 3px solid #D4895E;

  p {
    font-style: italic;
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