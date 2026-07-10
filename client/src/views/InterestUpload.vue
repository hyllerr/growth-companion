<template>
  <div class="page-container upload-page">
    <AppHeader title="上传作品" showBack />
    <div class="page-content">
      <div class="upload-section">
        <div class="section-title">作品图片</div>
        <div class="image-upload-area">
          <div v-for="(img, index) in selectedImages" :key="index" class="image-item">
            <img :src="img" alt="" class="preview-image" />
            <div class="remove-btn" @click="removeImage(index)">
              <van-icon name="cross" :size="16" />
            </div>
          </div>
          <div
            v-if="selectedImages.length < 9"
            class="upload-btn-item"
            @click="showImagePicker = true"
          >
            <van-icon name="photograph" :size="32" />
            <span>添加图片</span>
          </div>
        </div>
      </div>

      <div class="form-section">
        <div class="section-title">作品信息</div>
        <van-cell-group inset class="form-group">
          <van-field
            v-model="form.title"
            label="作品标题"
            placeholder="请输入作品标题"
            maxlength="20"
            :rules="[{ required: true, message: '请输入作品标题' }]"
          />
          <van-field
            v-model="form.category"
            label="作品分类"
            placeholder="请选择分类"
            readonly
            is-link
            @click="showCategoryPicker = true"
            :rules="[{ required: true, message: '请选择作品分类' }]"
          />
        </van-cell-group>
      </div>

      <div class="tags-section">
        <div class="section-title">
          <span>添加标签</span>
          <span class="section-tip">（选填，最多5个）</span>
        </div>
        <div class="tag-input-wrap">
          <van-field
            v-model="tagInput"
            placeholder="输入标签后按回车添加"
            @keyup.enter="addTag"
          />
        </div>
        <div class="tag-list">
          <div
            v-for="tag in form.tags"
            :key="tag"
            class="tag-item"
            @click="removeTag(tag)"
          >
            {{ tag }}
            <van-icon name="cross" :size="12" />
          </div>
        </div>
        <div class="recommend-tags">
          <span class="recommend-label">推荐标签：</span>
          <span
            v-for="tag in recommendTags"
            :key="tag"
            class="recommend-tag"
            @click="addRecommendTag(tag)"
          >
            + {{ tag }}
          </span>
        </div>
      </div>

      <div v-if="aiCommentResult" class="ai-comment-section">
        <div class="section-title">
          <van-icon name="bulb-o" :size="18" />
          <span>AI 智慧点评</span>
        </div>
        <div class="ai-comment-card">
          <div class="ai-comment-content">{{ aiCommentResult }}</div>
          <div class="ai-comment-footer">
            <span class="ai-badge">AI 生成</span>
            <span class="regen-btn" @click="regenerateComment">
              <van-icon name="replay" :size="14" />
              重新生成
            </span>
          </div>
        </div>
      </div>

      <div class="submit-section">
        <van-button
          type="primary"
          block
          round
          :loading="submitting"
          :disabled="!canSubmit"
          @click="handleSubmit"
        >
          发布作品
        </van-button>
      </div>
    </div>

    <van-popup v-model:show="showImagePicker" position="bottom" round>
      <div class="picker-header">
        <span>选择图片</span>
        <van-icon name="cross" :size="20" @click="showImagePicker = false" />
      </div>
      <div class="picker-options">
        <div class="picker-option" @click="handleTakePhoto">
          <van-icon name="photograph" :size="24" />
          <span>拍照</span>
        </div>
        <div class="picker-option" @click="handleChooseFromAlbum">
          <van-icon name="photo-o" :size="24" />
          <span>从相册选择</span>
        </div>
      </div>
    </van-popup>

    <van-picker
      v-model:show="showCategoryPicker"
      :columns="categoryColumns"
      title="选择分类"
      @confirm="onCategoryConfirm"
    />

    <van-popup v-model:show="showGenerating" position="center" :overlay-opacity="0.6">
      <div class="generating-popup">
        <div class="generating-icon">
          <van-icon name="bulb-o" :size="40" class="pulse" />
        </div>
        <div class="generating-text">AI 正在为你生成点评...</div>
        <div class="generating-dots">
          <span class="dot"></span>
          <span class="dot"></span>
          <span class="dot"></span>
        </div>
      </div>
    </van-popup>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import type { PickerOption } from 'vant'
import { AppHeader } from '@/components/common'
import { useInterestStore } from '@/stores'

const router = useRouter()
const interestStore = useInterestStore()

