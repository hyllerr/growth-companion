<template>
  <div class="page-container detail-page">
    <AppHeader title="作品详情" showBack right-icon="share-o" @right-click="handleShare" />
    <div class="page-content">
      <div v-if="!work" class="loading-wrap">
        <LoadingSpinner />
      </div>
      <template v-else>
        <div class="work-image-section">
          <img :src="work.imageUrl" :alt="work.title" class="work-image" />
        </div>

        <div class="work-info-section">
          <h2 class="work-title">{{ work.title }}</h2>
          <div class="work-meta">
            <span class="category-tag">
              <van-icon :name="categoryIcon" :size="14" />
              {{ work.category }}
            </span>
            <span class="date-info">
              <van-icon name="clock-o" :size="14" />
              {{ formatDate(work.createdAt, 'YYYY-MM-DD HH:mm') }}
            </span>
          </div>
          <div class="tags-section" v-if="work.tags.length > 0">
            <span v-for="tag in work.tags" :key="tag" class="tag-item">
              # {{ tag }}
            </span>
          </div>
        </div>

        <div class="ai-comment-section">
          <div class="section-header">
            <van-icon name="bulb-o" :size="20" />
            <span class="section-title">AI 智慧点评</span>
            <span class="ai-badge">温暖鼓励</span>
          </div>
          <div class="ai-comment-card">
            <div class="quote-icon">"</div>
            <p class="ai-comment-text">{{ work.aiComment }}</p>
            <div class="comment-footer">
              <span class="from-text">—— 来自 AI 的暖心鼓励</span>
            </div>
          </div>
        </div>

        <div class="action-section">
          <van-button
            type="default"
            block
            round
            icon="share-o"
            @click="handleShare"
          >
            分享作品
          </van-button>
        </div>
      </template>
    </div>

    <van-popup v-model:show="showShare" position="bottom" round>
      <div class="share-header">
        <span>分享作品</span>
        <van-icon name="cross" :size="20" @click="showShare = false" />
      </div>
      <div class="share-options">
        <div class="share-option" @click="shareToWechat">
          <div class="share-icon wechat">
            <van-icon name="chat-o" :size="28" />
          </div>
          <span>微信好友</span>
        </div>
        <div class="share-option" @click="shareToMoments">
          <div class="share-icon moments">
            <van-icon name="friends-o" :size="28" />
          </div>
          <span>朋友圈</span>
        </div>
        <div class="share-option" @click="saveImage">
          <div class="share-icon save">
            <van-icon name="photograph" :size="28" />
          </div>
          <span>保存图片</span>
        </div>
        <div class="share-option" @click="copyLink">
          <div class="share-icon link">
            <van-icon name="link-o" :size="28" />
          </div>
          <span>复制链接</span>
        </div>
      </div>
    </van-popup>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { showToast } from 'vant'
import { AppHeader, LoadingSpinner } from '@/components/common'
import { useInterestStore } from '@/stores'
import { formatDate } from '@/utils/date'
import type { Work } from '@/types'

const route = useRoute()
const interestStore = useInterestStore()

const showShare = ref(false)
const work = ref<Work | null>(null)

const categoryIcons: Record<string, string> = {
  '绘画': 'brush',
  '手工': 'gem',
  '书法': 'edit',
  '音乐': 'music-o',
  '其他': 'star-o',
}

const categoryIcon = computed(() => {
  if (!work.value) return 'star-o'
  return categoryIcons[work.value.category] || 'star-o'
})

function handleShare() {
  showShare.value = true
}

function shareToWechat() {
  showToast('已分享到微信好友')
  showShare.value = false
}

function shareToMoments() {
  showToast('已分享到朋友圈')
  showShare.value = false
}

function saveImage() {
  showToast('图片已保存到相册')
  showShare.value = false
}

function copyLink() {
  showToast('链接已复制')
  showShare.value = false
}

onMounted(() => {
  const id = route.params.id as string
  const found = interestStore.getWorkById(id)
  if (found) {
    work.value = found
  } else {
    interestStore.fetchWorks().then(() => {
      work.value = interestStore.getWorkById(id) || null
    })
  }
})
</script>

