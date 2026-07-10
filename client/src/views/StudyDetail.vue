<template>
  <div class="page-container">
    <AppHeader title="错题详情" showBack />
    <div class="page-content" v-if="record">
      <div class="image-section">
        <img :src="record.imageUrl" class="question-image" alt="错题图片" @click="previewImage" />
        <div class="subject-badge">{{ record.subject }}</div>
        <div v-if="record.mastered" class="mastered-badge">
          <van-icon name="checked" />
          已掌握
        </div>
      </div>

      <div class="info-card">
        <div class="card-header">
          <van-icon name="description" />
          <span class="card-title">题目内容</span>
        </div>
        <p class="question-text">{{ record.questionText }}</p>
        <div class="meta-info">
          <span class="create-time">
            <van-icon name="clock-o" />
            {{ record.createdAt }}
          </span>
        </div>
      </div>

      <div class="info-card">
        <div class="card-header">
          <van-icon name="tag" />
          <span class="card-title">相关知识点</span>
        </div>
        <div class="knowledge-tags">
          <span
            v-for="kp in record.knowledgePoints"
            :key="kp"
            class="kp-tag"
          >
            {{ kp }}
          </span>
        </div>
      </div>

      <div class="info-card">
        <div class="card-header">
          <van-icon name="bulb-o" />
          <span class="card-title">AI 分析</span>
        </div>
        <div class="ai-analysis">
          <div class="ai-avatar">
            <van-icon name="service-o" :size="20" />
          </div>
          <div class="ai-content">
            <p>{{ record.aiAnalysis }}</p>
          </div>
        </div>
      </div>

      <div class="info-card">
        <div class="card-header">
          <van-icon name="star-o" />
          <span class="card-title">推荐专项练习</span>
        </div>
        <div class="practice-list">
          <div
            v-for="(item, index) in practiceList"
            :key="index"
            class="practice-item"
          >
            <div class="practice-index">{{ index + 1 }}</div>
            <div class="practice-content">
              <p class="practice-title">{{ item.title }}</p>
              <div class="practice-meta">
                <span class="practice-kp">{{ item.knowledgePoint }}</span>
                <span class="practice-difficulty" :class="item.difficulty">
                  {{ item.difficultyText }}
                </span>
              </div>
            </div>
            <van-icon name="arrow" class="practice-arrow" />
          </div>
        </div>
      </div>
    </div>

    <div class="bottom-bar" v-if="record">
      <van-button
        v-if="!record.mastered"
        type="primary"
        round
        block
        icon="checked"
        @click="handleMarkMastered"
      >
        标记已掌握
      </van-button>
      <van-button
        v-else
        round
        block
        icon="replay"
        @click="handleMarkMastered"
      >
        取消掌握
      </van-button>
    </div>

    <van-image-preview
      v-model:show="showPreview"
      :images="[record?.imageUrl || '']"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { showToast } from 'vant'
import { AppHeader } from '@/components/common'
import { useStudyStore } from '@/stores'

const route = useRoute()
const studyStore = useStudyStore()

const showPreview = ref(false)

const record = computed(() => {
  const id = route.params.id as string
  return studyStore.getRecordById(id)
})

const practiceList = computed(() => {
  if (!record.value?.knowledgePoints) return []
  const kp = record.value.knowledgePoints[0]
  return [
    {
      title: `【${kp}】基础巩固练习 1`,
      knowledgePoint: kp,
      difficulty: 'easy',
      difficultyText: '简单',
    },
    {
      title: `【${kp}】进阶提升练习 2`,
      knowledgePoint: kp,
      difficulty: 'medium',
      difficultyText: '中等',
    },
    {
      title: `【${kp}】挑战拔高练习 3`,
      knowledgePoint: kp,
      difficulty: 'hard',
      difficultyText: '困难',
    },
  ]
})

function previewImage() {
  showPreview.value = true
}

function handleMarkMastered() {
  if (!record.value) return
  const newMastered = !record.value.mastered
  studyStore.markMastered(record.value.id, newMastered)
  studyStore.fetchStatistics()
  showToast(newMastered ? '已标记为掌握' : '已取消掌握')
}

onMounted(() => {
  if (studyStore.records.length === 0) {
    studyStore.fetchRecords()
  }
})
</script>

