<template>
  <div class="user-page">
    <div class="user-header">
      <div class="header-bg"></div>
      <div class="header-content">
        <div class="user-info-row" @click="onProfileClick">
          <div class="user-avatar">
            <van-image round width="64" height="64" :src="avatarUrl" />
          </div>
          <div class="user-info">
            <h2 class="user-name">{{ userInfo?.nickname || '未登录' }}</h2>
            <p class="user-desc">
              <template v-if="userInfo">
                <span class="role-tag">{{ roleText }}</span>
                <span class="role-divider">|</span>
                {{ childrenCountText }}
              </template>
              <template v-else>
                点击登录，开启成长之旅
              </template>
            </p>
          </div>
          <van-icon name="arrow" :size="18" color="#fff" class="arrow-icon" />
        </div>
        <div class="role-switch-row" v-if="userInfo">
          <van-switch
            :checked="isParent"
            @change="onRoleSwitch"
            active-color="#5A8F6E"
            inactive-color="#9CC4A8"
          />
          <span class="switch-label">{{ isParent ? '家长模式' : '孩子模式' }}</span>
        </div>
      </div>
    </div>

    <div class="stats-card">
      <div class="stat-item" @click="goTo('/study')">
        <span class="stat-num">{{ studyStats.totalCount }}</span>
        <span class="stat-label">错题数</span>
      </div>
      <div class="stat-divider"></div>
      <div class="stat-item" @click="goTo('/interest')">
        <span class="stat-num">{{ interestWorksCount }}</span>
        <span class="stat-label">作品数</span>
      </div>
      <div class="stat-divider"></div>
      <div class="stat-item" @click="goTo('/mood')">
        <span class="stat-num">{{ moodRecordsCount }}</span>
        <span class="stat-label">心情记录</span>
      </div>
      <div class="stat-divider"></div>
      <div class="stat-item" @click="goTo('/sports')">
        <span class="stat-num">{{ totalCheckinDays }}</span>
        <span class="stat-label">总打卡</span>
      </div>
    </div>

    <div class="section">
      <div class="section-title">功能列表</div>
      <van-cell-group inset class="menu-group">
        <van-cell
          v-if="isParent"
          title="孩子管理"
          is-link
          @click="goTo('/children')"
        >
          <template #icon>
            <div class="menu-icon children">
              <van-icon name="friends-o" :size="20" />
            </div>
          </template>
          <template #right-icon>
            <span class="children-count">{{ childrenCount }}个孩子</span>
          </template>
        </van-cell>
        <van-cell
          title="我的成就"
          is-link
          icon="medal-o"
          @click="onAchievementClick"
        >
          <template #icon>
            <div class="menu-icon achievement">
              <van-icon name="medal-o" :size="20" />
            </div>
          </template>
        </van-cell>
        <van-cell
          title="成长周报"
          is-link
          @click="goTo('/report')"
        >
          <template #icon>
            <div class="menu-icon report">
              <van-icon name="chart-trending-o" :size="20" />
            </div>
          </template>
        </van-cell>
        <van-cell
          v-if="isParent"
          title="数据导出"
          is-link
          @click="onExportClick"
        >
          <template #icon>
            <div class="menu-icon export">
              <van-icon name="download-o" :size="20" />
            </div>
          </template>
        </van-cell>
        <van-cell
          title="体检体测"
          is-link
          @click="goTo('/health')"
        >
          <template #icon>
            <div class="menu-icon health">
              <van-icon name="shield-o" :size="20" />
            </div>
          </template>
        </van-cell>
        <van-cell
          title="旅行足迹"
          is-link
          @click="goTo('/trip')"
        >
          <template #icon>
            <div class="menu-icon trip">
              <van-icon name="location-o" :size="20" />
            </div>
          </template>
        </van-cell>
        <van-cell
          v-if="isParent"
          title="提醒设置"
          is-link
          @click="onReminderClick"
        >
          <template #icon>
            <div class="menu-icon reminder">
              <van-icon name="bell-o" :size="20" />
            </div>
          </template>
        </van-cell>
      </van-cell-group>
    </div>

    <div class="section">
      <div class="section-title">设置</div>
      <van-cell-group inset class="menu-group">
        <van-cell
          title="账号安全"
          is-link
          @click="onAccountClick"
        >
          <template #icon>
            <div class="menu-icon account">
              <van-icon name="shield-o" :size="20" />
            </div>
          </template>
        </van-cell>
        <van-cell
          title="隐私设置"
          is-link
          @click="onPrivacyClick"
        >
          <template #icon>
            <div class="menu-icon privacy">
              <van-icon name="lock" :size="20" />
            </div>
          </template>
        </van-cell>
        <van-cell
          title="清除缓存"
          is-link
          @click="onClearCache"
        >
          <template #icon>
            <div class="menu-icon cache">
              <van-icon name="delete-o" :size="20" />
            </div>
          </template>
          <template #right-icon>
            <span class="cache-size">{{ cacheSize }}</span>
          </template>
        </van-cell>
      </van-cell-group>
    </div>

    <div class="section">
      <van-cell-group inset class="menu-group">
        <van-cell
          title="关于我们"
          is-link
          @click="onAboutClick"
        >
          <template #icon>
            <div class="menu-icon about">
              <van-icon name="info-o" :size="20" />
            </div>
          </template>
        </van-cell>
        <van-cell
          title="意见反馈"
          is-link
          @click="onFeedbackClick"
        >
          <template #icon>
            <div class="menu-icon feedback">
              <van-icon name="comment-o" :size="20" />
            </div>
          </template>
        </van-cell>
      </van-cell-group>
    </div>

    <div v-if="userInfo" class="logout-section">
      <van-button block round type="default" @click="onLogout" class="logout-btn">
        退出登录
      </van-button>
    </div>

    <div class="version-info">
      <span>成长记录 v1.0.0</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showConfirmDialog, showToast, showLoadingToast, closeToast } from 'vant'
