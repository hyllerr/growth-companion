<template>
  <div class="page-container interest-page">
    <AppHeader title="作品时光墙" />
    <div class="page-content">
      <div class="stats-header">
        <div class="total-works">
          <div class="total-num">{{ interestStore.worksCount }}</div>
          <div class="total-label">件作品</div>
        </div>
        <div class="category-stats">
          <div
            v-for="cat in interestStore.categories"
            :key="cat.name"
            class="cat-item"
          >
            <van-icon :name="cat.icon" :size="18" />
            <span class="cat-count">{{ cat.count }}</span>
          </div>
        </div>
      </div>

      <div class="category-tabs">
        <div
          v-for="cat in categoryList"
          :key="cat"
          class="category-tab"
          :class="{ active: activeCategory === cat }"
          @click="activeCategory = cat"
        >
          {{ cat }}
        </div>
      </div>

      <div v-if="interestStore.loading" class="loading-wrap">
        <LoadingSpinner />
      </div>
      <div v-else-if="Object.keys(groupedWorks).length === 0">
        <EmptyState icon="photo-o" text="暂无作品，快去上传你的第一件作品吧~" />
      </div>
      <div v-else class="timeline-wrapper">
        <div v-for="(group, month) in groupedWorks" :key="month" class="month-group">
          <div class="month-label">
            <span class="month-dot"></span>
            {{ month }}
          </div>
          <div class="works-waterfall">
            <div
              v-for="work in group"
              :key="work.id"
              class="work-card"
              @click="goToDetail(work.id)"
            >
              <div class="work-image-wrap">
                <img :src="work.imageUrl" :alt="work.title" class="work-image" />
                <div class="work-category">{{ work.category }}</div>
              </div>
              <div class="work-info">
                <h4 class="work-title">{{ work.title }}</h4>
                <p class="work-comment">{{ work.aiComment }}</p>
                <div class="work-meta">
                  <van-icon name="clock-o" :size="12" />
                  <span>{{ formatDate(work.createdAt, 'MM-DD') }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="upload-btn" @click="goToUpload">
      <van-icon name="plus" :size="24" />
      <span>上传作品</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { AppHeader, EmptyState, LoadingSpinner } from '@/components/common'
import { useInterestStore } from '@/stores'
import { formatDate } from '@/utils/date'
import type { Work } from '@/types'

const router = useRouter()
const interestStore = useInterestStore()

const categories = ['全部', '绘画', '手工', '书法', '音乐', '其他']
const activeCategory = ref('全部')

const categoryList = computed(() => categories)

const filteredWorks = computed(() => {
  if (activeCategory.value === '全部') {
    return interestStore.works
  }
  return interestStore.works.filter((w) => w.category === activeCategory.value)
})

const groupedWorks = computed(() => {
  const groups: Record<string, Work[]> = {}
  filteredWorks.value.forEach((work) => {
    const month = formatDate(work.createdAt, 'YYYY年MM月')
    if (!groups[month]) {
      groups[month] = []
    }
    groups[month].push(work)
  })
  return groups
})

function goToDetail(id: string) {
  router.push(`/interest/${id}`)
}

function goToUpload() {
  router.push('/interest/upload')
}

onMounted(() => {
  interestStore.fetchWorks()
  interestStore.fetchCategories()
})
</script>

<style lang="scss" scoped>
$interest-primary: #b89b72;
$interest-light: #f5efe6;
$interest-text: #6b5a3e;

.interest-page {
  background: linear-gradient(180deg, #faf7f2 0%, #f5efe6 100%);
  min-height: 100vh;

  .page-content {
    padding: $header-height $spacing-md $spacing-xxl * 3;
  }

  .stats-header {
    @include card;
    padding: $spacing-lg;
    margin-bottom: $spacing-lg;
    background: linear-gradient(135deg, $interest-primary 0%, #c9ad86 100%);
    color: $white;

    .total-works {
      display: flex;
      align-items: baseline;
      gap: $spacing-sm;
      margin-bottom: $spacing-md;

      .total-num {
        font-size: 36px;
        font-weight: 700;
        line-height: 1;
      }

      .total-label {
        font-size: $font-size-md;
        opacity: 0.9;
      }
    }

    .category-stats {
      display: flex;
      gap: $spacing-lg;

      .cat-item {
        display: flex;
        align-items: center;
        gap: $spacing-xs;
        font-size: $font-size-sm;
        opacity: 0.9;

        .cat-count {
          font-weight: 600;
        }
      }
    }
  }

  .category-tabs {
    display: flex;
    gap: $spacing-sm;
    overflow-x: auto;
    padding-bottom: $spacing-md;
    margin-bottom: $spacing-md;

    .category-tab {
      flex-shrink: 0;
      padding: $spacing-sm $spacing-md;
      border-radius: $border-radius-full;
      background: $white;
      font-size: $font-size-sm;
      color: $text-light-color;
      transition: all 0.2s;
      @include tap-scale;

      &.active {
        background: $interest-primary;
        color: $white;
        font-weight: 500;
      }
    }
  }

  .loading-wrap {
    padding: $spacing-xxl * 2 0;
    @include flex-center;
  }

  .timeline-wrapper {
    .month-group {
      margin-bottom: $spacing-xl;

      .month-label {
        display: flex;
        align-items: center;
        gap: $spacing-sm;
        font-size: $font-size-md;
        font-weight: 600;
        color: $interest-text;
        margin-bottom: $spacing-md;

        .month-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: $interest-primary;
        }
      }

      .works-waterfall {
        display: flex;
        flex-wrap: wrap;
        gap: $spacing-sm;

        .work-card {
          width: calc(50% - #{$spacing-xs});
          @include card;
          overflow: hidden;
          @include tap-scale;
          transition: transform 0.2s;

          .work-image-wrap {
            position: relative;
            width: 100%;
            aspect-ratio: 1;

            .work-image {
              width: 100%;
              height: 100%;
              object-fit: cover;
            }

            .work-category {
              position: absolute;
              top: $spacing-sm;
              left: $spacing-sm;
              padding: 2px $spacing-sm;
              background: rgba(0, 0, 0, 0.5);
              color: $white;
              font-size: $font-size-xs;
              border-radius: $border-radius-sm;
            }
          }

          .work-info {
            padding: $spacing-sm;

            .work-title {
              font-size: $font-size-md;
              font-weight: 600;
              color: $text-color;
              margin-bottom: 4px;
              @include text-ellipsis;
            }

            .work-comment {
              font-size: $font-size-xs;
              color: $text-light-color;
              line-height: 1.4;
              @include text-ellipsis-multi(2);
              margin-bottom: $spacing-xs;
            }

            .work-meta {
              display: flex;
              align-items: center;
              gap: 4px;
              font-size: $font-size-xs;
              color: $text-muted-color;
            }
          }
        }
      }
    }
  }

  .upload-btn {
    position: fixed;
    bottom: calc(#{$tabbar-height} + #{$safe-area-bottom} + #{$spacing-lg});
    right: $spacing-lg;
    display: flex;
    align-items: center;
    gap: $spacing-sm;
    padding: $spacing-md $spacing-lg;
    background: $interest-primary;
    color: $white;
    border-radius: $border-radius-full;
    box-shadow: 0 4px 12px rgba(184, 155, 114, 0.4);
    font-size: $font-size-md;
    font-weight: 500;
    z-index: 50;
    @include tap-scale;
  }
}
</style>
