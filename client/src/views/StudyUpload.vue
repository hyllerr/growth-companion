<template>
  <div class="page-container">
    <AppHeader title="上传错题" showBack />
    <div class="page-content">
      <div v-if="step === 1" class="upload-step">
        <div class="upload-area" @click="chooseImage">
          <div v-if="!imageUrl" class="upload-placeholder">
            <van-icon name="photograph" :size="48" class="upload-icon" />
            <span class="upload-text">点击拍照或选择相册</span>
            <span class="upload-hint">支持 JPG、PNG 格式</span>
          </div>
          <img v-else :src="imageUrl" class="preview-img" alt="预览图片" />
        </div>

        <div v-if="imageUrl" class="action-buttons">
          <van-button round icon="replay" @click="retake">
            重新选择
          </van-button>
          <van-button type="primary" round icon="crop" @click="showCropper = true">
            裁剪图片
          </van-button>
        </div>

        <div class="section-title">选择学科</div>
        <div class="subject-grid">
          <div
            v-for="subject in subjectList"
            :key="subject"
            class="subject-item"
            :class="{ active: selectedSubject === subject }"
            @click="selectedSubject = subject"
          >
            <span>{{ subject }}</span>
          </div>
        </div>

        <van-button
          type="primary"
          round
          block
          :disabled="!imageUrl || !selectedSubject"
          @click="startRecognition"
        >
          开始识别
        </van-button>
      </div>

      <div v-if="step === 2" class="recognition-step">
        <div class="recognition-animation">
          <div class="scan-wrap">
            <img :src="imageUrl" class="scan-img" alt="扫描图片" />
            <div class="scan-line"></div>
          </div>
        </div>
        <div class="recognition-text">
          <van-loading size="24px" color="#5A8F6E" />
          <span>AI 正在识别中...</span>
        </div>
        <div class="recognition-steps">
          <div
            v-for="(item, index) in recognitionSteps"
            :key="index"
            class="step-item"
            :class="{ done: currentStep > index, active: currentStep === index }"
          >
            <van-icon :name="currentStep > index ? 'checked' : 'circle'" :size="16" />
            <span>{{ item }}</span>
          </div>
        </div>
      </div>

      <div v-if="step === 3 && result" class="result-step">
        <div class="result-header">
          <van-icon name="checked-circle" :size="48" color="#52c41a" />
          <span class="result-title">识别成功</span>
        </div>

        <div class="result-card">
          <div class="card-title">
            <van-icon name="photo-o" />
            <span>题目图片</span>
          </div>
          <img :src="result.imageUrl" class="result-img" alt="题目图片" />
        </div>

        <div class="result-card">
          <div class="card-title">
            <van-icon name="description" />
            <span>题目内容</span>
          </div>
          <p class="question-text">{{ result.questionText }}</p>
        </div>

        <div class="result-card">
          <div class="card-title">
            <van-icon name="tag" />
            <span>相关知识点</span>
          </div>
          <div class="kp-tags">
            <span v-for="kp in result.knowledgePoints" :key="kp" class="kp-tag">
              {{ kp }}
            </span>
          </div>
        </div>

        <div class="result-card">
          <div class="card-title">
            <van-icon name="bulb-o" />
            <span>AI 分析</span>
          </div>
          <p class="ai-analysis">{{ result.aiAnalysis }}</p>
        </div>

        <div class="result-actions">
          <van-button round icon="replay" @click="resetUpload">
            重新上传
          </van-button>
          <van-button type="primary" round icon="eye-o" @click="goToDetail">
            查看详情
          </van-button>
        </div>
      </div>
    </div>

    <input
      ref="fileInputRef"
      type="file"
      accept="image/*"
      style="display: none"
      @change="handleFileChange"
    />

    <van-popup v-model:show="showCropper" position="bottom" round :style="{ height: '80%' }">
      <div class="cropper-popup">
        <div class="cropper-header">
          <span @click="showCropper = false">取消</span>
          <span class="cropper-title">裁剪图片</span>
          <span class="confirm-text" @click="confirmCrop">确定</span>
        </div>
        <div class="cropper-content">
          <img :src="imageUrl" class="crop-img" alt="裁剪图片" />
          <div class="crop-overlay">
            <div class="crop-frame"></div>
          </div>
        </div>
        <div class="cropper-tip">拖动调整裁剪区域</div>
      </div>
    </van-popup>
  </div>
