<template>
  <div class="pet-shop-page">
    <div class="shop-header">
      <div class="header-bg"></div>
      <div class="header-content">
        <div class="header-top">
          <van-icon name="arrow-left" @click="goBack" />
          <h2>装扮商城</h2>
          <div class="coins-display">
            <span class="coins-icon">💰</span>
            <span class="coins-value">{{ pet.coins }}</span>
          </div>
        </div>
      </div>
    </div>

    <div class="category-tabs">
      <div
        v-for="category in categories"
        :key="category.value"
        class="tab-item"
        :class="{ active: currentCategory === category.value }"
        @click="currentCategory = category.value"
      >
        {{ category.label }}
      </div>
    </div>

    <div class="skin-grid">
      <div
        v-for="skin in filteredSkins"
        :key="skin.id"
        class="skin-card"
        :class="{ owned: skin.owned, equipped: skin.equipped }"
      >
        <div class="skin-icon">
          <span>{{ skin.icon }}</span>
        </div>
        <div class="skin-info">
          <h4>{{ skin.name }}</h4>
          <p class="skin-category">{{ categoryLabel(skin.category) }}</p>
        </div>
        <div class="skin-action">
          <template v-if="skin.equipped">
            <span class="equipped-badge">已装备</span>
          </template>
          <template v-else-if="skin.owned">
            <van-button size="small" type="primary" @click="onEquip(skin.id)">
              装备
            </van-button>
          </template>
          <template v-else>
            <div class="buy-btn" :class="{ disabled: pet.coins < skin.price }" @click="onBuy(skin.id)">
              <span class="price">💰{{ skin.price }}</span>
              <span class="buy-text">购买</span>
            </div>
          </template>
        </div>
      </div>
    </div>

    <div class="bottom-spacer"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import { usePetStore } from '@/stores/pet'

const router = useRouter()
const petStore = usePetStore()

const pet = computed(() => petStore.pet)
const skins = computed(() => petStore.skins)

const categories = [
  { label: '全部', value: '' },
  { label: '帽子', value: 'hat' },
  { label: '衣服', value: 'clothes' },
  { label: '配饰', value: 'accessory' },
  { label: '背景', value: 'background' },
]

const currentCategory = ref('')

const filteredSkins = computed(() => {
  if (!currentCategory.value) {
    return skins.value
  }
  return skins.value.filter(s => s.category === currentCategory.value)
})

function categoryLabel(category: string): string {
  const labels: Record<string, string> = {
    hat: '帽子',
    clothes: '衣服',
    accessory: '配饰',
    background: '背景',
  }
  return labels[category] || ''
}

function goBack() {
  router.back()
}

function onBuy(skinId: string) {
  const skin = skins.value.find(s => s.id === skinId)
  if (!skin) return

  if (pet.value.coins < skin.price) {
    showToast('金币不足，加油完成任务赚取金币吧~')
    return
  }

  if (petStore.buySkin(skinId)) {
    showToast('购买成功！')
  } else {
    showToast('购买失败')
  }
}

function onEquip(skinId: string) {
  petStore.equipSkin(skinId)
  showToast('装备成功！')
}
</script>

<style lang="scss" scoped>
.pet-shop-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #FFF0E5 0%, #FFF9F5 100%);
  padding-bottom: calc(#{$tabbar-height} + #{$safe-area-bottom} + #{$spacing-xl});
}

.shop-header {
  position: relative;
  overflow: hidden;

  .header-bg {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 160px;
    background: linear-gradient(135deg, #D4895E 0%, #E8A07E 50%, #F5C6A8 100%);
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
}

.category-tabs {
  display: flex;
  gap: $spacing-sm;
  padding: 0 $spacing-lg;
  margin-bottom: $spacing-lg;
  overflow-x: auto;

  .tab-item {
    flex-shrink: 0;
    padding: 8px 16px;
    background: #fff;
    border-radius: 20px;
    font-size: $font-size-sm;
    color: $text-light-color;
    font-weight: 500;
    transition: all 0.2s;

    &.active {
      background: linear-gradient(135deg, #D4895E 0%, #E8A07E 100%);
      color: #fff;
    }
  }
}

.skin-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: $spacing-md;
  padding: 0 $spacing-lg;

  .skin-card {
    background: #fff;
    border-radius: $border-radius-xl;
    padding: $spacing-md;
    box-shadow: $shadow-sm;
    border: 2px solid transparent;
    transition: all 0.2s;

    &.owned {
      border-color: rgba(90, 143, 110, 0.3);
    }

    &.equipped {
      border-color: #5A8F6E;
      background: linear-gradient(135deg, #F0F7F2 0%, #FFF 100%);
    }

    .skin-icon {
      width: 64px;
      height: 64px;
      border-radius: 50%;
      background: linear-gradient(135deg, #FFF0E5 0%, #FFE0C8 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto $spacing-sm;
      font-size: 32px;
    }

    .skin-info {
      text-align: center;
      margin-bottom: $spacing-sm;

      h4 {
        font-size: $font-size-md;
        font-weight: 600;
        color: $text-color;
        margin: 0 0 2px 0;
      }

      .skin-category {
        font-size: $font-size-xs;
        color: $text-muted-color;
        margin: 0;
      }
    }

    .skin-action {
      text-align: center;

      .equipped-badge {
        display: inline-block;
        background: linear-gradient(135deg, #5A8F6E 0%, #7AAE8E 100%);
        color: #fff;
        font-size: 12px;
        padding: 4px 12px;
        border-radius: 10px;
      }

      .buy-btn {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
        background: linear-gradient(135deg, #D4895E 0%, #E8A07E 100%);
        color: #fff;
        padding: 6px 12px;
        border-radius: 20px;
        font-size: 13px;
        font-weight: 500;
        margin: 0 auto;
        width: fit-content;
        @include tap-scale;

        &.disabled {
          opacity: 0.5;
          pointer-events: none;
        }

        .price {
          font-size: 12px;
        }
      }
    }
  }
}

.bottom-spacer {
  height: $spacing-lg;
}
</style>
