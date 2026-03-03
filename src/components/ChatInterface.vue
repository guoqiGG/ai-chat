<template>
  <div class="flex h-screen bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100">
    <!-- 小屏幕侧边栏 -->
    <div v-if="windowWidth < 768">
      <!-- 侧边栏模态框背景 -->
      <div 
        v-if="sidebarOpen" 
        class="fixed inset-0 bg-black bg-opacity-50 z-30 transition-opacity duration-300 ease-in-out"
        @click="toggleSidebar"
        style="display: block; position: fixed; top: 0; left: 0; right: 0; bottom: 0;width: 100vw;height: 100vh;background: rgba(0, 0, 0, 0.5);"
      ></div>
      
      <!-- 侧边栏 -->
      <div 
        class="border-r border-gray-200 dark:border-gray-700 flex flex-col bg-gray-50 dark:bg-gray-800 flex-shrink-0 fixed top-0 left-0 h-screen w-[200px] z-40 transition-all duration-300 ease-in-out"
        :class="{
          '-translate-x-full': !sidebarOpen
        }"
      >
        <!-- 新建对话按钮和主题切换 -->
        <div class="p-4 space-y-3">
          <button 
            @click="emit('create-new-chat')"
            class="w-full px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-100 transition-colors flex items-center space-x-2 cursor-pointer dark:border-gray-700 dark:hover:bg-gray-800"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
            </svg>
            <span>新建对话</span>
          </button>
          
          <!-- 主题切换按钮 -->
          <button 
            @click="toggleTheme"
            class="w-full px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-100 transition-colors flex items-center space-x-2 cursor-pointer dark:border-gray-700 dark:hover:bg-gray-800"
            style="margin-top: 5px;"
          >
            <span class="text-lg">{{ isDarkMode ? '☀️' : '🌙' }}</span>
            <span>{{ isDarkMode ? '切换到浅色模式' : '切换到深色模式' }}</span>
          </button>
        </div>
        
        <!-- 对话历史 -->
        <div class="flex-1 overflow-y-auto">
          <!-- 今天 -->
          <div class="px-4 py-2 text-xs font-semibold text-gray-500">今天</div>
          <div 
            v-for="chat in chats.filter(c => isToday(c.updatedAt))" 
            :key="chat.id"
            class="px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer relative group flex items-center justify-between"
            :class="{ 'bg-gray-100 dark:bg-gray-700': chat.id === currentChatId }"
          >
            <div @click="emit('switch-chat', chat.id)" class="flex-1 pr-8">
              <div class="text-sm font-medium whitespace-nowrap overflow-hidden text-ellipsis">{{ chat.title }}</div>
            </div>
            <button 
              @click.stop="emit('delete-chat', chat.id)"
              class="opacity-0 group-hover:opacity-100 transition-opacity text-gray-500 dark:text-gray-400 hover:text-red-500 flex-shrink-0 cursor-pointer"
              title="删除对话"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
          
          <!-- 过去 7 天 -->
          <div v-if="chats.filter(c => isPast7Days(c.updatedAt)).length > 0" class="px-4 py-2 text-xs font-semibold text-gray-500">过去 7 天</div>
          <div 
            v-for="chat in chats.filter(c => isPast7Days(c.updatedAt))" 
            :key="chat.id"
            class="px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer relative group flex items-center justify-between"
            :class="{ 'bg-gray-100 dark:bg-gray-700': chat.id === currentChatId }"
          >
            <div @click="emit('switch-chat', chat.id)" class="flex-1 pr-8">
              <div class="text-sm font-medium whitespace-nowrap overflow-hidden text-ellipsis">{{ chat.title }}</div>
            </div>
            <button 
              @click.stop="emit('delete-chat', chat.id)"
              class="opacity-0 group-hover:opacity-100 transition-opacity text-gray-500 dark:text-gray-400 hover:text-red-500 flex-shrink-0 cursor-pointer"
              title="删除对话"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </div>
        
        <!-- 底部用户信息 -->
        <div class="p-4 border-t border-gray-200 dark:border-gray-700">
          <div class="flex items-center space-x-3">
            <div class="w-8 h-8 rounded-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center">
              <span class="text-gray-700 dark:text-gray-300 font-medium">U</span>
            </div>
            <div>
              <div class="text-sm font-medium dark:text-gray-300">用户</div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 宽屏幕侧边栏 -->
    <div v-else class="border-r border-gray-200 dark:border-gray-700 flex flex-col bg-gray-50 dark:bg-gray-800 flex-shrink-0 w-[200px] h-screen">
      <!-- 新建对话按钮和主题切换 -->
      <div class="p-4 space-y-3">
        <button 
          @click="emit('create-new-chat')"
          class="w-full px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-100 transition-colors flex items-center space-x-2 cursor-pointer dark:border-gray-700 dark:hover:bg-gray-800"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
          <span>新建对话</span>
        </button>
        
        <!-- 主题切换按钮 -->
        <button 
          @click="toggleTheme"
          class="w-full px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-100 transition-colors flex items-center space-x-2 cursor-pointer dark:border-gray-700 dark:hover:bg-gray-800"
          style="margin-top: 5px;"
        >
          <span class="text-lg">{{ isDarkMode ? '☀️' : '🌙' }}</span>
          <span>{{ isDarkMode ? '切换到浅色模式' : '切换到深色模式' }}</span>
        </button>
      </div>
      
      <!-- 对话历史 -->
      <div class="flex-1 overflow-y-auto">
        <!-- 今天 -->
        <div class="px-4 py-2 text-xs font-semibold text-gray-500">今天</div>
        <div 
          v-for="chat in chats.filter(c => isToday(c.updatedAt))" 
          :key="chat.id"
          class="px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer relative group flex items-center justify-between"
          :class="{ 'bg-gray-100 dark:bg-gray-700': chat.id === currentChatId }"
        >
          <div @click="emit('switch-chat', chat.id)" class="flex-1 pr-8">
            <div class="text-sm font-medium whitespace-nowrap overflow-hidden text-ellipsis">{{ chat.title }}</div>
          </div>
          <button 
            @click.stop="emit('delete-chat', chat.id)"
            class="opacity-0 group-hover:opacity-100 transition-opacity text-gray-500 dark:text-gray-400 hover:text-red-500 flex-shrink-0 cursor-pointer"
            title="删除对话"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
        
        <!-- 过去 7 天 -->
        <div v-if="chats.filter(c => isPast7Days(c.updatedAt)).length > 0" class="px-4 py-2 text-xs font-semibold text-gray-500">过去 7 天</div>
        <div 
          v-for="chat in chats.filter(c => isPast7Days(c.updatedAt))" 
          :key="chat.id"
          class="px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer relative group flex items-center justify-between"
          :class="{ 'bg-gray-100 dark:bg-gray-700': chat.id === currentChatId }"
        >
          <div @click="emit('switch-chat', chat.id)" class="flex-1 pr-8">
            <div class="text-sm font-medium whitespace-nowrap overflow-hidden text-ellipsis">{{ chat.title }}</div>
          </div>
          <button 
            @click.stop="emit('delete-chat', chat.id)"
            class="opacity-0 group-hover:opacity-100 transition-opacity text-gray-500 dark:text-gray-400 hover:text-red-500 flex-shrink-0 cursor-pointer"
            title="删除对话"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>
      
      <!-- 底部用户信息 -->
      <div class="p-4 border-t border-gray-200 dark:border-gray-700">
        <div class="flex items-center space-x-3">
          <div class="w-8 h-8 rounded-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center">
            <span class="text-gray-700 dark:text-gray-300 font-medium">U</span>
          </div>
          <div>
            <div class="text-sm font-medium dark:text-gray-300">用户</div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 右侧对话区域 -->
    <div class="flex-1 flex flex-col max-w-[1200px] mx-auto w-full" style="box-shadow: 0 0 20px rgba(0, 0, 0, 0.05);">
      <!-- 顶部导航 -->
      <div class="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between bg-white dark:bg-gray-800">
        <!-- 汉堡菜单按钮 (小屏幕) -->
        <div class="flex items-center">
          <button 
            v-if="windowWidth < 768"
            @click="toggleSidebar"
            class="mr-3 p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors flex items-center justify-center cursor-pointer"
            title="打开侧边栏"
            style="width: 32px; height: 32px;"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <div class="text-lg font-semibold dark:text-gray-100" style="white-space: nowrap;">AI聊天助手</div>
        </div>
        <div class="text-sm text-gray-500 dark:text-gray-400">AI 生成的内容可能不准确，请核实重要信息</div>
      </div>
      
      <!-- 消息列表 -->
      <div class="flex-1 overflow-y-auto p-6 space-y-6" ref="messageList">
        <!-- Empty state -->
        <div v-if="messages.length === 0" class="flex flex-col items-center justify-center h-full text-center">
          <div class="w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8 text-gray-400 dark:text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
          </div>
          <h3 class="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">开始新的对话</h3>
          <p class="text-gray-500 dark:text-gray-400 max-w-md">输入你的问题，AI 会为你提供帮助</p>
        </div>
        
        <!-- Messages -->
        <div v-else>
          <div v-for="message in filteredMessages" :key="message.id" class="flex message-enter-active" :class="message.role === 'user' ? 'justify-end' : 'justify-start'" style="margin-top:10px;">
            <!-- 头像 -->
            <div v-if="message.role === 'assistant'" class="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center mr-3 flex-shrink-0">
              <span class="text-gray-600 dark:text-gray-300 font-medium">AI</span>
            </div>
            
            <div class="max-w-[70%] p-4 group relative" :class="message.role === 'user' ? 'bg-blue-50 dark:bg-blue-900 text-gray-900 dark:text-gray-100 rounded-lg' : 'bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-lg border border-gray-200 dark:border-gray-700'">
              <div class="prose max-w-none" v-html="renderMarkdown(message.content)"></div>
            </div>
            
            <div v-if="message.role === 'user'" class="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-800 flex items-center justify-center ml-3 flex-shrink-0">
              <span class="text-blue-600 dark:text-blue-300 font-medium">你</span>
            </div>
          </div>
        </div>
        
        <!-- 加载状态 -->
        <div v-if="isLoading" class="flex justify-start message-enter-active" style="margin-top:10px;">
          <!-- 合并的思考提示 -->
          <div class="flex items-start space-x-3">
            <!-- 头像 -->
            <div class="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center flex-shrink-0">
              <span class="text-gray-600 dark:text-gray-300 font-medium">AI</span>
            </div>
            
            <!-- 思考提示气泡 -->
            <div class="max-w-[70%] p-4 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-lg border border-gray-200 dark:border-gray-700 whitespace-nowrap">
              <div class="flex items-center space-x-3">
                <div class="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                <span class="text-sm">AI 正在思考...</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 输入区域 -->
      <div class="p-4 border-t border-gray-200 dark:border-gray-700">
        <div class="relative">
          <textarea
            v-model="inputMessage"
            class="w-full p-4 border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none text-sm min-h-[80px] max-h-[180px] transition-all duration-300"
            placeholder="给 AI 发送消息..."
            @keyup.enter.exact="sendMessage"
            :disabled="isLoading"
          ></textarea>
          <div class="absolute bottom-3 right-3 text-xs text-gray-500 dark:text-gray-400">
            {{ inputMessage.length }}/500
          </div>
          <button
            @click="sendMessage"
            class="absolute bottom-3 right-16 w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            :disabled="!inputMessage.trim() || isLoading"
          >
            <svg v-if="!isLoading" xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
            <div v-else class="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          </button>
        </div>
      </div>
    </div>
    
    <!-- 复制成功提示 -->
    <div v-if="showCopySuccess" class="fixed top-4 left-1/2 -translate-x-1/2 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg z-50 animate-fade-in-out">
      <div class="flex items-center space-x-2">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
        </svg>
        <span>复制成功！</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, nextTick, onMounted, computed } from 'vue';