const categories = ['绘画', '手工', '书法', '音乐', '其他']
const recommendTagsMap: Record<string, string[]> = {
  '绘画': ['风景', '人物', '水彩', '油画', '素描', '治愈', '创意'],
  '手工': ['编织', '陶艺', '折纸', 'DIY', '创意', '生活', '礼物'],
  '书法': ['楷书', '行书', '草书', '隶书', '练字', '临摹', '创作'],
  '音乐': ['吉他', '钢琴', '小提琴', '民谣', '古典', '流行', '原创'],
  '其他': ['创意', '生活', '日常', '记录', '分享', '爱好', '学习'],
}

const selectedImages = ref<string[]>([])
const showImagePicker = ref(false)
const showCategoryPicker = ref(false)
const showGenerating = ref(false)
const submitting = ref(false)
const tagInput = ref('')
const aiCommentResult = ref('')

const form = ref({
  title: '',
  category: '',
  tags: [] as string[],
})

const categoryColumns = computed<PickerOption[]>(() =>
  categories.map((c) => ({ text: c, value: c }))
)

const recommendTags = computed(() => {
  if (!form.value.category) return []
  return recommendTagsMap[form.value.category] || recommendTagsMap['其他']
})

const canSubmit = computed(() => {
  return (
    selectedImages.value.length > 0 &&
    form.value.title.trim() !== '' &&
    form.value.category !== '' &&
    aiCommentResult.value !== ''
  )
})

watch(
  () => form.value.category,
  (newVal) => {
    if (newVal && selectedImages.value.length > 0 && form.value.title && !aiCommentResult.value) {
      generateComment()
    }
  }
)

function handleTakePhoto() {
  showImagePicker.value = false
  addMockImage()
}

function handleChooseFromAlbum() {
  showImagePicker.value = false
  addMockImage()
}

function addMockImage() {
  const mockImages = [
    'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=' +
      encodeURIComponent('美丽的风景画，温暖的色调') +
      '&image_size=square_hd',
    'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=' +
      encodeURIComponent('手工艺术作品，精致细节') +
      '&image_size=square_hd',
    'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=' +
      encodeURIComponent('书法作品，毛笔字') +
      '&image_size=square_hd',
  ]
  const randomImg = mockImages[Math.floor(Math.random() * mockImages.length)]
  selectedImages.value.push(randomImg)

  if (selectedImages.value.length === 1 && form.value.category && form.value.title) {
    generateComment()
  }
}

function removeImage(index: number) {
  selectedImages.value.splice(index, 1)
}

function onCategoryConfirm({ selectedOptions }: { selectedOptions: { text: string }[] }) {
  form.value.category = selectedOptions[0].text
  showCategoryPicker.value = false
}

function addTag() {
  const tag = tagInput.value.trim()
  if (!tag) return
  if (form.value.tags.length >= 5) {
    showToast('最多添加5个标签')
    return
  }
  if (form.value.tags.includes(tag)) {
    showToast('标签已存在')
    return
  }
  form.value.tags.push(tag)
  tagInput.value = ''
}

function removeTag(tag: string) {
  const index = form.value.tags.indexOf(tag)
  if (index > -1) {
    form.value.tags.splice(index, 1)
  }
}

function addRecommendTag(tag: string) {
  if (form.value.tags.length >= 5) {
    showToast('最多添加5个标签')
    return
  }
  if (!form.value.tags.includes(tag)) {
    form.value.tags.push(tag)
  }
}

async function generateComment() {
  if (!form.value.category || !form.value.title) return

  showGenerating.value = true
  try {
    const comment = await interestStore.generateAiComment(
      form.value.title,
      form.value.category,
      form.value.tags
    )
    aiCommentResult.value = comment
  } finally {
    showGenerating.value = false
  }
}

function regenerateComment() {
  generateComment()
}

async function handleSubmit() {
  if (!canSubmit.value) return

  submitting.value = true
  try {
    const newWork = interestStore.uploadWork({
      imageUrl: selectedImages.value[0],
      title: form.value.title,
      category: form.value.category,
      aiComment: aiCommentResult.value,
      tags: form.value.tags,
    })
    showToast('发布成功')
    setTimeout(() => {
      router.replace(`/interest/${newWork.id}`)
    }, 500)
  } finally {
    submitting.value = false
  }
}
</script>

<style lang="scss" scoped>
$interest-primary: #b89b72;
$interest-light: #f5efe6;
$interest-text: #6b5a3e;