<style lang="scss" scoped>
.page-content {
  padding: $spacing-md;
  padding-bottom: calc(80px + #{$safe-area-bottom});
}

.image-section {
  position: relative;
  width: 100%;
  margin-bottom: $spacing-md;
  border-radius: $border-radius-lg;
  overflow: hidden;
  @include card;

  .question-image {
    width: 100%;
    max-height: 280px;
    object-fit: contain;
    background: #f5f5f5;
  }

  .subject-badge {
    position: absolute;
    top: $spacing-sm;
    left: $spacing-sm;
    padding: $spacing-xs $spacing-sm;
    background: $primary-color;
    color: $white;
    font-size: $font-size-xs;
    border-radius: $border-radius-sm;
  }

  .mastered-badge {
    position: absolute;
    top: $spacing-sm;
    right: $spacing-sm;
    display: flex;
    align-items: center;
    gap: 4px;
    padding: $spacing-xs $spacing-sm;
    background: $success-color;
    color: $white;
    font-size: $font-size-xs;
    border-radius: $border-radius-sm;
  }
}

.info-card {
  @include card;
  padding: $spacing-md;
  margin-bottom: $spacing-md;

  .card-header {
    display: flex;
    align-items: center;
    gap: $spacing-sm;
    margin-bottom: $spacing-sm;

    .card-title {
      font-size: $font-size-md;
      font-weight: 600;
      color: $text-color;
    }
  }

  .question-text {
    font-size: $font-size-md;
    color: $text-color;
    line-height: 1.6;
    margin: 0 0 $spacing-sm 0;
  }

  .meta-info {
    .create-time {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: $font-size-xs;
      color: $text-muted-color;
    }
  }

  .knowledge-tags {
    display: flex;
    flex-wrap: wrap;
    gap: $spacing-sm;

    .kp-tag {
      padding: $spacing-xs $spacing-md;
      background: rgba($primary-color, 0.1);
      color: $primary-color;
      font-size: $font-size-sm;
      border-radius: $border-radius-full;
    }
  }

  .ai-analysis {
    display: flex;
    gap: $spacing-sm;

    .ai-avatar {
      flex-shrink: 0;
      width: 32px;
      height: 32px;
      background: rgba($primary-color, 0.1);
      border-radius: 50%;
      @include flex-center;
      color: $primary-color;
    }

    .ai-content {
      flex: 1;
      background: $background-color;
      border-radius: $border-radius-md;
      padding: $spacing-sm $spacing-md;

      p {
        margin: 0;
        font-size: $font-size-sm;
        color: $text-color;
        line-height: 1.6;
      }
    }
  }
}

.practice-list {
  display: flex;
  flex-direction: column;
  gap: $spacing-sm;

  .practice-item {
    display: flex;
    align-items: center;
    gap: $spacing-sm;
    padding: $spacing-sm 0;
    border-bottom: 1px solid $border-color;
    @include tap-scale;

    &:last-child {
      border-bottom: none;
    }

    .practice-index {
      flex-shrink: 0;
      width: 24px;
      height: 24px;
      background: $background-color;
      border-radius: 50%;
      @include flex-center;
      font-size: $font-size-xs;
      color: $text-light-color;
    }

    .practice-content {
      flex: 1;
      min-width: 0;

      .practice-title {
        font-size: $font-size-sm;
        color: $text-color;
        margin: 0 0 $spacing-xs 0;
        @include text-ellipsis;
      }

      .practice-meta {
        display: flex;
        align-items: center;
        gap: $spacing-sm;

        .practice-kp {
          font-size: $font-size-xs;
          color: $text-muted-color;
        }

        .practice-difficulty {
          font-size: $font-size-xs;
          padding: 2px 6px;
          border-radius: $border-radius-sm;

          &.easy {
            background: rgba($success-color, 0.1);
            color: $success-color;
          }

          &.medium {
            background: rgba($warning-color, 0.1);
            color: $warning-color;
          }

          &.hard {
            background: rgba($error-color, 0.1);
            color: $error-color;
          }
        }
      }
    }

    .practice-arrow {
      color: $text-muted-color;
      flex-shrink: 0;
    }
  }
}

.bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: $spacing-md $spacing-lg;
  padding-bottom: calc(#{$spacing-md} + #{$safe-area-bottom});
  background: $white;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.05);
}
</style>
