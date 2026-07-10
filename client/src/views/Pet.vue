<template>
  <div class="pet-page">
    <div class="pet-header">
      <div class="header-bg"></div>
      <div class="header-content">
        <div class="pet-info">
          <div class="pet-avatar-wrapper">
            <div class="pet-emoji" :class="happinessStatus">{{ petEmoji }}</div>
            <div class="pet-level">Lv.{{ pet.level }}</div>
          </div>
          <div class="pet-name">{{ pet.name }}</div>
          <div class="pet-stats">
            <div class="stat-item">
              <span class="stat-icon">🍖</span>
              <div class="stat-bar">
                <div class="stat-fill hunger" :style="{ width: pet.hunger + '%' }"></div>
              </div>
              <span class="stat-value">{{ pet.hunger }}%</span>
            </div>
            <div class="stat-item">
              <span class="stat-icon">😊</span>
              <div class="stat-bar">
                <div class="stat-fill happiness" :style="{ width: pet.happiness + '%' }"></div>
              </div>
              <span class="stat-value">{{ pet.happiness }}%</span>
            </div>
          </div>
          <div class="exp-bar">
            <div class="exp-fill" :style="{ width: expProgress + '%' }"></div>
          </div>
          <div class="exp-text">{{ pet.exp }}/{{ pet.maxExp }} EXP</div>
        </div>
      </div>
    </div>

    <div class="coins-display">
      <div class="coins-item">
        <span class="coins-icon">💰</span>
        <span class="coins-value">{{ pet.coins }}</span>
      </div>
      <div class="claim-all-btn" v-if="completedTasksCount > 0" @click="onClaimAll">
        <span>领取奖励 ({{ completedTasksCount }})</span>
        <van-icon name="arrow" :size="14" />
      </div>
    </div>

    <div class="actions-row">
      <div class="action-card" @click="onFeed">
        <div class="action-icon feed">🍖</div>
        <span class="action-label">喂食</span>
      </div>
      <div class="action-card" @click="onPlay">
        <div class="action-icon play">🎾</div>
        <span class="action-label">玩耍</span>
      </div>
      <div class="action-card" @click="goTo('/pet/shop')">
        <div class="action-icon shop">🛒</div>
        <span class="action-label">商城</span>
      </div>
      <div class="action-card" @click="goTo('/pet/rewards')">
        <div class="action-icon rewards">🎁</div>
        <span class="action-label">奖励</span>
      </div>
    </div>

    <div class="section">
      <div class="section-header">
        <h3>每日任务</h3>
        <span class="section-tag">完成领取奖励</span>
      </div>
      <div class="task-list">
        <div
          v-for="task in dailyTasks"
          :key="task.id"
          class="task-item"
          :class="{ completed: task.completed, claimed: task.claimed }"
        >
          <div class="task-icon" :class="task.type">
            <span>{{ taskIcon(task.type) }}</span>
          </div>
          <div class="task-info">
            <h4 class="task-title">{{ task.title }}</h4>
            <p class="task-desc">{{ task.description }}</p>
            <div class="task-progress">
              <div class="progress-bar">
                <div class="progress-fill" :style="{ width: (task.progress / task.target * 100) + '%' }"></div>
              </div>
              <span class="progress-text">{{ task.progress }}/{{ task.target }}{{ task.unit }}</span>
            </div>
          </div>
          <div class="task-reward">
            <span class="reward-coins">💰{{ task.coinsReward }}</span>
            <span class="reward-exp">⭐{{ task.expReward }}</span>
          </div>
          <van-button
            v-if="task.completed && !task.claimed"
            size="small"
            type="primary"
            @click="onClaimTask(task.id)"
          >
            领取
          </van-button>
          <span v-else-if="task.claimed" class="claimed-text">已领取</span>
        </div>
      </div>
    </div>

    <div class="section">
      <div class="section-header">
        <h3>本周目标</h3>
        <span class="section-tag">{{ formatDeadline }}</span>
      </div>
      <div class="goal-list">
        <div
          v-for="goal in weeklyGoals"
          :key="goal.id"
          class="goal-item"
          :class="{ completed: goal.completed, claimed: goal.claimed }"
        >
          <div class="goal-icon" :class="goal.type">
            <span>{{ goalIcon(goal.type) }}</span>
          </div>
          <div class="goal-info">
            <h4 class="goal-title">{{ goal.title }}</h4>
            <p class="goal-desc">{{ goal.description }}</p>
            <div class="goal-progress">
              <div class="progress-bar">
                <div class="progress-fill" :style="{ width: (goal.current / goal.target * 100) + '%' }"></div>
              </div>
              <span class="progress-text">{{ goal.current }}/{{ goal.target }}{{ goal.unit }}</span>
            </div>
          </div>
          <div class="goal-reward">
            <span class="reward-coins">💰{{ goal.coinsReward }}</span>
            <span class="reward-exp">⭐{{ goal.expReward }}</span>
          </div>
          <van-button
            v-if="goal.completed && !goal.claimed"
            size="small"
            type="primary"
            @click="onClaimGoal(goal.id)"
          >
            领取
          </van-button>
          <span v-else-if="goal.claimed" class="claimed-text">已领取</span>
        </div>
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
const expProgress = computed(() => petStore.expProgress)
const happinessStatus = computed(() => petStore.happinessStatus)
const petEmoji = computed(() => petStore.petEmoji)
const dailyTasks = computed(() => petStore.dailyTasks)
const weeklyGoals = computed(() => petStore.weeklyGoals)
const completedTasksCount = computed(() => petStore.completedTasksCount)