import type { Message } from '../types';
import { chatWithAI } from '../api';
import MarkdownIt from 'markdown-it';
import hljs from 'highlight.js';
import 'highlight.js/styles/github.css';
import type { Chat } from '../types';

// Props
const props = defineProps<{
  messages: Message[];
  isLoading: boolean;
  chats: Chat[];
  currentChatId: string;
}>();

// 窗口宽度
const windowWidth = ref(window.innerWidth);

// 侧边栏状态
const sidebarOpen = ref(false);

// 监听窗口大小变化
window.addEventListener('resize', () => {
  windowWidth.value = window.innerWidth;
  // 在小屏幕上自动隐藏侧边栏
  if (windowWidth.value < 768) {
    sidebarOpen.value = false;
  } else {
    sidebarOpen.value = true;
  }
  console.log('Window resized - width:', windowWidth.value, 'sidebarOpen:', sidebarOpen.value);
});

// 主题切换
const isDarkMode = ref(false);

const toggleTheme = () => {
  isDarkMode.value = !isDarkMode.value;
  if (isDarkMode.value) {
    document.documentElement.classList.add('dark');
    localStorage.setItem('theme', 'dark');
  } else {
    document.documentElement.classList.remove('dark');
    localStorage.setItem('theme', 'light');
  }
  console.log('Theme toggled:', isDarkMode.value);
  console.log('Document classList:', document.documentElement.classList);
};

