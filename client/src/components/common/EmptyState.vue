<template>
  <div class="empty-state">
    <van-icon :name="icon" :size="size" color="#9AA8A0" />
    <p class="empty-text">{{ text }}</p>
    <slot></slot>
  </div>
</template>

<script setup lang="ts">
interface Props {
  icon?: string
  text?: string
  size?: string | number
}

withDefaults(defineProps<Props>(), {
  icon: 'description-o',
  text: '暂无数据',
  size: 64,
})
</script>

<style lang="scss" scoped>
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: $spacing-xxl * 2 $spacing-lg;

  .empty-text {
    margin-top: $spacing-md;
    font-size: $font-size-md;
    color: $text-muted-color;
  }
}
</style>