</template>

<script setup lang="ts">
import { ref, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import { AppHeader } from '@/components/common'
import { useStudyStore } from '@/stores'
import type { StudyRecord } from '@/types'

const router = useRouter()
const studyStore = useStudyStore()

const fileInputRef = ref<HTMLInputElement | null>(null)
const step = ref(1)
const imageUrl = ref('')
const selectedSubject = ref('')
const showCropper = ref(false)
const result = ref<StudyRecord | null>(null)
const currentStep = ref(0)
let recognitionTimer: ReturnType<typeof setInterval> | null = null

const subjectList = ['数学', '物理', '化学', '英语', '语文', '生物', '历史', '地理']

const recognitionSteps = ['图片预处理', 'OCR文字识别', '知识点提取', 'AI分析生成']

function chooseImage() {
  fileInputRef.value?.click()
}

function handleFileChange(e: Event) {
  const target = e.target as HTMLInputElement
  const file = target.files?.[0]
  if (file) {
    const reader = new FileReader()
    reader.onload = (e) => {
      imageUrl.value = e.target?.result as string
    }
    reader.readAsDataURL(file)
  }
}

function retake() {
  imageUrl.value = ''
  if (fileInputRef.value) {
    fileInputRef.value.value = ''
  }
}

function confirmCrop() {
  showCropper.value = false
  showToast('裁剪成功（模拟）')
}

async function startRecognition() {
  if (!imageUrl.value || !selectedSubject.value) return

  step.value = 2
  currentStep.value = 0

  recognitionTimer = setInterval(() => {
    if (currentStep.value < recognitionSteps.length - 1) {
      currentStep.value++
    }
  }, 500)

  try {
    const newRecord = await studyStore.uploadWrongQuestion(imageUrl.value, selectedSubject.value)
    result.value = newRecord
    step.value = 3
    studyStore.fetchStatistics()
  } finally {
    if (recognitionTimer) {
      clearInterval(recognitionTimer)
      recognitionTimer = null
    }
  }
}

function resetUpload() {
  step.value = 1
  imageUrl.value = ''
  selectedSubject.value = ''
  result.value = null
  currentStep.value = 0
  if (fileInputRef.value) {
    fileInputRef.value.value = ''
  }
}

function goToDetail() {
  if (result.value) {
    router.replace(`/study/${result.value.id}`)
  }
}

onUnmounted(() => {
  if (recognitionTimer) {
    clearInterval(recognitionTimer)
  }
})
</script>

<style lang="scss" scoped>
.page-content {
  padding: $spacing-md;
  padding-bottom: calc(#{$spacing-xxl} + #{$safe-area-bottom});
}

.upload-step {
  .upload-area {
    @include card;
    @include flex-center;
    flex-direction: column;
    height: 200px;
    margin-bottom: $spacing-lg;
    overflow: hidden;
    @include tap-scale;

    .upload-placeholder {
      display: flex;
      flex-direction: column;
      align-items: center;

      .upload-icon {
        color: $primary-color;
        margin-bottom: $spacing-md;
      }

      .upload-text {
        font-size: $font-size-md;
        color: $text-color;
        margin-bottom: $spacing-xs;
      }

      .upload-hint {
        font-size: $font-size-sm;
        color: $text-muted-color;
      }
    }

    .preview-img {
      width: 100%;
      height: 100%;
      object-fit: contain;
    }
  }

  .action-buttons {
    display: flex;
    gap: $spacing-md;
    margin-bottom: $spacing-lg;

    .van-button {
      flex: 1;
    }
  }

  .section-title {
    font-size: $font-size-lg;
    font-weight: 600;
    color: $text-color;
    margin: $spacing-lg 0 $spacing-md;
  }

  .subject-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: $spacing-sm;
    margin-bottom: $spacing-xl;

    .subject-item {
      @include flex-center;
      height: 44px;
      background: $white;
      border-radius: $border-radius-md;
      font-size: $font-size-sm;
      color: $text-light-color;
      @include tap-scale;

      &.active {
        background: $primary-color;
        color: $white;
      }
    }
  }
}

.recognition-step {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: $spacing-xxl;

  .recognition-animation {
    width: 200px;
    height: 200px;
    margin-bottom: $spacing-xl;

    .scan-wrap {
      position: relative;
      width: 100%;
      height: 100%;
      border-radius: $border-radius-lg;
      overflow: hidden;
      border: 2px solid $primary-color;

      .scan-img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        filter: brightness(0.8);
      }

      .scan-line {
        position: absolute;
        left: 0;
        right: 0;
        height: 2px;
        background: linear-gradient(90deg, transparent, $primary-color, transparent);
        box-shadow: 0 0 10px $primary-color;
        animation: scan 2s ease-in-out infinite;
      }
    }
  }

  @keyframes scan {
    0% {
      top: 0;
    }
    50% {
      top: calc(100% - 2px);
    }
    100% {
      top: 0;
    }
  }

  .recognition-text {
    display: flex;
    align-items: center;
    gap: $spacing-sm;
    font-size: $font-size-lg;
    color: $text-color;
    margin-bottom: $spacing-xl;
  }

  .recognition-steps {
    width: 100%;
    max-width: 280px;
    display: flex;
    flex-direction: column;
    gap: $spacing-md;

    .step-item {
      display: flex;
      align-items: center;
      gap: $spacing-md;
      font-size: $font-size-sm;
      color: $text-muted-color;

      &.active {
        color: $primary-color;
        font-weight: 500;
      }

      &.done {
        color: $success-color;
      }
    }
  }
}

