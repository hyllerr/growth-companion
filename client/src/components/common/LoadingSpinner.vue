<template>
  <div class="loading-spinner" :class="{ fullscreen }">
    <van-loading :size="size" color="#5A8F6E" type="spinner" />
    <p v-if="text" class="loading-text">{{ text }}</p>
  </div>
</template>

<script setup lang="ts">
interface Props {
  size?: string | number
  text?: string
  fullscreen?: boolean
}

withDefaults(defineProps<Props>(), {
  size: 32,
  text: '',
  fullscreen: false,
})
</script>

<style lang="scss" scoped>
.loading-spinner {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: $spacing-xl;

  &.fullscreen {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 999;
    background: rgba(255, 255, 255, 0.8);
  }

  .loading-text {
    margin-top: $spacing-sm;
    font-size: $font-size-sm;
    color: $text-light-color;
  }
}
</style>
