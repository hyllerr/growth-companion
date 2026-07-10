<template>
  <div class="page-container upload-page">
    <AppHeader title="记录旅行" back-path="/trip" />

    <div class="page-content">
      <!-- 基本信息表单 -->
      <van-cell-group inset class="form-group">
        <van-field v-model="form.title" label="旅行名称" placeholder="如：北京故宫之旅" required />
        <van-field v-model="form.location" label="目的地" placeholder="如：北京" required />
        <van-field
          v-model="form.startDate"
          label="开始日期"
          readonly
          required
          @click="showStartPicker = true"
        />
        <van-field
          v-model="form.endDate"
          label="结束日期"
          readonly
          required
          @click="showEndPicker = true"
        />
      </van-cell-group>

      <!-- 旅行类型 -->
      <div class="type-section">
        <div class="section-title">旅行类型</div>
        <div class="type-grid">
          <div
            v-for="type in tripTypes"
            :key="type.key"
            :class="['type-item', { active: form.type === type.key }]"
            @click="form.type = type.key"
          >
            <div class="type-icon" :style="{ background: type.color }">
              <van-icon :name="type.icon" :size="24" />
            </div>
            <span class="type-label">{{ type.label }}</span>
          </div>
        </div>
      </div>

      <!-- 旅行照片 -->
      <div class="photo-section">
        <div class="section-title">旅行照片</div>
        <div class="photo-grid">
          <div
            v-for="(photo, index) in form.photos"
            :key="index"
            class="photo-item"
          >
            <van-image width="100%" height="100" fit="cover" :src="photo.url" radius="8px" />
            <div class="photo-delete" @click="removePhoto(index)">
              <van-icon name="delete-o" :size="16" />
            </div>
          </div>
          <div v-if="form.photos.length < 9" class="photo-add" @click="addPhoto">
            <van-icon name="photograph" :size="24" />
            <span>添加照片</span>
          </div>
        </div>
      </div>

      <!-- 同行人员 -->
      <van-cell-group inset class="form-group">
        <van-field
          v-model="companionsInput"
          label="同行人员"
          placeholder="如：爸爸、妈妈、妹妹"
          @blur="parseCompanions"
        />
      </van-cell-group>

      <!-- 旅行亮点 -->
      <div class="highlights-section">
        <div class="section-title">旅行亮点</div>
        <div class="highlights-input">
          <van-field
            v-model="highlightInput"
            placeholder="输入亮点后点击添加"
            :right-icon="highlightInput ? 'plus' : ''"
            @click-right-icon="addHighlight"
          />
        </div>
        <div v-if="form.highlights.length > 0" class="highlights-tags">
          <van-tag
            v-for="(h, index) in form.highlights"
            :key="index"
            type="primary"
            size="medium"
            closeable
            @close="removeHighlight(index)"
          >
            {{ h }}
          </van-tag>
        </div>
      </div>

      <!-- 旅行感想 -->
      <van-cell-group inset class="form-group">
        <van-field
          v-model="form.feeling"
          label="旅行感想"
          type="textarea"
          placeholder="记录这次旅行的感受和收获..."
          rows="3"
          autosize
        />
      </van-cell-group>

      <!-- 提交按钮 -->
      <div class="submit-area">
        <van-button round block type="primary" size="large" @click="onSubmit">
          保存旅行记录
        </van-button>
      </div>
    </div>

    <!-- 日期选择器 -->
    <van-popup v-model:show="showStartPicker" position="bottom" round>
      <van-date-picker
        :model-value="selectedStartDate"
        type="date"
        title="选择开始日期"
        :max-date="new Date()"
        @confirm="onStartConfirm"
        @cancel="showStartPicker = false"
      />
    </van-popup>

    <van-popup v-model:show="showEndPicker" position="bottom" round>
      <van-date-picker
        :model-value="selectedEndDate"
        type="date"
        title="选择结束日期"
        :max-date="new Date()"
        @confirm="onEndConfirm"
        @cancel="showEndPicker = false"
      />
    </van-popup>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import { AppHeader } from '@/components/common'
import { useTripStore, TRIP_TYPE_CONFIG } from '@/stores/trip'
import type { TripType, TripPhoto } from '@/types'

const router = useRouter()
const tripStore = useTripStore()

const form = ref({
  title: '',
  location: '',
  startDate: '',
  endDate: '',
  type: 'family' as TripType,
  photos: [] as TripPhoto[],
  companions: [] as string[],
  highlights: [] as string[],
  feeling: '',
})

const companionsInput = ref('')
const highlightInput = ref('')
const showStartPicker = ref(false)
const showEndPicker = ref(false)
const selectedStartDate = ref<string[]>(new Date().toISOString().split('T')[0].split('-'))
const selectedEndDate = ref<string[]>(new Date().toISOString().split('T')[0].split('-'))

