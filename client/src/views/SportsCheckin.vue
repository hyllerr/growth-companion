<template>
  <div class="checkin-page">
    <div class="checkin-header">
      <van-icon name="arrow-left" :size="24" @click="goBack" />
      <span class="header-title">运动打卡</span>
      <span style="width: 24px"></span>
    </div>

    <div class="checkin-content">
      <div class="section-card">
        <div class="section-label">选择运动类型</div>
        <div class="type-grid">
          <div
            v-for="item in sportTypes"
            :key="item.value"
            class="type-item"
            :class="{ active: form.type === item.value }"
            @click="form.type = item.value"
          >
            <div class="type-icon">{{ item.icon }}</div>
            <div class="type-name">{{ item.label }}</div>
          </div>
        </div>
      </div>

      <div class="section-card">
        <div class="section-label">运动时长（分钟）</div>
        <div class="duration-input">
          <van-stepper
            v-model="form.duration"
            :min="1"
            :max="300"
            :step="5"
            input-width="120px"
            button-size="32px"
          />
        </div>
        <div class="quick-durations">
          <span
            v-for="d in quickDurations"
            :key="d"
            class="quick-tag"
            :class="{ active: form.duration === d }"
            @click="form.duration = d"
          >
            {{ d }}分钟
          </span>
        </div>
      </div>

      <div class="section-card">
        <div class="section-label">
          次数/个数
          <span class="optional">（选填）</span>
        </div>
        <van-field
          v-model.number="form.count"
          type="digit"
          placeholder="请输入运动次数或个数"
          :border="false"
          class="count-input"
        />
      </div>

      <div class="section-card">
        <div class="section-label">备注</div>
        <van-field
          v-model="form.note"
          type="textarea"
          placeholder="记录一下今天的运动感受..."
          :rows="3"
          :border="false"
          class="note-input"
        />
      </div>
    </div>

    <div class="checkin-footer">
      <van-button
        type="primary"
        block
        round
        size="large"
        :disabled="!canSubmit"
        @click="handleCheckin"
      >
        立即打卡
      </van-button>
    </div>

    <van-popup
      v-model:show="showSuccess"
      :style="{ padding: '40px 24px', textAlign: 'center' }"
      round
      closeable
      @close="onSuccessClose"
    >
      <div class="success-popup">
        <div class="success-icon">
          <van-icon name="checked" :size="60" color="#D4895E" />
        </div>
        <div class="success-title">打卡成功！</div>
        <div class="success-desc">
          今日运动 {{ form.duration }} 分钟，继续加油！
        </div>

        <div v-if="newUnlocked.length > 0" class="unlocked-section">
          <div class="unlocked-title">🎉 恭喜解锁新成就</div>
          <div class="unlocked-list">
            <div
              v-for="ach in newUnlocked"
              :key="ach.id"
              class="unlocked-item"
            >
              <div class="unlocked-icon">
                <van-icon :name="ach.icon" :size="32" />
              </div>
              <div class="unlocked-info">
                <div class="unlocked-name">{{ ach.name }}</div>
                <div class="unlocked-desc">{{ ach.description }}</div>
              </div>
            </div>
          </div>
        </div>

        <van-button
          type="primary"
          round
          block
          class="success-btn"
          @click="onSuccessClose"
        >
          好的
        </van-button>
      </div>
    </van-popup>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import { useSportsStore } from '@/stores'
import type { Achievement } from '@/types'

const router = useRouter()
const sportsStore = useSportsStore()

const sportTypes = [
  { label: '跑步', value: '跑步', icon: '🏃' },
  { label: '跳绳', value: '跳绳', icon: '⏱️' },
  { label: '游泳', value: '游泳', icon: '🏊' },
  { label: '骑行', value: '骑行', icon: '🚴' },
  { label: '篮球', value: '篮球', icon: '🏀' },
  { label: '其他', value: '其他', icon: '💪' },
]

const quickDurations = [15, 30, 45, 60, 90]

const form = ref({
  type: '跑步',
  duration: 30,
  count: 0,
  note: '',
})

const showSuccess = ref(false)
const newUnlocked = ref<Achievement[]>([])

const canSubmit = computed(() => {
  return form.value.type && form.value.duration > 0
})

function goBack() {
  router.back()
}

function handleCheckin() {
  if (!canSubmit.value) {
    showToast('请完善打卡信息')
    return
  }

  const unlocked = sportsStore.checkin({
    type: form.value.type,
    duration: form.value.duration,
    count: form.value.count,
    note: form.value.note,
  })

  newUnlocked.value = unlocked
  showSuccess.value = true
}