import { useUserStore, useStudyStore, useSportsStore, useInterestStore, useMoodStore, useChildStore } from '@/stores'

const router = useRouter()
const userStore = useUserStore()
const studyStore = useStudyStore()
const sportsStore = useSportsStore()
const interestStore = useInterestStore()
const moodStore = useMoodStore()
const childStore = useChildStore()

const cacheSize = ref('12.5 MB')

const userInfo = computed(() => userStore.userInfo)
const avatarUrl = computed(
  () =>
    userInfo.value?.avatar ||
    `https://api.dicebear.com/7.x/avataaars/svg?seed=${userInfo.value?.nickname || 'user'}`
)

const childrenCount = computed(() => childStore.children.length)
const childrenCountText = computed(() => {
  const count = childrenCount.value
  return count > 0 ? `${count}个孩子` : '还没有添加孩子'
})

const isParent = computed(() => userStore.isParent)
const roleText = computed(() => (isParent.value ? '👨‍👩‍👧‍👦 家长' : '👶 孩子'))

const studyStats = computed(() => studyStore.statistics)
const interestWorksCount = computed(() => interestStore.worksCount)
const moodRecordsCount = computed(() => moodStore.statistics?.recordsCount || 0)
const totalCheckinDays = computed(() => {
  return sportsStore.statistics?.totalDays || 0
})

function goTo(path: string) {
  router.push(path)
}

function onProfileClick() {
  showToast('个人资料功能开发中')
}

function onRoleSwitch(value: boolean) {
  userStore.toggleRole()
  showToast(value ? '已切换到家长模式' : '已切换到孩子模式')
}

function onAchievementClick() {
  showToast('成就系统开发中')
}

function onExportClick() {
  showToast('数据导出功能开发中')
}

function onReminderClick() {
  showToast('提醒设置功能开发中')
}

function onAccountClick() {
  showToast('账号安全功能开发中')
}

function onPrivacyClick() {
  showToast('隐私设置功能开发中')
}

async function onClearCache() {
  try {
    await showConfirmDialog({
      title: '清除缓存',
      message: '确定要清除缓存吗？清除后本地数据将被删除。',
    })
    showLoadingToast({ message: '清除中...', forbidClick: true })
    setTimeout(() => {
      cacheSize.value = '0 MB'
      closeToast()
      showToast('缓存已清除')
    }, 1000)
  } catch {
    // 取消
  }
}

function onAboutClick() {
  showToast('关于我们功能开发中')
}

function onFeedbackClick() {
  showToast('意见反馈功能开发中')
}

async function onLogout() {
  try {
    await showConfirmDialog({
      title: '提示',
      message: '确定要退出登录吗？',
    })
    userStore.logout()
    showToast('已退出登录')
  } catch {
    // 取消
  }
}

onMounted(() => {
  childStore.initMockData()
  studyStore.fetchRecords()
  studyStore.fetchStatistics()
  sportsStore.initMockData()
  interestStore.initMockData()
  moodStore.initMockData()
  moodStore.fetchStatistics()

  if (!userStore.userInfo) {
    userStore.setUserInfo({
      id: '1',
      nickname: '小明同学',
      avatar: '',
      gender: 'male',
    })
  }
})
</script>

