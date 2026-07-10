<template>
  <div class="children-page">
    <div class="page-header">
      <div class="header-bg"></div>
      <div class="header-content">
        <van-nav-bar
          title="我的孩子们"
          left-arrow
          @click-left="goBack"
          :border="false"
          class="nav-bar"
        />
        <div class="header-actions">
          <van-button
            type="primary"
            round
            icon="plus"
            size="small"
            @click="openAddDialog"
            class="add-btn"
          >
            添加孩子
          </van-button>
        </div>
      </div>
    </div>

    <div class="page-content">
      <div v-if="sortedChildren.length === 0" class="empty-state">
        <van-empty description="还没有添加孩子，点击上方按钮添加吧~" />
      </div>

      <div v-else class="child-cards">
        <div
          v-for="child in sortedChildren"
          :key="child.id"
          class="child-card"
          :class="{ active: child.id === currentChildId }"
          @click="onCardClick(child.id)"
        >
          <div class="card-badge" v-if="child.id === currentChildId">当前选中</div>
          <div class="order-tag" :class="child.gender">
            {{ getBirthOrderLabel(child.birthOrder) }}
          </div>

          <div class="card-header">
            <van-image
              round
              width="64"
              height="64"
              :src="getAvatar(child)"
              class="card-avatar"
            />
            <div class="card-info">
              <div class="child-name">{{ child.name }}</div>
              <div class="child-meta">
                <span class="gender-tag" :class="child.gender">
                  {{ child.gender === 'boy' ? '男孩' : '女孩' }}
                </span>
                <span class="age-text">{{ getAge(child.birthday) }}岁</span>
              </div>
              <div v-if="child.grade" class="grade-text">{{ child.grade }}</div>
              <div v-if="child.school" class="school-text">
                <van-icon name="location-o" :size="12" />
                {{ child.school }}
              </div>
            </div>
          </div>

          <div class="card-actions">
            <div class="action-btn edit" @click.stop="openEditDialog(child)">
              <van-icon name="edit" :size="16" />
              <span>编辑</span>
            </div>
            <div class="action-btn delete" @click.stop="onDelete(child)">
              <van-icon name="delete-o" :size="16" />
              <span>删除</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <van-dialog
      v-model:show="showDialog"
      :title="isEdit ? '编辑孩子' : '添加孩子'"
      show-cancel-button
      confirm-button-text="确定"
      cancel-button-text="取消"
      :before-close="onBeforeClose"
      class="child-dialog"
    >
      <div class="dialog-content">
        <van-form @submit="onSubmit" ref="formRef">
          <van-cell-group inset class="form-group">
            <van-field
              v-model="formData.name"
              label="姓名"
              placeholder="请输入姓名"
              :rules="[{ required: true, message: '请输入姓名' }]"
              maxlength="20"
            />
            <van-field
              v-model="formData.gender"
              is-link
              readonly
              label="性别"
              placeholder="请选择性别"
              :rules="[{ required: true, message: '请选择性别' }]"
              @click="showGenderPicker = true"
            />
            <van-field
              v-model="formData.birthday"
              is-link
              readonly
              label="生日"
              placeholder="请选择生日"
              :rules="[{ required: true, message: '请选择生日' }]"
              @click="showDatePicker = true"
            />
            <van-field
              v-model="formData.grade"
              label="年级"
              placeholder="请输入年级（选填）"
              maxlength="20"
            />
            <van-field
              v-model="formData.school"
              label="学校"
              placeholder="请输入学校（选填）"
              maxlength="50"
            />
          </van-cell-group>
        </van-form>
      </div>
    </van-dialog>

    <van-popup v-model:show="showGenderPicker" position="bottom" round>
      <van-picker
        :columns="genderColumns"
        title="选择性别"
        @confirm="onGenderConfirm"
        @cancel="showGenderPicker = false"
      />
    </van-popup>

    <van-popup v-model:show="showDatePicker" position="bottom" round>
      <van-date-picker
        v-model="pickerDate"
        title="选择生日"
        :max-date="new Date()"
        :min-date="new Date(2000, 0, 1)"
        @confirm="onDateConfirm"
        @cancel="showDatePicker = false"
      />
    </van-popup>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showConfirmDialog, showToast, type FormInstance } from 'vant'
