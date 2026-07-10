<template>
  <div class="ai-page">
    <div class="chat-header">
      <div class="header-left">
        <div class="avatar">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
            <circle cx="8" cy="12" r="2"></circle>
            <circle cx="16" cy="12" r="2"></circle>
            <path d="M7 16l3 2 4-4 3 2"></path>
          </svg>
        </div>
        <div class="info">
          <h3>成长小助手</h3>
          <span class="status">
            <span class="status-dot"></span>
            在线
          </span>
        </div>
      </div>
      <button class="btn-clear" @click="handleClear">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M3 6h18"></path>
          <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
          <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
        </svg>
      </button>
    </div>

    <div class="chat-messages" ref="messagesRef">
      <div
        v-for="message in aiStore.messages"
        :key="message.id"
        class="message-item"
        :class="{ 'user': message.role === 'user', 'assistant': message.role === 'assistant' }"
      >
        <div class="message-avatar" v-if="message.role === 'assistant'">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
            <circle cx="8" cy="12" r="2"></circle>
            <circle cx="16" cy="12" r="2"></circle>
            <path d="M7 16l3 2 4-4 3 2"></path>
          </svg>
        </div>
        <div class="message-bubble">
          <p class="message-content">{{ message.content }}</p>
          <div class="suggestions" v-if="message.suggestions && message.suggestions.length > 0">
            <button
              v-for="(suggestion, index) in message.suggestions"
              :key="index"
              class="suggestion-btn"
              @click="handleSuggestion(suggestion)"
            >
              {{ suggestion }}
            </button>
          </div>
        </div>
        <div class="message-avatar user-avatar" v-if="message.role === 'user'">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
            <circle cx="12" cy="7" r="4"></circle>
          </svg>
        </div>
      </div>

      <div class="loading-indicator" v-if="aiStore.isLoading">
        <div class="typing-dots">
          <span></span>
          <span></span>
          <span></span>
        </div>
        <span class="typing-text">正在思考...</span>
      </div>
    </div>

    <div class="chat-input-area">
      <div class="quick-actions">
        <button
          v-for="action in quickActions"
          :key="action.key"
          class="quick-btn"
          @click="handleQuickAction(action)"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path :d="action.icon"></path>
          </svg>
          <span>{{ action.label }}</span>
        </button>
      </div>
      <div class="input-wrapper">
        <textarea
          v-model="inputValue"
          placeholder="输入您想聊的内容..."
          class="chat-input"
          rows="1"
          @keydown.enter.exact.prevent="handleSend"
          @input="autoResize"
          ref="inputRef"
        ></textarea>
        <button
          class="send-btn"
          :disabled="!inputValue.trim() || aiStore.isLoading"
          @click="handleSend"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="22" y1="2" x2="11" y2="13"></line>
            <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
          </svg>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick, watch, onMounted } from 'vue'
import { useAiStore } from '@/stores/ai'

const aiStore = useAiStore()
const inputValue = ref('')
const messagesRef = ref<HTMLElement | null>(null)
const inputRef = ref<HTMLTextAreaElement | null>(null)

const quickActions = [
  { key: 'study', label: '学习', icon: 'M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4' },
  { key: 'sports', label: '运动', icon: 'M13 10V3L4 14h7v7l9-11h-7z' },
  { key: 'mood', label: '心情', icon: 'M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z' },
  { key: 'health', label: '体检', icon: 'M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z' },
]

const handleSend = () => {
  if (!inputValue.value.trim() || aiStore.isLoading) return
  aiStore.sendMessage(inputValue.value.trim())
  inputValue.value = ''
  if (inputRef.value) {
    inputRef.value.style.height = 'auto'
  }
}

const handleSuggestion = (suggestion: string) => {
  inputValue.value = suggestion
  nextTick(() => {
    handleSend()
  })
}

const handleQuickAction = (action: { key: string; label: string }) => {
  inputValue.value = `/${action.key}`
  nextTick(() => {
    handleSend()
  })
}

const handleClear = () => {
  aiStore.clearMessages()
}

const autoResize = () => {
  if (inputRef.value) {
    inputRef.value.style.height = 'auto'
    inputRef.value.style.height = Math.min(inputRef.value.scrollHeight, 120) + 'px'
  }
}

const scrollToBottom = () => {
  nextTick(() => {
    if (messagesRef.value) {
      messagesRef.value.scrollTop = messagesRef.value.scrollHeight
    }
  })
}

onMounted(() => {
  if (aiStore.messages.length === 0) {
    aiStore.openChat()
  }
  scrollToBottom()
})

watch(
  () => aiStore.messages.length,
  () => {
    scrollToBottom()
  }
)
</script>

<style lang="scss" scoped>
@import "@/styles/variables.scss";
@import "@/styles/mixins.scss";

.ai-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  height: 100dvh;
  background: #f8fafc;
}