// 切换侧边栏显示/隐藏
const toggleSidebar = () => {
  sidebarOpen.value = !sidebarOpen.value;
  console.log('Sidebar toggled - sidebarOpen:', sidebarOpen.value, 'windowWidth:', windowWidth.value);
};

// 计算属性：过滤消息列表
const filteredMessages = computed(() => {
  return props.messages.filter(message => {
    return !(message.role === 'assistant' && message.content === '' && props.isLoading);
  });
});

// 初始化主题
onMounted(() => {
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
    isDarkMode.value = true;
    document.documentElement.classList.add('dark');
  }
  console.log('Theme initialized:', isDarkMode.value);
  console.log('Document classList:', document.documentElement.classList);
});

// Emits
const emit = defineEmits<{
  (e: 'send', message: string): void;
  (e: 'clear'): void;
  (e: 'create-new-chat'): void;
  (e: 'switch-chat', chatId: string): void;
  (e: 'delete-chat', chatId: string): void;
}>();

// Helper functions
const isToday = (timestamp: number): boolean => {
  const today = new Date();
  const date = new Date(timestamp);
  return date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear();
};

const isPast7Days = (timestamp: number): boolean => {
  const today = new Date();
  // Set time to midnight to compare only dates
  today.setHours(0, 0, 0, 0);
  
  const date = new Date(timestamp);
  date.setHours(0, 0, 0, 0);
  
  const diffTime = today.getTime() - date.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays > 0 && diffDays <= 7;
};