const formatDeadline = computed(() => {
  const goal = weeklyGoals.value[0]
  if (goal) {
    return `截止 ${goal.deadline.slice(5)}`
  }
  return ''
})

function taskIcon(type: string): string {
  const icons: Record<string, string> = {
    study: '📚',
    sports: '⚽',
    mood: '😊',
    interest: '🎨',
    health: '❤️',
  }
  return icons[type] || '📝'
}

function goalIcon(type: string): string {
  const icons: Record<string, string> = {
    study: '📚',
    sports: '🏃',
    reading: '📖',
    habit: '✅',
    travel: '✈️',
  }
  return icons[type] || '🎯'
}

function goTo(path: string) {
  router.push(path)
}

function onFeed() {
  if (petStore.feedPet()) {
    showToast('喂食成功！宠物很开心~')
  } else {
    showToast('宠物已经吃饱啦~')
  }
}

function onPlay() {
  if (petStore.playPet()) {
    showToast('玩耍成功！宠物心情变好了~')
  } else {
    showToast('宠物现在很开心，不需要玩耍~')
  }
}

function onClaimTask(taskId: string) {
  if (petStore.claimTask(taskId)) {
    showToast('领取成功！')
  } else {
    showToast('领取失败')
  }
}

function onClaimAll() {
  const count = petStore.claimAllTasks()
  showToast(`成功领取 ${count} 个任务奖励！`)
}

function onClaimGoal(goalId: string) {
  if (petStore.claimGoal(goalId)) {
    showToast('目标达成！领取成功~')
  } else {
    showToast('领取失败')
  }
}
</script>

<style lang="scss" scoped>
.pet-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #E8F3EC 0%, #F5F9F5 100%);
  padding-bottom: calc(#{$tabbar-height} + #{$safe-area-bottom} + #{$spacing-xl});
}