function onSuccessClose() {
  showSuccess.value = false
  setTimeout(() => {
    router.back()
  }, 300)
}

onMounted(() => {
  if (sportsStore.records.length === 0) {
    sportsStore.initMockData()
  }
})
</script>

<style lang="scss" scoped>
.checkin-page {
  min-height: 100vh;
  background: $background-color;
  display: flex;
  flex-direction: column;
}

.checkin-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: $spacing-md $spacing-lg;
  background: $secondary-color;
  color: $white;

  .header-title {
    font-size: $font-size-lg;
    font-weight: 600;
  }
}

.checkin-content {
  flex: 1;
  padding: $spacing-lg;
  padding-bottom: 100px;
}

.section-card {
  @include card;
  margin-bottom: $spacing-lg;

  .section-label {
    font-size: $font-size-md;
    font-weight: 600;
    color: $text-color;
    margin-bottom: $spacing-md;

    .optional {
      font-size: $font-size-sm;
      font-weight: normal;
      color: $text-muted-color;
    }
  }
}

.type-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: $spacing-md;
}

.type-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: $spacing-md;
  border-radius: $border-radius-md;
  background: $background-color;
  border: 2px solid transparent;
  transition: all 0.3s ease;
  cursor: pointer;

  &.active {
    background: rgba(212, 137, 94, 0.1);
    border-color: $secondary-color;
  }

  .type-icon {
    font-size: 32px;
    margin-bottom: $spacing-xs;
  }

  .type-name {
    font-size: $font-size-sm;
    color: $text-color;
  }
}

.duration-input {
  display: flex;
  justify-content: center;
  padding: $spacing-md 0;
}

.quick-durations {
  display: flex;
  flex-wrap: wrap;
  gap: $spacing-sm;
  margin-top: $spacing-md;

  .quick-tag {
    padding: $spacing-xs $spacing-md;
    background: $background-color;
    border-radius: $border-radius-full;
    font-size: $font-size-sm;
    color: $text-light-color;
    cursor: pointer;
    transition: all 0.3s ease;

    &.active {
      background: $secondary-color;
      color: $white;
    }
  }
}

.count-input {
  padding: 0;
  background: transparent !important;

  :deep(.van-field__control) {
    background: $background-color;
    padding: $spacing-md;
    border-radius: $border-radius-md;
  }
}

.note-input {
  padding: 0;
  background: transparent !important;

  :deep(.van-field__control) {
    background: $background-color;
    padding: $spacing-md;
    border-radius: $border-radius-md;
  }
}

.checkin-footer {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: $spacing-md $spacing-lg;
  padding-bottom: calc(#{$spacing-md} + #{$safe-area-bottom});
  background: $white;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.05);
}

.success-popup {
  .success-icon {
    margin-bottom: $spacing-lg;
    animation: bounceIn 0.6s ease;
  }

  .success-title {
    font-size: $font-size-xl;
    font-weight: 700;
    color: $text-color;
    margin-bottom: $spacing-sm;
  }

  .success-desc {
    font-size: $font-size-md;
    color: $text-light-color;
    margin-bottom: $spacing-xl;
  }

  .unlocked-section {
    background: rgba(212, 137, 94, 0.1);
    border-radius: $border-radius-lg;
    padding: $spacing-lg;
    margin-bottom: $spacing-xl;
    text-align: left;

    .unlocked-title {
      font-size: $font-size-md;
      font-weight: 600;
      color: $secondary-color;
      margin-bottom: $spacing-md;
      text-align: center;
    }

    .unlocked-list {
      display: flex;
      flex-direction: column;
      gap: $spacing-md;
    }

    .unlocked-item {
      display: flex;
      align-items: center;
      gap: $spacing-md;

      .unlocked-icon {
        width: 48px;
        height: 48px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: $white;
        border-radius: $border-radius-full;
        color: $secondary-color;
      }

      .unlocked-info {
        flex: 1;

        .unlocked-name {
          font-size: $font-size-md;
          font-weight: 600;
          color: $text-color;
        }

        .unlocked-desc {
          font-size: $font-size-sm;
          color: $text-light-color;
          margin-top: 2px;
        }
      }
    }
  }

  .success-btn {
    background: $secondary-color;
    border-color: $secondary-color;
  }
}

@keyframes bounceIn {
  0% {
    transform: scale(0);
    opacity: 0;
  }
  50% {
    transform: scale(1.2);
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}

:deep(.van-button--primary) {
  background: $secondary-color;
  border-color: $secondary-color;
}

:deep(.van-stepper__plus),
:deep(.van-stepper__minus) {
  background: $secondary-color;
  color: $white;
  border-color: $secondary-color;
}
</style>