import { useChildStore } from '@/stores/child'
import type { Child } from '@/types'

const router = useRouter()
const childStore = useChildStore()

const showDialog = ref(false)
const showGenderPicker = ref(false)
const showDatePicker = ref(false)
const isEdit = ref(false)
const editId = ref<string | null>(null)
const formRef = ref<FormInstance>()
const pickerDate = ref<string[]>([])

const sortedChildren = computed(() => childStore.sortedChildren)
const currentChildId = computed(() => childStore.currentChildId)

const genderColumns = [
  { text: '男孩', value: 'boy' },
  { text: '女孩', value: 'girl' },
]

const formData = reactive({
  name: '',
  gender: '' as 'boy' | 'girl' | '',
  birthday: '',
  grade: '',
  school: '',
})

function goBack() {
  router.back()
}

function getAvatar(child: Child) {
  return childStore.getAvatar(child)
}

function getAge(birthday: string) {
  return childStore.getAge(birthday)
}

function getBirthOrderLabel(order: number) {
  return childStore.getBirthOrderLabel(order)
}

function onCardClick(id: string) {
  childStore.setCurrentChild(id)
  showToast('已切换孩子')
}

function openAddDialog() {
  isEdit.value = false
  editId.value = null
  formData.name = ''
  formData.gender = ''
  formData.birthday = ''
  formData.grade = ''
  formData.school = ''
  showDialog.value = true
}

function openEditDialog(child: Child) {
  isEdit.value = true
  editId.value = child.id
  formData.name = child.name
  formData.gender = child.gender
  formData.birthday = child.birthday
  formData.grade = child.grade || ''
  formData.school = child.school || ''
  showDialog.value = true
}

function onGenderConfirm({ selectedOptions }: any) {
  formData.gender = selectedOptions[0].value as 'boy' | 'girl'
  showGenderPicker.value = false
}

function onDateConfirm({ selectedValues }: any) {
  formData.birthday = selectedValues.join('-')
  showDatePicker.value = false
}

async function onBeforeClose(action: string) {
  if (action === 'confirm') {
    try {
      await formRef.value?.validate()
      await onSubmit()
      return true
    } catch {
      return false
    }
  }
  return true
}

function onSubmit() {
  if (!formData.name) {
    showToast('请输入姓名')
    return
  }
  if (!formData.gender) {
    showToast('请选择性别')
    return
  }
  if (!formData.birthday) {
    showToast('请选择生日')
    return
  }

  if (isEdit.value && editId.value) {
    childStore.updateChild(editId.value, {
      name: formData.name,
      gender: formData.gender as 'boy' | 'girl',
      birthday: formData.birthday,
      grade: formData.grade || undefined,
      school: formData.school || undefined,
    })
    showToast('修改成功')
  } else {
    childStore.addChild({
      name: formData.name,
      avatar: '',
      gender: formData.gender as 'boy' | 'girl',
      birthday: formData.birthday,
      grade: formData.grade || undefined,
      school: formData.school || undefined,
    })
    showToast('添加成功')
  }

  showDialog.value = false
}

async function onDelete(child: Child) {
  try {
    await showConfirmDialog({
      title: '删除确认',
      message: `确定要删除「${child.name}」吗？删除后数据将无法恢复。`,
      confirmButtonColor: '#ff4d4f',
    })
    childStore.deleteChild(child.id)
    showToast('删除成功')
  } catch {
    // 取消
  }
}

onMounted(() => {
  childStore.initMockData()
})
</script>

