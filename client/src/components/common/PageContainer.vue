<template>
  <div class="page-container" :class="{ 'with-tabbar': showTabbar }">
    <slot></slot>
  </div>
</template>

<script setup lang="ts">
interface Props {
  showTabbar?: boolean
}

withDefaults(defineProps<Props>(), {
  showTabbar: false,
})
</script>

<style lang="scss" scoped>
.page-container {
  width: 100%;
  min-height: 100vh;
  min-height: 100dvh;
  padding-top: $header-height;
  padding-bottom: $spacing-lg;
  background-color: $background-color;
  -webkit-overflow-scrolling: touch;
  overflow-scrolling: touch;
  overflow-x: hidden;
  overflow-y: auto;

  &.with-tabbar {
    padding-bottom: calc(#{$tabbar-height} + #{$safe-area-bottom} + #{$spacing-lg});
  }
}
</style>
