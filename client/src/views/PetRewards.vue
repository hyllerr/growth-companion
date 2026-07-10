<template>
  <div class="pet-rewards-page">
    <div class="rewards-header">
      <div class="header-bg"></div>
      <div class="header-content">
        <div class="header-top">
          <van-icon name="arrow-left" @click="goBack" />
          <h2>奖励兑换</h2>
          <div class="coins-display">
            <span class="coins-icon">💰</span>
            <span class="coins-value">{{ pet.coins }}</span>
          </div>
        </div>
        <div class="header-tip">
          <span class="tip-icon">💡</span>
          <span>完成任务赚取金币，兑换家长奖励！</span>
        </div>
      </div>
    </div>

    <div class="section">
      <div class="section-header">
        <h3>家长奖励</h3>
        <span class="section-tag">与家长约定的奖励</span>
      </div>
      <div class="rewards-list">
        <div
          v-for="reward in parentRewards"
          :key="reward.id"
          class="reward-item"
          :class="{ claimed: reward.claimed, disabled: pet.coins < reward.requiredCoins && !reward.claimed }"
        >
          <div class="reward-icon">🎁</div>
          <div class="reward-info">
            <h4>{{ reward.title }}</h4>
            <p>{{ reward.description }}</p>
            <div class="reward-cost">
              <span class="cost-icon">💰</span>
              <span class="cost-value">{{ reward.requiredCoins }}</span>
              <span class="cost-text">金币</span>
            </div>
          </div>
          <div class="reward-action">
            <template v-if="reward.claimed">
              <span class="claimed-badge">已兑换</span>
            </template>
            <template v-else>
              <van-button
                size="small"
                type="primary"
                :disabled="pet.coins < reward.requiredCoins"
                @click="onClaimReward(reward.id)"
              >
                兑换
              </van-button>
            </template>
          </div>
        </div>
      </div>
    </div>

    <div class="section">
      <div class="section-header">
        <h3>假期计划</h3>
        <span class="section-tag">寒暑假专属目标</span>
      </div>
      <div class="holiday-card">
        <div class="holiday-icon">🌴</div>
        <div class="holiday-info">
          <h4>暑假计划</h4>
          <p class="holiday-date">2026年7月 - 8月</p>
          <div class="holiday-stats">
            <span class="stat-item">📚 学习目标: 完成暑假作业</span>
            <span class="stat-item">🏃 运动目标: 每周运动4天</span>
            <span class="stat-item">✈️ 旅行目标: 家庭旅行1次</span>
          </div>
        </div>
        <van-button size="small" @click="onHolidayPlan">查看详情</van-button>
      </div>
    </div>

    <div class="bottom-spacer"></div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import { usePetStore } from '@/stores/pet'

const router = useRouter()
const petStore = usePetStore()

const pet = computed(() => petStore.pet)
const parentRewards = computed(() => petStore.parentRewards)

function goBack() {
  router.back()
}

function onClaimReward(rewardId: string) {
  const reward = parentRewards.value.find(r => r.id === rewardId)
  if (!reward) return

  if (pet.value.coins < reward.requiredCoins) {
    showToast('金币不足，继续加油赚取金币吧~')
    return
  }

  if (petStore.claimParentReward(rewardId)) {
    showToast('兑换成功！请找家长兑现奖励~')
  } else {
    showToast('兑换失败')
  }
}

function onHolidayPlan() {
  showToast('假期计划功能开发中')
}
</script>

<style lang="scss" scoped>
.pet-rewards-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #E8F3EC 0%, #F5F9F5 100%);
  padding-bottom: calc(#{$tabbar-height} + #{$safe-area-bottom} + #{$spacing-xl});
}