<style lang="scss" scoped>
.children-page {
  min-height: 100vh;
  min-height: 100dvh;
  background: $background-color;

  .page-header {
    position: relative;
    overflow: hidden;

    .header-bg {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 200px;
      background: linear-gradient(135deg, $primary-color 0%, #7AAE8E 50%, #9CC4A8 100%);
      border-radius: 0 0 32px 32px;
    }

    .header-content {
      position: relative;
      z-index: 1;

      .nav-bar {
        background: transparent;

        :deep(.van-nav-bar__title) {
          color: $white;
          font-weight: 600;
          font-size: 18px;
        }

        :deep(.van-nav-bar__arrow) {
          color: $white;
          font-size: 20px;
        }

        :deep(.van-nav-bar__content) {
          height: $header-height;
        }
      }

      .header-actions {
        padding: 8px $spacing-lg $spacing-lg;
        display: flex;
        justify-content: flex-end;

        .add-btn {
          background: $white;
          color: $primary-color;
          border: none;
          font-weight: 600;
        }
      }
    }
  }

  .page-content {
    padding: $spacing-md $spacing-lg;
    position: relative;
    z-index: 2;
    margin-top: -$spacing-md;

    .empty-state {
      padding: $spacing-xxl * 2 0;
    }
  }

  .child-cards {
    display: flex;
    flex-direction: column;
    gap: $spacing-md;
  }

  .child-card {
    position: relative;
    background: $white;
    border-radius: $border-radius-xl;
    padding: $spacing-lg;
    box-shadow: $shadow-sm;
    @include tap-scale;
    overflow: hidden;

    &.active {
      box-shadow: 0 4px 16px rgba(90, 143, 110, 0.2);
      border: 2px solid rgba(90, 143, 110, 0.3);
    }

    .card-badge {
      position: absolute;
      top: 12px;
      right: -28px;
      background: linear-gradient(135deg, $primary-color 0%, #7AAE8E 100%);
      color: $white;
      font-size: $font-size-xs;
      padding: 4px 32px;
      transform: rotate(45deg);
      font-weight: 500;
    }

    .order-tag {
      position: absolute;
      top: 12px;
      left: 12px;
      font-size: $font-size-xs;
      font-weight: 600;
      padding: 4px 10px;
      border-radius: $border-radius-full;

      &.boy {
        background: linear-gradient(135deg, #E8F3EC 0%, #D4E9DB 100%);
        color: #3D6B4F;
      }

      &.girl {
        background: linear-gradient(135deg, #FDE8EE 0%, #F9D1DD 100%);
        color: #B65D7A;
      }
    }

    .card-header {
      display: flex;
      gap: $spacing-md;
      margin-top: $spacing-lg;
      margin-bottom: $spacing-md;

      .card-avatar {
        flex-shrink: 0;
        border: 3px solid $border-color;
      }

      .card-info {
        flex: 1;
        min-width: 0;

        .child-name {
          font-size: 20px;
          font-weight: 700;
          color: $text-color;
          margin-bottom: 6px;
        }

        .child-meta {
          display: flex;
          align-items: center;
          gap: $spacing-sm;
          margin-bottom: 4px;

          .gender-tag {
            font-size: $font-size-xs;
            padding: 2px 8px;
            border-radius: $border-radius-full;
            font-weight: 500;

            &.boy {
              background: rgba(90, 143, 110, 0.15);
              color: $primary-color;
            }

            &.girl {
              background: rgba(182, 93, 122, 0.15);
              color: #B65D7A;
            }
          }

          .age-text {
            font-size: $font-size-sm;
            color: $text-light-color;
          }
        }

        .grade-text {
          font-size: $font-size-sm;
          color: $text-light-color;
          margin-bottom: 2px;
        }

        .school-text {
          font-size: $font-size-xs;
          color: $text-muted-color;
          display: flex;
          align-items: center;
          gap: 4px;
        }
      }
    }

    .card-actions {
      display: flex;
      gap: $spacing-sm;
      padding-top: $spacing-md;
      border-top: 1px solid $border-color;

      .action-btn {
        flex: 1;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        padding: $spacing-sm 0;
        border-radius: $border-radius-md;
        font-size: $font-size-sm;
        font-weight: 500;
        @include tap-scale;

        &.edit {
          background: rgba(90, 143, 110, 0.1);
          color: $primary-color;
        }

        &.delete {
          background: rgba(255, 77, 79, 0.1);
          color: $error-color;
        }
      }
    }
  }

  .dialog-content {
    padding: $spacing-md 0;

    .form-group {
      margin: 0;

      :deep(.van-field) {
        border-radius: $border-radius-lg;
      }
    }
  }
}
</style>