// State
const inputMessage = ref('');
const messageList = ref<HTMLElement>();
const showCopySuccess = ref(false);
const md = new MarkdownIt({
  highlight: function (code, lang) {
    if (lang && hljs.getLanguage(lang)) {
      try {
        return hljs.highlight(code, { language: lang }).value;
      } catch (__) {}
    }
    return hljs.highlightAuto(code).value;
  }
});

// Methods
const sendMessage = () => {
  if (inputMessage.value.trim() && !props.isLoading) {
    emit('send', inputMessage.value.trim());
    inputMessage.value = '';
  }
};

const clearChat = () => {
  emit('clear');
};

const renderMarkdown = (content: string): string => {
  return md.render(content);
};

const formatTime = (timestamp: number): string => {
  const date = new Date(timestamp);
  return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
};

const copyMessage = async (content: string) => {
  try {
    await navigator.clipboard.writeText(content);
    showCopySuccess.value = true;
    setTimeout(() => {
      showCopySuccess.value = false;
    }, 2000);
  } catch (error) {
    console.error('Failed to copy message:', error);
  }
};

// Watch for new messages and scroll to bottom
watch(
  () => props.messages.length,
  () => {
    nextTick(() => {
      if (messageList.value) {
        messageList.value.scrollTop = messageList.value.scrollHeight;
      }
    });
  }
);

// Watch for loading state changes and scroll to bottom
watch(
  () => props.isLoading,
  () => {
    nextTick(() => {
      if (messageList.value) {
        messageList.value.scrollTop = messageList.value.scrollHeight;
      }
    });
  }
);
</script>

<style>
/* Global styles to prevent overflow */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body {
  overflow: hidden;
  height: 100%;
  width: 100%;
}

/* Hide scrollbar globally */
::-webkit-scrollbar {
  width: 0;
  height: 0;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background: transparent;
}
</style>

<style scoped>

/* Smooth scrolling */
.scrollbar-thin {
  scroll-behavior: smooth;
}