.rewards-header {
  position: relative;
  overflow: hidden;

  .header-bg {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 180px;
    background: linear-gradient(135deg, #5A8F6E 0%, #7AAE8E 50%, #9CC4A8 100%);
    border-radius: 0 0 32px 32px;
  }

  .header-content {
    position: relative;
    z-index: 1;
    padding-top: calc(#{$header-height} + #{$spacing-sm});
    padding-left: $spacing-lg;
    padding-right: $spacing-lg;
    padding-bottom: $spacing-lg;
  }

  .header-top {
    display: flex;
    align-items: center;
    justify-content: space-between;

    h2 {
      font-size: 18px;
      font-weight: 600;
      color: #fff;
      margin: 0;
    }

    .coins-display {
      display: flex;
      align-items: center;
      gap: 4px;
      background: rgba(255, 255, 255, 0.25);
      padding: 6px 12px;
      border-radius: 20px;

      .coins-icon {
        font-size: 16px;
      }

      .coins-value {
        font-size: 14px;
        font-weight: 600;
        color: #FFD700;
      }
    }

    svg {
      color: #fff;
      font-size: 20px;
    }
  }

  .header-tip {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-top: $spacing-md;
    background: rgba(255, 255, 255, 0.2);
    padding: 10px 14px;
    border-radius: 12px;
    font-size: $font-size-sm;
    color: #fff;

    .tip-icon {
      font-size: 18px;
    }
  }
}

.section {
  padding: 0 $spacing-lg;
  margin-bottom: $spacing-lg;

  .section-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: $spacing-md;

    h3 {
      font-size: $font-size-lg;
      font-weight: 600;
      color: $text-color;
      margin: 0;
    }

    .section-tag {
      font-size: $font-size-xs;
      color: $text-muted-color;
      background: rgba(90, 143, 110, 0.1);
      padding: 2px 8px;
      border-radius: 10px;
    }
  }
}

.rewards-list {
  background: #fff;
  border-radius: $border-radius-xl;
  overflow: hidden;
  box-shadow: $shadow-sm;

  .reward-item {
    display: flex;
    align-items: center;
    gap: $spacing-md;
    padding: $spacing-md $spacing-lg;
    border-bottom: 1px solid $border-color;
    position: relative;

    &:last-child {
      border-bottom: none;
    }

    &.claimed {
      opacity: 0.5;
    }

    &.disabled {
      .reward-action {
        opacity: 0.5;
      }
    }

    .reward-icon {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      background: linear-gradient(135deg, #FFF0E5 0%, #FFDBC4 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 24px;
      flex-shrink: 0;
    }

    .reward-info {
      flex: 1;
      min-width: 0;

      h4 {
        font-size: $font-size-md;
        font-weight: 600;
        color: $text-color;
        margin: 0 0 4px 0;
      }

      p {
        font-size: $font-size-xs;
        color: $text-light-color;
        margin: 0 0 8px 0;
      }

      .reward-cost {
        display: flex;
        align-items: center;
        gap: 4px;

        .cost-icon {
          font-size: 14px;
        }

        .cost-value {
          font-size: 14px;
          font-weight: 600;
          color: #FFD700;
        }

        .cost-text {
          font-size: 12px;
          color: $text-muted-color;
        }
      }
    }

    .reward-action {
      .claimed-badge {
        display: inline-block;
        background: linear-gradient(135deg, #5A8F6E 0%, #7AAE8E 100%);
        color: #fff;
        font-size: 12px;
        padding: 4px 12px;
        border-radius: 10px;
      }
    }
  }
}

.holiday-card {
  background: linear-gradient(135deg, #FFF0E5 0%, #FFE8D6 100%);
  border-radius: $border-radius-xl;
  padding: $spacing-lg;
  display: flex;
  align-items: center;
  gap: $spacing-md;
  box-shadow: $shadow-sm;

  .holiday-icon {
    width: 56px;
    height: 56px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.8);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 28px;
    flex-shrink: 0;
  }

  .holiday-info {
    flex: 1;
    min-width: 0;

    h4 {
      font-size: $font-size-lg;
      font-weight: 600;
      color: $text-color;
      margin: 0 0 4px 0;
    }

    .holiday-date {
      font-size: $font-size-xs;
      color: $text-light-color;
      margin-bottom: 8px;
      display: block;
    }

    .holiday-stats {
      display: flex;
      flex-direction: column;
      gap: 2px;

      .stat-item {
        font-size: 12px;
        color: $text-light-color;
      }
    }
  }
}

.bottom-spacer {
  height: $spacing-lg;
}
</style>
