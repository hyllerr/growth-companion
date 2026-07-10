<template>
  <div class="page-container record-page">
    <AppHeader title="录入数据" back-path="/health" />

    <div class="page-content">
      <!-- 类型选择 -->
      <div class="type-selector">
        <div
          v-for="t in types"
          :key="t.key"
          :class="['type-item', { active: recordType === t.key }]"
          @click="recordType = t.key"
        >
          <van-icon :name="t.icon" :size="22" />
          <span>{{ t.label }}</span>
        </div>
      </div>

      <!-- 体检表单 -->
      <div v-if="recordType === 'checkup'" class="form-section">
        <van-cell-group inset>
          <van-field v-model="form.recordDate" label="日期" readonly @click="showDatePicker = true" />
          <van-field v-model="form.grade" label="学期/年级" placeholder="如：三年级上学期" />
          <van-field v-model.number="form.height" type="digit" label="身高" placeholder="cm" />
          <van-field v-model.number="form.weight" type="digit" label="体重" placeholder="kg" />
          <van-field v-model="form.visionLeft" label="左眼视力" placeholder="如：5.0" />
          <van-field v-model="form.visionRight" label="右眼视力" placeholder="如：5.0" />
          <van-field v-model="form.dental" label="牙齿情况" placeholder="如：龋齿1颗" />
          <van-field v-model="form.hearing" label="听力情况" placeholder="如：正常" />
          <van-field
            v-model="form.doctorNotes"
            label="医生建议"
            type="textarea"
            placeholder="医生的建议或备注"
            rows="3"
          />
        </van-cell-group>
      </div>

      <!-- 体测表单 -->
      <div v-else class="form-section">
        <van-cell-group inset>
          <van-field v-model="form.recordDate" label="日期" readonly @click="showDatePicker = true" />
          <van-field v-model="form.grade" label="学期/年级" placeholder="如：三年级上学期" />
          <van-field v-model.number="form.height" type="digit" label="身高" placeholder="cm" />
          <van-field v-model.number="form.weight" type="digit" label="体重" placeholder="kg" />
        </van-cell-group>

        <div class="fitness-section-title">体测项目</div>
        <van-cell-group inset>
          <div v-for="item in fitnessItems" :key="item.item" class="fitness-form-item">
            <div class="fitness-form-info">
              <span class="fitness-form-name">{{ FITNESS_CONFIG[item.item].label }}</span>
              <span class="fitness-form-unit">{{ FITNESS_CONFIG[item.item].unit }}</span>
            </div>
            <div class="fitness-form-input">
              <van-stepper
                v-model="item.value"
                :min="0"
                :step="item.item === '50m' || item.item === '800m_1000m' ? 0.1 : 1"
                :decimal-length="item.item === '50m' || item.item === '800m_1000m' ? 1 : 0"
              />
            </div>
          </div>
        </van-cell-group>
      </div>

      <!-- 提交按钮 -->
      <div class="submit-area">
        <van-button round block type="primary" size="large" @click="onSubmit">
          保存
        </van-button>
      </div>
    </div>

    <!-- 日期选择 -->
    <van-popup v-model:show="showDatePicker" position="bottom" round>
      <van-date-picker
        :model-value="selectedDate"
        type="date"
        title="选择日期"
        :max-date="new Date()"
        @confirm="onDateConfirm"
        @cancel="showDatePicker = false"
      />
    </van-popup>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import { AppHeader } from '@/components/common'
import { useHealthStore, FITNESS_CONFIG } from '@/stores/health'
import { useChildStore } from '@/stores/child'
import { formatDate } from '@/utils/date'
import type { FitnessItemData } from '@/types'

const router = useRouter()
const healthStore = useHealthStore()
const childStore = useChildStore()

const recordType = ref<'checkup' | 'fitness'>('checkup')
const showDatePicker = ref(false)
const selectedDate = ref<string[]>(formatDate(new Date()).split('-'))