.pet-header {
  position: relative;
  overflow: hidden;

  .header-bg {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 280px;
    background: linear-gradient(135deg, #5A8F6E 0%, #7AAE8E 50%, #9CC4A8 100%);
    border-radius: 0 0 40px 40px;
  }

  .header-content {
    position: relative;
    z-index: 1;
    padding-top: calc(#{$header-height} + #{$spacing-sm});
    padding-left: $spacing-lg;
    padding-right: $spacing-lg;
    padding-bottom: $spacing-xl;
  }

  .pet-info {
    display: flex;
    flex-direction: column;
    align-items: center;

    .pet-avatar-wrapper {
      position: relative;
      margin-bottom: $spacing-md;

      .pet-emoji {
        font-size: 100px;
        animation: bounce 2s ease-in-out infinite;

        &.happy {
          animation: bounce 1.5s ease-in-out infinite;
        }

        &.sad {
          animation: none;
          filter: grayscale(30%);
        }
      }

      .pet-level {
        position: absolute;
        bottom: -4px;
        right: -10px;
        background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%);
        color: #fff;
        font-size: 12px;
        font-weight: 600;
        padding: 2px 8px;
        border-radius: 10px;
        box-shadow: 0 2px 8px rgba(255, 165, 0, 0.4);
      }
    }

    .pet-name {
      font-size: 20px;
      font-weight: 600;
      color: #fff;
      margin-bottom: $spacing-sm;
    }

    .pet-stats {
      display: flex;
      gap: $spacing-lg;
      width: 100%;
      margin-bottom: $spacing-sm;

      .stat-item {
        flex: 1;
        display: flex;
        align-items: center;
        gap: 6px;

        .stat-icon {
          font-size: 16px;
        }

        .stat-bar {
          flex: 1;
          height: 8px;
          background: rgba(255, 255, 255, 0.3);
          border-radius: 4px;
          overflow: hidden;

          .stat-fill {
            height: 100%;
            border-radius: 4px;
            transition: width 0.3s ease;

            &.hunger {
              background: linear-gradient(90deg, #FF6B6B, #FF8E53);
            }

            &.happiness {
              background: linear-gradient(90deg, #4ECDC4, #44A08D);
            }
          }
        }

        .stat-value {
          font-size: 12px;
          color: rgba(255, 255, 255, 0.9);
          font-weight: 500;
          width: 36px;
          text-align: right;
        }
      }
    }

    .exp-bar {
      width: 100%;
      height: 6px;
      background: rgba(255, 255, 255, 0.3);
      border-radius: 3px;
      overflow: hidden;
      margin-bottom: 4px;

      .exp-fill {
        height: 100%;
        background: linear-gradient(90deg, #FFD700, #FFA500);
        border-radius: 3px;
        transition: width 0.3s ease;
      }
    }

    .exp-text {
      font-size: 12px;
      color: rgba(255, 255, 255, 0.8);
    }
  }
}

@keyframes bounce {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-10px);
  }
}

.coins-display {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #fff;
  margin: -$spacing-md $spacing-lg $spacing-md;
  border-radius: $border-radius-xl;
  padding: $spacing-md $spacing-lg;
  box-shadow: $shadow-md;
  position: relative;
  z-index: 2;

  .coins-item {
    display: flex;
    align-items: center;
    gap: 8px;

    .coins-icon {
      font-size: 24px;
    }

    .coins-value {
      font-size: 20px;
      font-weight: 700;
      color: #FFD700;
    }
  }

  .claim-all-btn {
    display: flex;
    align-items: center;
    gap: 4px;
    background: linear-gradient(135deg, #5A8F6E 0%, #7AAE8E 100%);
    color: #fff;
    padding: 8px 16px;
    border-radius: 20px;
    font-size: 13px;
    font-weight: 500;
    @include tap-scale;

    svg {
      transform: rotate(90deg);
    }
  }
}

.actions-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: $spacing-sm;
  padding: 0 $spacing-lg;
  margin-bottom: $spacing-lg;

  .action-card {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    background: #fff;
    padding: $spacing-md 0;
    border-radius: $border-radius-lg;
    box-shadow: $shadow-sm;
    @include tap-scale;

    .action-icon {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 24px;

      &.feed {
        background: linear-gradient(135deg, #FFE8E8 0%, #FFD4D4 100%);
      }

      &.play {
        background: linear-gradient(135deg, #E8EEF2 0%, #D4DFE7 100%);
      }

      &.shop {
        background: linear-gradient(135deg, #FFF0E5 0%, #FFDBC4 100%);
      }

      &.rewards {
        background: linear-gradient(135deg, #E8F3EC 0%, #D4E9DB 100%);
      }
    }

    .action-label {
      font-size: $font-size-xs;
      color: $text-color;
      font-weight: 500;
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

.task-list,
.goal-list {
  background: #fff;
  border-radius: $border-radius-xl;
  overflow: hidden;
  box-shadow: $shadow-sm;

  .task-item,
  .goal-item {
    display: flex;
    align-items: center;
    gap: $spacing-md;
    padding: $spacing-md $spacing-lg;
    border-bottom: 1px solid $border-color;
    position: relative;

    &:last-child {
      border-bottom: none;
    }

    &.completed {
      opacity: 0.7;
    }

    &.claimed {
      opacity: 0.5;
    }

    .task-icon,
    .goal-icon {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 18px;
      flex-shrink: 0;

      &.study {
        background: linear-gradient(135deg, #E8F3EC 0%, #D4E9DB 100%);
      }

      &.sports {
        background: linear-gradient(135deg, #FFF0E5 0%, #FFDBC4 100%);
      }

      &.mood {
        background: linear-gradient(135deg, #E8EEF2 0%, #D4DFE7 100%);
      }

      &.interest {
        background: linear-gradient(135deg, #F5EDE7 0%, #E8D8CC 100%);
      }

      &.health {
        background: linear-gradient(135deg, #FFE8E8 0%, #FFD4D4 100%);
      }

      &.reading {
        background: linear-gradient(135deg, #E8F3EC 0%, #D4E9DB 100%);
      }

      &.habit {
        background: linear-gradient(135deg, #FFF5EB 0%, #FFE8D6 100%);
      }

      &.travel {
        background: linear-gradient(135deg, #FFF0E5 0%, #FFDBC4 100%);
      }
    }

    .task-info,
    .goal-info {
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
        margin: 0 0 6px 0;
      }

      .task-progress,
      .goal-progress {
        display: flex;
        align-items: center;
        gap: 8px;

        .progress-bar {
          flex: 1;
          height: 6px;
          background: $border-color;
          border-radius: 3px;
          overflow: hidden;

          .progress-fill {
            height: 100%;
            background: linear-gradient(90deg, #5A8F6E, #7AAE8E);
            border-radius: 3px;
            transition: width 0.3s ease;
          }
        }

        .progress-text {
          font-size: 11px;
          color: $text-muted-color;
          white-space: nowrap;
        }
      }
    }

    .task-reward,
    .goal-reward {
      display: flex;
      flex-direction: column;
      gap: 2px;
      align-items: flex-end;
      margin-right: $spacing-sm;

      .reward-coins,
      .reward-exp {
        font-size: 11px;
        font-weight: 600;
      }

      .reward-coins {
        color: #FFD700;
      }

      .reward-exp {
        color: #9CC4A8;
      }
    }

    .claimed-text {
      font-size: 12px;
      color: $text-muted-color;
    }
  }
}

.bottom-spacer {
  height: $spacing-lg;
}
</style>