<style lang="scss" scoped>
$interest-primary: #b89b72;
$interest-light: #f5efe6;
$interest-text: #6b5a3e;

.detail-page {
  background: linear-gradient(180deg, #faf7f2 0%, #f5efe6 100%);
  min-height: 100vh;

  .page-content {
    padding: $header-height 0 $spacing-xxl * 2;
  }

  .loading-wrap {
    padding: $spacing-xxl * 3 0;
    @include flex-center;
  }

  .work-image-section {
    width: 100%;

    .work-image {
      width: 100%;
      height: auto;
      display: block;
    }
  }

  .work-info-section {
    padding: $spacing-lg;
    background: $white;
    margin-bottom: $spacing-md;

    .work-title {
      font-size: $font-size-xxl;
      font-weight: 700;
      color: $text-color;
      margin-bottom: $spacing-md;
    }

    .work-meta {
      display: flex;
      align-items: center;
      gap: $spacing-md;
      margin-bottom: $spacing-md;

      .category-tag {
        display: flex;
        align-items: center;
        gap: 4px;
        padding: 4px $spacing-sm;
        background: $interest-light;
        color: $interest-primary;
        font-size: $font-size-sm;
        border-radius: $border-radius-sm;
        font-weight: 500;
      }

      .date-info {
        display: flex;
        align-items: center;
        gap: 4px;
        font-size: $font-size-sm;
        color: $text-muted-color;
      }
    }

    .tags-section {
      display: flex;
      flex-wrap: wrap;
      gap: $spacing-sm;

      .tag-item {
        padding: 4px $spacing-sm;
        background: #f7f3ed;
        color: $interest-text;
        font-size: $font-size-xs;
        border-radius: $border-radius-sm;
      }
    }
  }

  .ai-comment-section {
    padding: 0 $spacing-lg;
    margin-bottom: $spacing-xl;

    .section-header {
      display: flex;
      align-items: center;
      gap: $spacing-sm;
      margin-bottom: $spacing-md;

      .section-title {
        font-size: $font-size-lg;
        font-weight: 600;
        color: $text-color;
      }

      .ai-badge {
        margin-left: auto;
        padding: 2px $spacing-sm;
        background: $interest-primary;
        color: $white;
        font-size: $font-size-xs;
        border-radius: $border-radius-full;
      }

      .van-icon {
        color: $interest-primary;
      }
    }

    .ai-comment-card {
      position: relative;
      @include card;
      padding: $spacing-xl $spacing-lg $spacing-lg;
      background: linear-gradient(135deg, #fff9f0 0%, #fef5e8 100%);
      border: 1px solid #e8dcc8;

      .quote-icon {
        position: absolute;
        top: $spacing-sm;
        left: $spacing-md;
        font-size: 48px;
        color: rgba(184, 155, 114, 0.2);
        font-family: Georgia, serif;
        line-height: 1;
      }

      .ai-comment-text {
        position: relative;
        font-size: $font-size-md;
        color: $interest-text;
        line-height: 1.8;
        text-indent: 2em;
        margin-bottom: $spacing-md;
      }

      .comment-footer {
        text-align: right;

        .from-text {
          font-size: $font-size-xs;
          color: $interest-primary;
          opacity: 0.8;
        }
      }
    }
  }

  .action-section {
    padding: 0 $spacing-lg;
  }
}

.share-header {
  @include flex-between;
  padding: $spacing-lg;
  font-size: $font-size-lg;
  font-weight: 600;
  border-bottom: 1px solid $border-color;
}

.share-options {
  display: flex;
  flex-wrap: wrap;
  padding: $spacing-lg 0;
  @include safe-area-bottom;

  .share-option {
    width: 25%;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: $spacing-sm;
    padding: $spacing-md 0;

    .share-icon {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      @include flex-center;

      &.wechat {
        background: #e8f5e9;
        color: #4caf50;
      }

      &.moments {
        background: #fff3e0;
        color: #ff9800;
      }

      &.save {
        background: #e3f2fd;
        color: #2196f3;
      }

      &.link {
        background: #f3e5f5;
        color: #9c27b0;
      }
    }

    span {
      font-size: $font-size-xs;
      color: $text-light-color;
    }
  }
}
</style>
