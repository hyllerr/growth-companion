<template>
  <div class="child-switcher">
    <div class="switcher-trigger" @click="showPopup = true">
      <van-image
        round
        width="44"
        height="44"
        :src="currentAvatar"
        class="trigger-avatar"
      />
      <div class="trigger-info">
        <span class="trigger-name">{{ currentChild?.name || '选择孩子' }}</span>
        <van-icon name="arrow-down" :size="14" color="currentColor" />
      </div>
    </div>

    <van-popup
      v-model:show="showPopup"
      position="top"
      round
      :style="{ padding: '0', borderRadius: '0 0 24px 24px' }"
      closeable
      close-icon-position="top-right"
    >
      <div class="switcher-popup">
        <div class="popup-header">
          <span class="popup-title">选择孩子</span>
        </div>
        <div class="child-list">
          <div
            v-for="child in sortedChildren"
            :key="child.id"
            class="child-item"
            :class="{ active: child.id === currentChildId }"
            @click="onSelectChild(child.id)"
          >
            <van-image
              round
              width="52"
              height="52"
              :src="getAvatar(child)"
              class="child-avatar"
            />
            <div class="child-info">
              <div class="child-name-row">
                <span class="child-name">{{ child.name }}</span>
                <span v-if="child.id === currentChildId" class="active-tag">当前</span>
              </div>
              <div class="child-desc">
                {{ getAge(child.birthday) }}岁
                <template v-if="child.grade"> · {{ child.grade }}</template>
              </div>
            </div>
            <van-icon
              v-if="child.id === currentChildId"
              name="success"
              :size="22"
              color="#5A8F6E"
              class="check-icon"
            />
          </div>
        </div>
        <div class="popup-footer" @click="goToManage">
          <div class="manage-entry">
            <van-icon name="setting-o" :size="20" color="#5A8F6E" />
            <span class="manage-text">管理孩子</span>
          </div>
          <van-icon name="arrow" :size="16" color="#9AA8A0" />
        </div>
      </div>
    </van-popup>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useChildStore } from '@/stores/child'

const router = useRouter()
const childStore = useChildStore()

const showPopup = ref(false)

const currentChild = computed(() => childStore.currentChild)
const currentChildId = computed(() => childStore.currentChildId)
const sortedChildren = computed(() => childStore.sortedChildren)

const currentAvatar = computed(() => {
  if (!currentChild.value) return 'https://api.dicebear.com/7.x/avataaars/svg?seed=default'
  return childStore.getAvatar(currentChild.value)
})

function getAvatar(child: any) {
  return childStore.getAvatar(child)
}

function getAge(birthday: string) {
  return childStore.getAge(birthday)
}

function onSelectChild(id: string) {
  childStore.setCurrentChild(id)
  showPopup.value = false
}

function goToManage() {
  showPopup.value = false
  router.push('/children')
}
</script>

<style lang="scss" scoped>
.child-switcher {
  .switcher-trigger {
    display: flex;
    align-items: center;
    gap: 8px;
    background: rgba(255, 255, 255, 0.2);
    backdrop-filter: blur(10px);
    border-radius: 9999px;
    padding: 4px 12px 4px 4px;
    @include tap-scale;

    .trigger-avatar {
      border: 2px solid rgba(255, 255, 255, 0.5);
    }

    .trigger-info {
      display: flex;
      align-items: center;
      gap: 4px;
      color: #fff;

      .trigger-name {
        font-size: 14px;
        font-weight: 600;
        max-width: 80px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    }
  }

  .switcher-popup {
    background: #fff;
    padding-top: 20px;

    .popup-header {
      padding: 0 20px 16px;

      .popup-title {
        font-size: 18px;
        font-weight: 600;
        color: #2C3E33;
      }
    }

    .child-list {
      padding: 0 12px;
      max-height: 400px;
      overflow-y: auto;

      .child-item {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 12px;
        border-radius: 16px;
        margin-bottom: 8px;
        @include tap-scale;

        &.active {
          background: linear-gradient(135deg, rgba(90, 143, 110, 0.1) 0%, rgba(122, 174, 142, 0.1) 100%);
        }

        .child-avatar {
          flex-shrink: 0;
          border: 2px solid #E5E2DC;
        }

        .child-info {
          flex: 1;
          min-width: 0;

          .child-name-row {
            display: flex;
            align-items: center;
            gap: 8px;
            margin-bottom: 4px;

            .child-name {
              font-size: 16px;
              font-weight: 600;
              color: #2C3E33;
            }

            .active-tag {
              font-size: 10px;
              color: #5A8F6E;
              background: rgba(90, 143, 110, 0.15);
              padding: 2px 8px;
              border-radius: 9999px;
              font-weight: 500;
            }
          }

          .child-desc {
            font-size: 13px;
            color: #6B7B70;
          }
        }

        .check-icon {
          flex-shrink: 0;
        }
      }
    }

    .popup-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 16px 20px;
      margin: 8px 12px 20px;
      background: #F8F6F2;
      border-radius: 16px;
      @include tap-scale;

      .manage-entry {
        display: flex;
        align-items: center;
        gap: 10px;

        .manage-text {
          font-size: 15px;
          font-weight: 500;
          color: #2C3E33;
        }
      }
    }
  }
}
</style>
