<template>
  <div class="page-container mood-checkin-page">
    <AppHeader title="记录心情" show-back />
    <div class="page-content">
      <div class="greeting-section">
        <p class="greeting-text">{{ greetingText }}</p>
        <p class="sub-text">今天的你，是什么心情呢？</p>
      </div>

      <div class="mood-selector">
        <div
          v-for="mood in moodList"
          :key="mood.value"
          class="mood-item"
          :class="{ active: selectedMood === mood.value, bounce: selectedMood === mood.value }"
          :style="{ '--mood-color': mood.color }"
          @click="selectMood(mood.value)"
        >
          <span class="mood-emoji">{{ mood.emoji }}</span>
          <span class="mood-label">{{ mood.label }}</span>
          <span class="mood-score">{{ mood.score }}分</span>
        </div>
      </div>

      <div v-if="selectedMood" class="content-section" :class="{ show: selectedMood }">
        <div class="section-title">想说点什么？<span class="optional">（选填）</span></div>
        <textarea
          v-model="content"
          class="content-textarea"
          placeholder="记录此刻的心情和想法..."
          rows="4"
          maxlength="200"
        />
        <div class="char-count">{{ content.length }}/200</div>
      </div>

      <div v-if="showSuccess" class="success-section">
        <div class="success-emoji">🎉</div>
        <p class="success-title">打卡成功！</p>
        <p class="success-message">{{ encourageMessage }}</p>
        <button class="back-btn" @click="goBack">返回晴雨表</button>
      </div>
    </div>

    <div v-if="selectedMood && !showSuccess" class="footer-btn">
      <button class="submit-btn" :style="{ background: currentMoodColor }" @click="submitCheckin">
        完成打卡
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { AppHeader } from '@/components/common'
import { useMoodStore, MOOD_CONFIG } from '@/stores/mood'
import type { MoodType } from '@/types'

const router = useRouter()
const moodStore = useMoodStore()

const moodList = [
  { value: 'happy' as MoodType, ...MOOD_CONFIG.happy },
  { value: 'calm' as MoodType, ...MOOD_CONFIG.calm },
  { value: 'tired' as MoodType, ...MOOD_CONFIG.tired },
  { value: 'sad' as MoodType, ...MOOD_CONFIG.sad },
  { value: 'angry' as MoodType, ...MOOD_CONFIG.angry },
]

const selectedMood = ref<MoodType | ''>('')
const content = ref('')
const showSuccess = ref(false)

const greetingText = computed(() => {
  const hour = new Date().getHours()
  if (hour < 6) return '夜深了'
  if (hour < 12) return '早上好'
  if (hour < 14) return '中午好'
  if (hour < 18) return '下午好'
  return '晚上好'
})

const currentMoodColor = computed(() => {
  if (!selectedMood.value) return '#6B8EAF'
  return MOOD_CONFIG[selectedMood.value].color
})

const encourageMessages: Record<MoodType, string[]> = {
  happy: [
    '开心的日子值得珍藏，继续保持这份好心情吧！',
    '你的快乐会传染给身边的人哦~',
    '今天也是元气满满的一天！',
  ],
  calm: [
    '平静是一种力量，愿你内心常保安宁。',
    '享受这份宁静，慢慢来也没关系。',
    '内心平和的人，最有力量。',
  ],
  tired: [
    '累了就好好休息，明天又是新的一天。',
    '你已经很努力了，给自己放个假吧。',
    '休息是为了走更远的路，晚安。',
  ],
  sad: [
    '难过的时候，抱抱自己。一切都会好起来的。',
    '允许自己难过，但别忘了太阳还会升起。',
    '风雨过后必有彩虹，加油！',
  ],
  angry: [
    '深呼吸，冷静一下。不值得为小事生气~',
    '愤怒是正常的情绪，学着和它和平共处。',
    '出去走走，让风带走坏心情。',
  ],
}

const encourageMessage = computed(() => {
  if (!selectedMood.value) return ''
  const messages = encourageMessages[selectedMood.value]
  return messages[Math.floor(Math.random() * messages.length)]
})

function selectMood(mood: MoodType) {
  selectedMood.value = mood
}

