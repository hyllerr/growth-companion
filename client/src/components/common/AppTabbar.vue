<template>
  <van-tabbar v-model="active" route active-color="#5A8F6E" safe-area-inset-bottom>
    <van-tabbar-item to="/home" icon="home-o">首页</van-tabbar-item>
    <van-tabbar-item to="/study">
  <template #icon>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
      <polyline points="14 2 14 8 20 8"></polyline>
      <line x1="16" y1="13" x2="8" y2="13"></line>
      <line x1="16" y1="17" x2="8" y2="17"></line>
      <polyline points="10 9 9 9 8 9"></polyline>
    </svg>
  </template>
  学习
</van-tabbar-item>
    <van-tabbar-item to="/sports" icon="fire-o">运动</van-tabbar-item>
    <van-tabbar-item to="/interest" icon="star-o">兴趣</van-tabbar-item>
    <van-tabbar-item to="/pet">
      <template #icon>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
          <circle cx="12" cy="7" r="4"></circle>
          <path d="M15 12a3 3 0 1 1-6 0"></path>
        </svg>
      </template>
      萌宠
    </van-tabbar-item>
    <van-tabbar-item to="/ai">
      <template #icon>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20">
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
          <circle cx="8" cy="12" r="2"></circle>
          <circle cx="16" cy="12" r="2"></circle>
          <path d="M7 16l3 2 4-4 3 2"></path>
        </svg>
      </template>
      AI助手
    </van-tabbar-item>
    <van-tabbar-item to="/user" icon="user-o">我的</van-tabbar-item>
  </van-tabbar>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const active = ref(route.path)

watch(
  () => route.path,
  (val) => {
    active.value = val
  }
)
</script>

<style lang="scss" scoped>
:deep(.van-tabbar) {
  padding-left: env(safe-area-inset-left);
  padding-right: env(safe-area-inset-right);
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.05);
}
</style>