.upload-page {
  background: linear-gradient(180deg, #faf7f2 0%, #f5efe6 100%);
  min-height: 100vh;

  .page-content {
    padding: $header-height $spacing-md $spacing-xxl * 2;
  }

  .section-title {
    display: flex;
    align-items: center;
    gap: $spacing-xs;
    font-size: $font-size-md;
    font-weight: 600;
    color: $text-color;
    margin-bottom: $spacing-md;
    padding: 0 $spacing-xs;

    .section-tip {
      font-size: $font-size-xs;
      font-weight: normal;
      color: $text-muted-color;
    }
  }

  .upload-section {
    margin-bottom: $spacing-xl;
  }

  .image-upload-area {
    display: flex;
    flex-wrap: wrap;
    gap: $spacing-sm;

    .image-item {
      position: relative;
      width: calc((100% - #{$spacing-sm * 2}) / 3);
      aspect-ratio: 1;
      border-radius: $border-radius-md;
      overflow: hidden;

      .preview-image {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      .remove-btn {
        position: absolute;
        top: 4px;
        right: 4px;
        width: 20px;
        height: 20px;
        border-radius: 50%;
        background: rgba(0, 0, 0, 0.5);
        color: $white;
        @include flex-center;
        font-size: $font-size-xs;
      }
    }

    .upload-btn-item {
      width: calc((100% - #{$spacing-sm * 2}) / 3);
      aspect-ratio: 1;
      border: 2px dashed #d4c9b8;
      border-radius: $border-radius-md;
      @include flex-center;
      flex-direction: column;
      gap: $spacing-xs;
      color: $interest-primary;
      background: $white;
      font-size: $font-size-xs;
      @include tap-scale;
    }
  }

  .form-section {
    margin-bottom: $spacing-xl;

    .form-group {
      border-radius: $border-radius-lg;
    }
  }

  .tags-section {
    margin-bottom: $spacing-xl;

    .tag-input-wrap {
      margin-bottom: $spacing-md;
    }

    .tag-list {
      display: flex;
      flex-wrap: wrap;
      gap: $spacing-sm;
      margin-bottom: $spacing-md;

      .tag-item {
        display: flex;
        align-items: center;
        gap: 4px;
        padding: $spacing-xs $spacing-sm;
        background: $interest-primary;
        color: $white;
        font-size: $font-size-sm;
        border-radius: $border-radius-full;
      }
    }

    .recommend-tags {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: $spacing-sm;

      .recommend-label {
        font-size: $font-size-sm;
        color: $text-light-color;
      }

      .recommend-tag {
        padding: 4px $spacing-sm;
        background: $white;
        border: 1px solid $border-color;
        border-radius: $border-radius-full;
        font-size: $font-size-xs;
        color: $text-light-color;
        @include tap-scale;
      }
    }
  }

  .ai-comment-section {
    margin-bottom: $spacing-xl;

    .ai-comment-card {
      @include card;
      padding: $spacing-lg;
      background: linear-gradient(135deg, #fff9f0 0%, #fef5e8 100%);
      border: 1px solid #e8dcc8;

      .ai-comment-content {
        font-size: $font-size-md;
        color: $interest-text;
        line-height: 1.6;
        margin-bottom: $spacing-md;
      }

      .ai-comment-footer {
        display: flex;
        justify-content: space-between;
        align-items: center;

        .ai-badge {
          padding: 2px $spacing-sm;
          background: $interest-primary;
          color: $white;
          font-size: $font-size-xs;
          border-radius: $border-radius-sm;
        }

        .regen-btn {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: $font-size-sm;
          color: $interest-primary;
          @include tap-scale;
        }
      }
    }
  }

  .submit-section {
    padding: $spacing-md 0;
  }

  :deep(.van-button--primary) {
    background: $interest-primary;
    border-color: $interest-primary;
  }
}

.picker-header {
  @include flex-between;
  padding: $spacing-lg;
  font-size: $font-size-lg;
  font-weight: 600;
  border-bottom: 1px solid $border-color;
}

.picker-options {
  padding: $spacing-md 0;
  @include safe-area-bottom;

  .picker-option {
    display: flex;
    align-items: center;
    gap: $spacing-md;
    padding: $spacing-lg $spacing-xl;
    color: $text-color;
    font-size: $font-size-md;
    @include tap-scale;

    .van-icon {
      color: $interest-primary;
    }
  }
}

.generating-popup {
  width: 200px;
  padding: $spacing-xl;
  background: $white;
  border-radius: $border-radius-lg;
  text-align: center;

  .generating-icon {
    margin-bottom: $spacing-md;
    color: $interest-primary;

    .pulse {
      animation: pulse 1.5s ease-in-out infinite;
    }
  }

  .generating-text {
    font-size: $font-size-md;
    color: $text-color;
    margin-bottom: $spacing-sm;
  }

  .generating-dots {
    display: flex;
    justify-content: center;
    gap: $spacing-xs;

    .dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: $interest-primary;
      animation: bounce 1.4s ease-in-out infinite both;

      &:nth-child(1) {
        animation-delay: -0.32s;
      }

      &:nth-child(2) {
        animation-delay: -0.16s;
      }
    }
  }
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.6;
    transform: scale(1.1);
  }
}

@keyframes bounce {
  0%, 80%, 100% {
    transform: scale(0);
  }
  40% {
    transform: scale(1);
  }
}
</style>