const types = [
  { key: 'checkup' as const, label: '体检数据', icon: 'smile-o' },
  { key: 'fitness' as const, label: '体测数据', icon: 'fire-o' },
]

const form = ref({
  recordDate: formatDate(new Date()),
  grade: '',
  height: undefined as number | undefined,
  weight: undefined as number | undefined,
  visionLeft: '',
  visionRight: '',
  dental: '',
  hearing: '',
  doctorNotes: '',
})

const fitnessItems = ref<FitnessItemData[]>([
  { item: '50m', value: 0, unit: '秒' },
  { item: 'rope_skipping', value: 0, unit: '个' },
  { item: 'sit_up', value: 0, unit: '个' },
  { item: 'sit_reach', value: 0, unit: 'cm' },
  { item: 'lung_capacity', value: 0, unit: 'ml' },
  { item: 'standing_jump', value: 0, unit: 'cm' },
])

function onDateConfirm({ selectedValues }: { selectedValues: string[] }) {
  form.value.recordDate = selectedValues.join('-')
  selectedDate.value = selectedValues
  showDatePicker.value = false
}

function onSubmit() {
  if (!form.value.recordDate) {
    showToast('请选择日期')
    return
  }

  const bmi =
    form.value.height && form.value.weight
      ? Math.round((form.value.weight / Math.pow(form.value.height / 100, 2)) * 10) / 10
      : undefined

  let fitnessData: FitnessItemData[] | undefined

  if (recordType.value === 'fitness') {
    fitnessData = fitnessItems.value
      .filter((fi) => fi.value > 0)
      .map((fi) => ({
        ...fi,
        score: Math.round((Math.random() * 20 + 70)),
        level: healthStore.calcLevel(fi.item, fi.value),
      }))
  }

  const newRecord = {
    id: `h${Date.now()}`,
    userId: 'u1',
    childId: childStore.currentChildId!,
    type: recordType.value,
    recordDate: form.value.recordDate,
    grade: form.value.grade || undefined,
    height: form.value.height,
    weight: form.value.weight,
    bmi,
    visionLeft: form.value.visionLeft || undefined,
    visionRight: form.value.visionRight || undefined,
    dental: form.value.dental || undefined,
    hearing: form.value.hearing || undefined,
    fitnessItems: fitnessData,
    doctorNotes: form.value.doctorNotes || undefined,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }

  healthStore.addRecord(newRecord)
  showToast('保存成功')
  router.push('/health')
}
</script>

<style lang="scss" scoped>
.record-page {
  background: $background-color;
  min-height: 100vh;
}

.page-content {
  padding: $spacing-lg;
}

.type-selector {
  display: flex;
  gap: $spacing-md;
  margin-bottom: $spacing-lg;

  .type-item {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: $spacing-xs;
    padding: $spacing-md $spacing-lg;
    background: $white;
    border-radius: $border-radius-xl;
    border: 2px solid transparent;
    transition: all 0.2s;
    color: $text-light-color;
    font-size: $font-size-sm;

    &.active {
      border-color: #6B8EAF;
      color: #6B8EAF;
      font-weight: 600;
      background: rgba(107, 142, 175, 0.05);
    }
  }
}

.form-section {
  :deep(.van-cell-group) {
    margin-bottom: $spacing-md;
  }
}

.fitness-section-title {
  font-size: $font-size-md;
  font-weight: 600;
  color: $text-color;
  margin: $spacing-lg $spacing-md $spacing-md;
}

.fitness-form-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: $spacing-sm $spacing-lg;
  border-bottom: 1px solid $border-color;

  &:last-child {
    border-bottom: none;
  }

  .fitness-form-info {
    .fitness-form-name {
      font-size: $font-size-sm;
      color: $text-color;
      font-weight: 500;
    }

    .fitness-form-unit {
      font-size: $font-size-xs;
      color: $text-light-color;
      margin-left: $spacing-xs;
    }
  }
}

.submit-area {
  margin: $spacing-xl $spacing-lg;
}
</style>