.chat-header {
  padding: 16px;
  padding-top: calc(16px + env(safe-area-inset-top));
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: space-between;

  .header-left {
    display: flex;
    align-items: center;
    gap: 12px;

    .avatar {
      width: 44px;
      height: 44px;
      background: rgba(255, 255, 255, 0.2);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;

      svg {
        width: 24px;
        height: 24px;
      }
    }

    .info {
      h3 {
        font-size: 18px;
        font-weight: 600;
        color: #fff;
        margin: 0 0 4px 0;
      }

      .status {
        font-size: 13px;
        color: rgba(255, 255, 255, 0.85);
        display: flex;
        align-items: center;
        gap: 6px;

        .status-dot {
          width: 8px;
          height: 8px;
          background: #4ade80;
          border-radius: 50%;
          animation: pulse 2s ease-in-out infinite;
        }
      }
    }
  }

  .btn-clear {
    width: 40px;
    height: 40px;
    border: none;
    background: rgba(255, 255, 255, 0.2);
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    color: #fff;
    transition: background 0.2s;

    &:active {
      background: rgba(255, 255, 255, 0.3);
    }

    svg {
      width: 20px;
      height: 20px;
    }
  }
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}

.chat-messages {
  flex: 1;
  padding: 16px;
  overflow-y: auto;
  padding-bottom: calc(16px + env(safe-area-inset-bottom));

  .message-item {
    display: flex;
    gap: 12px;
    margin-bottom: 20px;

    &.user {
      flex-direction: row-reverse;

      .message-bubble {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: #fff;
        border-radius: 16px 4px 16px 16px;
      }

      .user-avatar {
        background: #e2e8f0;
        color: #64748b;
      }
    }

    &.assistant {
      .message-bubble {
        background: #fff;
        color: #334155;
        border-radius: 4px 16px 16px 16px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
      }

      .message-avatar {
        background: rgba(102, 126, 234, 0.1);
        color: #667eea;
      }
    }

    .message-avatar {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;

      svg {
        width: 20px;
        height: 20px;
      }
    }

    .message-bubble {
      max-width: 75%;
      padding: 14px 18px;

      .message-content {
        font-size: 15px;
        line-height: 1.6;
        margin: 0;
        white-space: pre-wrap;
        word-break: break-word;
      }

      .suggestions {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 14px;

        .suggestion-btn {
          padding: 8px 14px;
          background: rgba(102, 126, 234, 0.1);
          border: none;
          border-radius: 20px;
          font-size: 13px;
          color: #667eea;
          cursor: pointer;
          transition: all 0.2s;

          &:active {
            background: rgba(102, 126, 234, 0.2);
            transform: scale(0.98);
          }
        }
      }
    }
  }

  .loading-indicator {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 14px 18px;
    background: #fff;
    border-radius: 4px 16px 16px 16px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
    width: fit-content;

    .typing-dots {
      display: flex;
      gap: 5px;

      span {
        width: 8px;
        height: 8px;
        background: #667eea;
        border-radius: 50%;
        animation: typing 1.4s infinite ease-in-out both;

        &:nth-child(1) { animation-delay: -0.32s; }
        &:nth-child(2) { animation-delay: -0.16s; }
      }
    }

    .typing-text {
      font-size: 14px;
      color: #94a3b8;
    }
  }
}

@keyframes typing {
  0%, 80%, 100% {
    transform: scale(0);
    opacity: 0.5;
  }
  40% {
    transform: scale(1);
    opacity: 1;
  }
}

.chat-input-area {
  padding: 12px 16px;
  padding-bottom: calc(12px + env(safe-area-inset-bottom));
  background: #fff;
  border-top: 1px solid #e2e8f0;

  .quick-actions {
    display: flex;
    gap: 8px;
    margin-bottom: 12px;
    overflow-x: auto;
    scrollbar-width: none;

    &::-webkit-scrollbar {
      display: none;
    }

    .quick-btn {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      padding: 10px 16px;
      background: #f1f5f9;
      border: none;
      border-radius: 12px;
      cursor: pointer;
      transition: all 0.2s;
      min-width: 64px;
      flex-shrink: 0;

      &:active {
        background: #e2e8f0;
        transform: scale(0.98);
      }

      svg {
        width: 22px;
        height: 22px;
        color: #667eea;
      }

      span {
        font-size: 12px;
        color: #64748b;
      }
    }
  }

  .input-wrapper {
    display: flex;
    gap: 12px;
    align-items: flex-end;

    .chat-input {
      flex: 1;
      padding: 12px 18px;
      border: 1px solid #e2e8f0;
      border-radius: 24px;
      font-size: 15px;
      line-height: 1.5;
      resize: none;
      outline: none;
      transition: border-color 0.2s;
      max-height: 120px;
      background: #f8fafc;

      &:focus {
        border-color: #667eea;
        background: #fff;
      }

      &::placeholder {
        color: #94a3b8;
      }
    }

    .send-btn {
      width: 48px;
      height: 48px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border: none;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      flex-shrink: 0;
      transition: all 0.2s;

      &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }

      &:active:not(:disabled) {
        transform: scale(0.95);
      }

      svg {
        width: 20px;
        height: 20px;
        color: #fff;
        transform: rotate(-45deg);
      }
    }
  }
}
</style>