.result-step {
  .result-header {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: $spacing-xl 0;

    .result-title {
      font-size: $font-size-xl;
      font-weight: 600;
      color: $text-color;
      margin-top: $spacing-md;
    }
  }

  .result-card {
    @include card;
    padding: $spacing-md;
    margin-bottom: $spacing-md;

    .card-title {
      display: flex;
      align-items: center;
      gap: $spacing-sm;
      font-size: $font-size-md;
      font-weight: 600;
      color: $text-color;
      margin-bottom: $spacing-sm;
    }

    .result-img {
      width: 100%;
      max-height: 200px;
      object-fit: contain;
      border-radius: $border-radius-md;
    }

    .question-text {
      font-size: $font-size-md;
      color: $text-color;
      line-height: 1.6;
      margin: 0;
    }

    .kp-tags {
      display: flex;
      flex-wrap: wrap;
      gap: $spacing-sm;

      .kp-tag {
        padding: $spacing-xs $spacing-sm;
        background: rgba($primary-color, 0.1);
        color: $primary-color;
        font-size: $font-size-sm;
        border-radius: $border-radius-full;
      }
    }

    .ai-analysis {
      font-size: $font-size-sm;
      color: $text-light-color;
      line-height: 1.6;
      margin: 0;
    }
  }

  .result-actions {
    display: flex;
    gap: $spacing-md;
    margin-top: $spacing-xl;

    .van-button {
      flex: 1;
    }
  }
}

.cropper-popup {
  display: flex;
  flex-direction: column;
  height: 100%;

  .cropper-header {
    @include flex-between;
    padding: $spacing-md $spacing-lg;
    border-bottom: 1px solid $border-color;
    font-size: $font-size-md;

    .cropper-title {
      font-weight: 600;
      color: $text-color;
    }

    .confirm-text {
      color: $primary-color;
      font-weight: 500;
    }
  }

  .cropper-content {
    flex: 1;
    position: relative;
    overflow: hidden;
    background: #000;

    .crop-img {
      width: 100%;
      height: 100%;
      object-fit: contain;
    }

    .crop-overlay {
      position: absolute;
      inset: 0;
      @include flex-center;

      .crop-frame {
        width: 80%;
        height: 60%;
        border: 2px solid $white;
        box-shadow: 0 0 0 9999px rgba(0, 0, 0, 0.5);
      }
    }
  }

  .cropper-tip {
    text-align: center;
    padding: $spacing-md;
    font-size: $font-size-sm;
    color: $text-muted-color;
  }
}
</style>