/* Message animation */
.message-enter-active {
  animation: messageIn 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes messageIn {
  from {
    opacity: 0;
    transform: translateY(12px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

/* Markdown styling */
:deep(.prose) {
  max-width: 100%;
  color: inherit;
  font-size: 0.9rem;
  line-height: 1.5;
}

/* User message markdown styling */
.bg-green-500 :deep(.prose) {
  color: white;
}

.bg-green-500 :deep(.prose a) {
  color: #e0f2fe;
  text-decoration: underline;
}

.bg-green-500 :deep(.prose a:hover) {
  color: #bae6fd;
}

.bg-green-500 :deep(.prose code) {
  background-color: rgba(255, 255, 255, 0.2);
  color: white;
}

.bg-green-500 :deep(.prose pre) {
  background-color: rgba(0, 0, 0, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.bg-green-500 :deep(.prose h1),
.bg-green-500 :deep(.prose h2),
.bg-green-500 :deep(.prose h3),
.bg-green-500 :deep(.prose h4),
.bg-green-500 :deep(.prose h5),
.bg-green-500 :deep(.prose h6) {
  color: white;
}

/* Dark mode markdown styling */
.dark :deep(.prose code) {
  background-color: rgba(255, 255, 255, 0.1);
  color: #e5e7eb;
}

.dark :deep(.prose pre) {
  background-color: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.dark :deep(.prose a) {
  color: #60a5fa;
  text-decoration: underline;
}

.dark :deep(.prose a:hover) {
  color: #3b82f6;
}

/* General markdown styling */
:deep(.prose a) {
  color: #3b82f6;
  text-decoration: underline;
  font-weight: 500;
  transition: color 0.2s ease;
}

:deep(.prose a:hover) {
  color: #2563eb;
}

:deep(.prose code) {
  background-color: rgba(0, 0, 0, 0.05);
  padding: 0.2em 0.4em;
  border-radius: 4px;
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
  font-size: 0.85em;
}

:deep(.prose pre) {
  background-color: rgba(0, 0, 0, 0.05);
  padding: 1em;
  border-radius: 8px;
  overflow-x: auto;
  margin: 0.75em 0;
  border: 1px solid rgba(0, 0, 0, 0.1);
  position: relative;
}

:deep(.prose pre code) {
  background-color: transparent;
  padding: 0;
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
  font-size: 0.85em;
  line-height: 1.4;
}

:deep(.hljs) {
  background: transparent !important;
  padding: 0 !important;
}

:deep(.prose h1),
:deep(.prose h2),
:deep(.prose h3),
:deep(.prose h4),
:deep(.prose h5),
:deep(.prose h6) {
  color: inherit;
  margin-top: 1.5em;
  margin-bottom: 0.5em;
  font-weight: 600;
}

:deep(.prose ul),
:deep(.prose ol) {
  margin-bottom: 1em;
  padding-left: 1.5em;
}

:deep(.prose li) {
  margin-bottom: 0.25em;
}

/* Textarea auto resize */
textarea {
  min-height: 80px;
  max-height: 180px;
  resize: none;
  transition: all 0.3s ease;
  font-family: 'Inter', system-ui, -apple-system, sans-serif;
}

/* Mobile responsiveness */
@media (max-width: 768px) {
  /* Sidebar */
  .w-64 {
    width: 0;
    overflow: hidden;
  }
  
  /* Message bubbles */
  .max-w-\[70\%\] {
    max-width: 85% !important;
  }
  
  /* Input area */
  .p-4 {
    padding: 1rem;
  }
  
  /* Avatar */
  .w-8 {
    width: 32px;
  }
  
  .h-8 {
    height: 32px;
  }
  
  .mr-3 {
    margin-right: 0.5rem;
  }
  
  .ml-3 {
    margin-left: 0.5rem;
  }
  
  /* Textarea */
  textarea {
    padding: 0.75rem !important;
    font-size: 0.875rem;
  }
}

/* Tablet responsiveness */
@media (min-width: 769px) and (max-width: 1024px) {
  .max-w-\[70\%\] {
    max-width: 75% !important;
  }
  
  .w-64 {
    width: 180px;
  }
}

/* Smooth transitions */
* {
  transition: background-color 0.3s ease, border-color 0.3s ease, color 0.3s ease, transform 0.3s ease, box-shadow 0.3s ease;
}

/* Button hover effects */
button:hover {
  transform: translateY(-1px);
}

/* Input focus effects */
textarea:focus {
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15) !important;
}

/* Animation for copy success message */
@keyframes fade-in-out {
  0% {
    opacity: 0;
    transform: translateY(-10px);
  }
  10%, 90% {
    opacity: 1;
    transform: translateY(0);
  }
  100% {
    opacity: 0;
    transform: translateY(-10px);
  }
}

.animate-fade-in-out {
  animation: fade-in-out 2s ease-in-out;
}

/* Typography */
.font-medium {
  font-weight: 500;
}

.font-semibold {
  font-weight: 600;
}

/* Z-index layers */
.z-50 {
  z-index: 50;
}

/* Overflow */
.overflow-y-auto {
  overflow-y: auto;
}

/* Position */
.relative {
  position: relative;
}

.absolute {
  position: absolute;
}

.bottom-3 {
  bottom: 0.75rem;
}

.right-3 {
  right: 0.75rem;
}

.right-16 {
  right: 4rem;
}

/* Spacing */
.p-4 {
  padding: 1rem;
}

.p-6 {
  padding: 1.5rem;
}

.py-2 {
  padding-top: 0.5rem;
  padding-bottom: 0.5rem;
}

.px-4 {
  padding-left: 1rem;
  padding-right: 1rem;
}

.space-x-2 {
  gap: 0.5rem;
}

.space-x-3 {
  gap: 0.75rem;
}

.space-y-6 {
  gap: 1.5rem;
}

.mb-2 {
  margin-bottom: 0.5rem;
}

.mb-4 {
  margin-bottom: 1rem;
}

.mr-3 {
  margin-right: 0.75rem;
}

.ml-3 {
  margin-left: 0.75rem;
}

.mt-2 {
  margin-top: 0.5rem;
}

/* Sizing */
.w-full {
  width: 100%;
}

.w-8 {
  width: 2rem;
}

.h-8 {
  height: 2rem;
}

.h-4 {
  height: 1rem;
}

.w-4 {
  width: 1rem;
}

.h-3 {
  height: 0.75rem;
}

.w-3 {
  width: 0.75rem;
}

.min-h-\[80px\] {
  min-height: 80px;
}

.max-h-\[180px\] {
  max-height: 180px;
}

/* Flexbox */
.flex {
  display: flex;
}

.flex-col {
  flex-direction: column;
}

.items-center {
  align-items: center;
}

.justify-center {
  justify-content: center;
}

.justify-between {
  justify-content: space-between;
}

.justify-end {
  justify-content: flex-end;
}

.justify-start {
  justify-content: flex-start;
}

.flex-shrink-0 {
  flex-shrink: 0;
}

.flex-1 {
  flex: 1;
}

/* Borders */
.border {
  border: 1px solid;
}

.border-r {
  border-right: 1px solid;
}

.border-t {
  border-top: 1px solid;
}

.border-gray-200 {
  border-color: #e5e7eb;
}

.border-gray-300 {
  border-color: #d1d5db;
}

.rounded-md {
  border-radius: 0.375rem;
}

.rounded-lg {
  border-radius: 0.5rem;
}

.rounded-full {
  border-radius: 9999px;
}

/* Background colors */
.bg-white {
  background-color: #ffffff;
}

.bg-gray-50 {
  background-color: #f9fafb;
}

.bg-gray-100 {
  background-color: #f3f4f6;
}

.bg-gray-200 {
  background-color: #e5e7eb;
}

.bg-gray-300 {
  background-color: #d1d5db;
}

.bg-blue-50 {
  background-color: #eff6ff;
}

.bg-blue-100 {
  background-color: #dbeafe;
}

.bg-blue-500 {
  background-color: #3b82f6;
}

.bg-blue-600 {
  background-color: #2563eb;
}

.bg-green-500 {
  background-color: #10b981;
}

/* Text colors */
.text-gray-500 {
  color: #6b7280;
}

.text-gray-600 {
  color: #4b5563;
}

.text-gray-700 {
  color: #374151;
}

.text-gray-900 {
  color: #111827;
}

.text-blue-600 {
  color: #2563eb;
}

.text-white {
  color: #ffffff;
}

/* Font sizes */
.text-xs {
  font-size: 0.75rem;
}

.text-sm {
  font-size: 0.875rem;
}

.text-lg {
  font-size: 1.125rem;
}

/* Font weights */
.font-medium {
  font-weight: 500;
}

.font-semibold {
  font-weight: 600;
}

/* Shadow */
.shadow-lg {
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
}

/* Transition */
.transition-colors {
  transition-property: color, background-color, border-color, text-decoration-color, fill, stroke;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  transition-duration: 150ms;
}

/* Truncate */
.truncate {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Hover effects */
.hover\:bg-gray-100:hover {
  background-color: #f3f4f6;
}

.hover\:bg-blue-600:hover {
  background-color: #2563eb;
}

.hover\:text-gray-600:hover {
  color: #4b5563;
}

/* Disabled state */
.disabled\:opacity-50:disabled {
  opacity: 0.5;
}

.disabled\:cursor-not-allowed:disabled {
  cursor: not-allowed;
}

/* Focus effects */
.focus\:outline-none:focus {
  outline: 2px solid transparent;
  outline-offset: 2px;
}

.focus\:ring-2:focus {
  ring-width: 2px;
}

.focus\:ring-blue-500:focus {
  ring-color: #3b82f6;
}

.focus\:border-blue-500:focus {
  border-color: #3b82f6;
}
</style>