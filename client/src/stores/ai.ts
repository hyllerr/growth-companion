import { defineStore } from 'pinia'
import { ref } from 'vue'
import { request } from '@/services/request'

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  suggestions?: string[]
  timestamp: number
}

export const useAiStore = defineStore('ai', () => {
  const messages = ref<ChatMessage[]>([])
  const isLoading = ref(false)
  const isVisible = ref(false)

  const generateId = () => Math.random().toString(36).substring(2, 11)

  const addMessage = (role: 'user' | 'assistant', content: string, suggestions?: string[]) => {
    messages.value.push({
      id: generateId(),
      role,
      content,
      suggestions,
      timestamp: Date.now(),
    })
  }

  const sendMessage = async (content: string) => {
    if (!content.trim()) return

    addMessage('user', content)
    isLoading.value = true

    try {
      const history = messages.value.map(msg => ({
        role: msg.role,
        content: msg.content,
      }))

      const response = await request<{ content: string; suggestions?: string[] }>({
        url: '/chat',
        method: 'POST',
        data: { messages: history },
      })

      addMessage('assistant', response.content, response.suggestions)
    } catch (error) {
      addMessage('assistant', '抱歉，我现在无法回答您的问题，请稍后再试。')
    } finally {
      isLoading.value = false
    }
  }

  const clearMessages = () => {
    messages.value = []
  }

  const toggleVisible = () => {
    isVisible.value = !isVisible.value
  }

  const openChat = () => {
    isVisible.value = true
    if (messages.value.length === 0) {
      addMessage('assistant', '您好！我是成长小助手，很高兴为您服务。\n\n我可以帮助您：\n- 记录学习、运动、兴趣等成长数据\n- 分析孩子的情绪状态\n- 提供成长建议和指导\n- 管理多个孩子的档案\n\n请问有什么我可以帮您的吗？', [
        '关注孩子今天的学习情况',
        '鼓励孩子进行户外活动',
        '记录孩子今天的心情',
        '检查是否需要添加体检记录',
      ])
    }
  }

  const closeChat = () => {
    isVisible.value = false
  }

  return {
    messages,
    isLoading,
    isVisible,
    sendMessage,
    clearMessages,
    toggleVisible,
    openChat,
    closeChat,
  }
})