<style lang="scss" scoped>
.user-page {
  min-height: 100vh;
  min-height: 100dvh;
  background: $background-color;
  padding-bottom: calc(#{$tabbar-height} + #{$safe-area-bottom} + #{$spacing-xl});

  .user-header {
    position: relative;
    overflow: hidden;

    .header-bg {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 220px;
      background: linear-gradient(135deg, $primary-color 0%, #7AAE8E 50%, #9CC4A8 100%);
      border-radius: 0 0 32px 32px;
    }

    .header-content {
      position: relative;
      z-index: 1;
      padding-top: calc(#{$header-height} + #{$spacing-lg});
      padding-left: $spacing-lg;
      padding-right: $spacing-lg;
      padding-bottom: $spacing-xxl;
    }

    .user-info-row {
      display: flex;
      align-items: center;
      gap: $spacing-md;
      @include tap-scale;

      .user-avatar {
        flex-shrink: 0;
        border: 3px solid rgba(255, 255, 255, 0.3);
        border-radius: 50%;
        overflow: hidden;
      }

      .user-info {
        flex: 1;
        min-width: 0;

        .user-name {
          font-size: 20px;
          font-weight: 600;
          color: $white;
          margin-bottom: 4px;
        }

        .user-desc {
          font-size: $font-size-sm;
          color: rgba(255, 255, 255, 0.85);
          display: flex;
          align-items: center;
          gap: 6px;

          .role-tag {
            background: rgba(255, 255, 255, 0.25);
            padding: 2px 8px;
            border-radius: 10px;
            font-size: 11px;
          }

          .role-divider {
            opacity: 0.5;
          }
        }
      }

      .arrow-icon {
        flex-shrink: 0;
        opacity: 0.7;
      }
    }

    .role-switch-row {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: $spacing-sm;
      margin-top: $spacing-sm;
      padding-right: $spacing-sm;

      .switch-label {
        font-size: $font-size-sm;
        color: rgba(255, 255, 255, 0.9);
        font-weight: 500;
      }
    }
  }

  .stats-card {
    display: flex;
    align-items: center;
    background: $white;
    margin: -$spacing-lg $spacing-lg $spacing-lg;
    border-radius: $border-radius-xl;
    padding: $spacing-lg 0;
    box-shadow: $shadow-md;
    position: relative;
    z-index: 2;

    .stat-item {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      @include tap-scale;

      .stat-num {
        font-size: 22px;
        font-weight: 700;
        color: $primary-color;
        line-height: 1.2;
      }

      .stat-label {
        font-size: $font-size-xs;
        color: $text-light-color;
        margin-top: 4px;
      }
    }

    .stat-divider {
      width: 1px;
      height: 32px;
      background: $border-color;
    }
  }

  .section {
    margin-bottom: $spacing-md;

    .section-title {
      font-size: $font-size-sm;
      color: $text-light-color;
      padding: 0 $spacing-lg;
      margin-bottom: $spacing-sm;
      font-weight: 500;
    }
  }

  .menu-group {
    margin: 0 $spacing-lg;
    border-radius: $border-radius-lg !important;
    overflow: hidden;

    :deep(.van-cell) {
      padding: $spacing-md $spacing-lg;
      font-size: $font-size-md;
    }

    :deep(.van-cell__right-icon) {
      color: $text-muted-color;
    }
  }

  .menu-icon {
    width: 32px;
    height: 32px;
    border-radius: $border-radius-md;
    @include flex-center;
    margin-right: $spacing-sm;

    &.children {
      background: linear-gradient(135deg, #E8F3EC 0%, #D4E9DB 100%);
      color: $primary-color;
    }

    &.achievement {
      background: linear-gradient(135deg, #FFF0E5 0%, #FFDBC4 100%);
      color: $secondary-color;
    }

    &.report {
      background: linear-gradient(135deg, #E8F3EC 0%, #D4E9DB 100%);
      color: $primary-color;
    }

    &.export {
      background: linear-gradient(135deg, #E8EEF2 0%, #D4DFE7 100%);
      color: #6B8E9F;
    }

    &.reminder {
      background: linear-gradient(135deg, #FFF5EB 0%, #FFE8D6 100%);
      color: #B89B72;
    }

    &.account {
      background: linear-gradient(135deg, #E8F3EC 0%, #D4E9DB 100%);
      color: $primary-color;
    }

    &.privacy {
      background: linear-gradient(135deg, #F5EDE7 0%, #E8D8CC 100%);
      color: #9F7F6B;
    }

    &.cache {
      background: linear-gradient(135deg, #FFE8E8 0%, #FFD4D4 100%);
      color: #E57373;
    }

    &.about {
      background: linear-gradient(135deg, #E8EEF2 0%, #D4DFE7 100%);
      color: #6B8E9F;
    }

    &.health {
      background: linear-gradient(135deg, #E8EEF4 0%, #D4DFEB 100%);
      color: #6B8EAF;
    }

    &.trip {
      background: linear-gradient(135deg, #FFF0E5 0%, #FFDBC4 100%);
      color: #D4895E;
    }

    &.feedback {
      background: linear-gradient(135deg, #FFF0E5 0%, #FFDBC4 100%);
      color: $secondary-color;
    }
  }

  .cache-size {
    font-size: $font-size-sm;
    color: $text-muted-color;
    margin-right: $spacing-xs;
  }

  .children-count {
    font-size: $font-size-sm;
    color: $text-muted-color;
    margin-right: $spacing-xs;
  }

  .logout-section {
    padding: $spacing-lg;
    margin-top: $spacing-md;

    .logout-btn {
      background: $white;
      border-color: $border-color;
      color: $error-color;
      font-weight: 500;
    }
  }

  .version-info {
    text-align: center;
    font-size: $font-size-xs;
    color: $text-muted-color;
    padding-top: $spacing-md;
    padding-bottom: $spacing-lg;
  }
}
</style>
