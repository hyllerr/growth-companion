<template>
  <div class="app-header">
    <div class="header-left" @click="handleLeftClick">
      <van-icon v-if="showBack" name="arrow-left" :size="20" />
    </div>
    <div class="header-title">
      <slot name="title">{{ title }}</slot>
    </div>
    <div class="header-right" @click="handleRightClick">
      <slot name="right">
        <van-icon v-if="rightIcon" :name="rightIcon" :size="20" />
      </slot>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'

interface Props {
  title?: string
  showBack?: boolean
  rightIcon?: string
}

const props = withDefaults(defineProps<Props>(), {
  title: '',
  showBack: false,
  rightIcon: '',
})

const emit = defineEmits<{
  leftClick: []
  rightClick: []
}>()

const router = useRouter()

function handleLeftClick() {
  if (props.showBack) {
    router.back()
  } else {
    emit('leftClick')
  }
}

function handleRightClick() {
  emit('rightClick')
}
</script>

<style lang="scss" scoped>
.app-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: $header-height;
  padding-top: env(safe-area-inset-top);
  padding-left: calc(#{$spacing-md} + env(safe-area-inset-left));
  padding-right: calc(#{$spacing-md} + env(safe-area-inset-right));
  background: $white;
  box-shadow: $shadow-sm;
  backdrop-filter: saturate(180%) blur(20px);
  -webkit-backdrop-filter: saturate(180%) blur(20px);

  .header-left,
  .header-right {
    width: 40px;
    height: $header-height;
    display: flex;
    align-items: center;
    justify-content: center;
    color: $text-color;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }

  .header-title {
    flex: 1;
    text-align: center;
    font-size: $font-size-lg;
    font-weight: 600;
    color: $text-color;
    @include text-ellipsis;
  }
}
</style>