function submitCheckin() {
  if (!selectedMood.value) return
  moodStore.checkin(selectedMood.value, content.value)
  showSuccess.value = true
}

function goBack() {
  router.back()
}
</script>

<style lang="scss" scoped>
.mood-checkin-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #f0f4f8 0%, #f8f6f2 100%);

  .page-content {
    padding: $spacing-lg;
    padding-bottom: 100px;
  }

  .greeting-section {
    text-align: center;
    margin-bottom: $spacing-xxl;

    .greeting-text {
      font-size: $font-size-xxl;
      font-weight: 600;
      color: $text-color;
      margin-bottom: $spacing-sm;
    }

    .sub-text {
      font-size: $font-size-md;
      color: $text-light-color;
    }
  }

  .mood-selector {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: $spacing-sm;
    margin-bottom: $spacing-xxl;

    .mood-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: $spacing-xs;
      padding: $spacing-md $spacing-xs;
      background: $white;
      border-radius: $border-radius-lg;
      cursor: pointer;
      transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
      border: 2px solid transparent;

      &:active {
        transform: scale(0.95);
      }

      &.active {
        border-color: var(--mood-color);
        background: rgba(107, 142, 175, 0.08);
        transform: translateY(-4px);
        box-shadow: 0 8px 20px rgba(107, 142, 175, 0.2);
      }

      &.bounce .mood-emoji {
        animation: bounce 0.6s ease;
      }

      .mood-emoji {
        font-size: 36px;
        line-height: 1;
      }

      .mood-label {
        font-size: $font-size-sm;
        color: $text-color;
        font-weight: 500;
      }

      .mood-score {
        font-size: 10px;
        color: $text-muted-color;
      }
    }
  }

  .content-section {
    opacity: 0;
    transform: translateY(10px);
    transition: all 0.3s ease;

    &.show {
      opacity: 1;
      transform: translateY(0);
    }

    .section-title {
      font-size: $font-size-md;
      font-weight: 600;
      color: $text-color;
      margin-bottom: $spacing-md;

      .optional {
        font-size: $font-size-sm;
        color: $text-muted-color;
        font-weight: 400;
      }
    }

    .content-textarea {
      width: 100%;
      padding: $spacing-md;
      border: 1px solid $border-color;
      border-radius: $border-radius-lg;
      font-size: $font-size-md;
      color: $text-color;
      background: $white;
      resize: none;
      outline: none;
      transition: border-color 0.2s;
      box-sizing: border-box;
      font-family: inherit;

      &:focus {
        border-color: #6B8EAF;
      }

      &::placeholder {
        color: $text-muted-color;
      }
    }

    .char-count {
      text-align: right;
      font-size: $font-size-xs;
      color: $text-muted-color;
      margin-top: $spacing-xs;
    }
  }

  .success-section {
    text-align: center;
    padding: $spacing-xxl 0;
    animation: fadeInUp 0.5s ease;

    .success-emoji {
      font-size: 64px;
      margin-bottom: $spacing-lg;
      animation: bounce 0.8s ease;
    }

    .success-title {
      font-size: $font-size-xl;
      font-weight: 600;
      color: $text-color;
      margin-bottom: $spacing-md;
    }

    .success-message {
      font-size: $font-size-md;
      color: $text-light-color;
      line-height: 1.6;
      margin-bottom: $spacing-xxl;
    }

    .back-btn {
      padding: $spacing-md $spacing-xl;
      background: #6B8EAF;
      color: $white;
      border: none;
      border-radius: $border-radius-full;
      font-size: $font-size-md;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s;

      &:active {
        transform: scale(0.98);
        opacity: 0.9;
      }
    }
  }

  .footer-btn {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    padding: $spacing-md $spacing-lg;
    padding-bottom: calc(#{$spacing-md} + #{$safe-area-bottom});
    background: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(10px);
    box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.05);

    .submit-btn {
      width: 100%;
      padding: $spacing-md;
      color: $white;
      border: none;
      border-radius: $border-radius-full;
      font-size: $font-size-md;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;

      &:active {
        transform: scale(0.98);
        opacity: 0.9;
      }
    }
  }
}

@keyframes bounce {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.2);
  }
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