const tripTypes = Object.entries(TRIP_TYPE_CONFIG).map(([key, value]) => ({
  key: key as TripType,
  ...value,
}))

function onStartConfirm({ selectedValues }: { selectedValues: string[] }) {
  form.value.startDate = selectedValues.join('-')
  selectedStartDate.value = selectedValues
  showStartPicker.value = false
}

function onEndConfirm({ selectedValues }: { selectedValues: string[] }) {
  form.value.endDate = selectedValues.join('-')
  selectedEndDate.value = selectedValues
  showEndPicker.value = false
}

function addPhoto() {
  const mockPhotos = [
    'https://images.unsplash.com/photo-1488085061387-422e29b40080?w=600&h=400&fit=crop',
    'https://images.unsplash.com/photo-1508804185872-a7badfc280ad?w=600&h=400&fit=crop',
    'https://images.unsplash.com/photo-1507525428034-b723cf961f3e?w=600&h=400&fit=crop',
    'https://images.unsplash.com/photo-1538428494232-9c0d8a5df9f2?w=600&h=400&fit=crop',
  ]
  const randomUrl = mockPhotos[Math.floor(Math.random() * mockPhotos.length)]
  form.value.photos.push({ url: randomUrl })
}

function removePhoto(index: number) {
  form.value.photos.splice(index, 1)
}

function parseCompanions() {
  if (companionsInput.value) {
    form.value.companions = companionsInput.value.split(/[,、，]/).map(s => s.trim()).filter(Boolean)
  }
}

function addHighlight() {
  if (highlightInput.value) {
    form.value.highlights.push(highlightInput.value.trim())
    highlightInput.value = ''
  }
}

function removeHighlight(index: number) {
  form.value.highlights.splice(index, 1)
}

function onSubmit() {
  if (!form.value.title) {
    showToast('请输入旅行名称')
    return
  }
  if (!form.value.location) {
    showToast('请输入目的地')
    return
  }
  if (!form.value.startDate || !form.value.endDate) {
    showToast('请选择旅行日期')
    return
  }

  tripStore.addTrip({
    childId: '',
    title: form.value.title,
    location: form.value.location,
    startDate: form.value.startDate,
    endDate: form.value.endDate,
    type: form.value.type,
    photos: form.value.photos,
    companions: form.value.companions.length > 0 ? form.value.companions : undefined,
    highlights: form.value.highlights.length > 0 ? form.value.highlights : undefined,
    feeling: form.value.feeling || undefined,
  })

  showToast('保存成功')
  router.push('/trip')
}
</script>

<style lang="scss" scoped>
.upload-page {
  background: $background-color;
  min-height: 100vh;
}

.page-content {
  padding: $spacing-lg;
}

.form-group {
  margin-bottom: $spacing-lg;
}

.type-section, .photo-section, .highlights-section {
  margin-bottom: $spacing-lg;
}

.section-title {
  font-size: $font-size-md;
  font-weight: 600;
  color: $text-color;
  margin-bottom: $spacing-md;
  padding-left: $spacing-sm;
}

.type-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: $spacing-md;

  .type-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: $spacing-sm;
    padding: $spacing-md;
    background: $white;
    border-radius: $border-radius-xl;
    border: 2px solid transparent;
    transition: all 0.2s;

    &.active {
      border-color: #D4895E;
      background: rgba(212, 137, 94, 0.1);
    }

    .type-icon {
      width: 48px;
      height: 48px;
      border-radius: $border-radius-lg;
      @include flex-center;
      color: $white;
    }

    .type-label {
      font-size: $font-size-sm;
      color: $text-color;
    }
  }
}

.photo-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: $spacing-md;

  .photo-item {
    position: relative;
    aspect-ratio: 1;

    .photo-delete {
      position: absolute;
      top: 4px;
      right: 4px;
      width: 24px;
      height: 24px;
      border-radius: 50%;
      background: rgba(0, 0, 0, 0.6);
      @include flex-center;
      color: $white;
    }
  }

  .photo-add {
    aspect-ratio: 1;
    background: $white;
    border-radius: $border-radius-lg;
    @include flex-center;
    flex-direction: column;
    gap: $spacing-xs;
    color: $text-light-color;
    border: 1px dashed $border-color;
    font-size: $font-size-sm;
  }
}

.highlights-input {
  margin-bottom: $spacing-sm;
}

.highlights-tags {
  display: flex;
  flex-wrap: wrap;
  gap: $spacing-sm;
}

.submit-area {
  margin: $spacing-xl $spacing-lg;
}
</style>