<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import ChatInterface from './components/ChatInterface.vue';
import type { Message, Chat } from './types';
import { chatWithAI } from './api';

// State
const chats = ref<Chat[]>([]);
const currentChatId = ref<string>('');
const isLoading = ref(false);

// Computed
const currentChat = computed(() => {
  return chats.value.find(chat => chat.id === currentChatId.value) || null;
});

const messages = computed(() => {
  return currentChat.value?.messages || [];
});

// Methods
const loadChats = () => {
  const savedChats = localStorage.getItem('chats');
  if (savedChats) {
    chats.value = JSON.parse(savedChats);
    if (chats.value.length > 0) {
      currentChatId.value = chats.value[chats.value.length - 1].id;
    } else {
      currentChatId.value = '';
    }
  } else {
    currentChatId.value = '';
  }
};

const saveChats = () => {
  localStorage.setItem('chats', JSON.stringify(chats.value));
};

const createNewChat = () => {
  // Clear current chat id to prepare for a new chat
  // A new chat will be created when user sends the first message
  currentChatId.value = '';
};

const switchChat = (chatId: string) => {
  currentChatId.value = chatId;
};

const updateChatTitle = (chatId: string, title: string) => {
  const chat = chats.value.find(c => c.id === chatId);
  if (chat) {
    chat.title = title;
    saveChats();
  }
};

const sendMessage = async (content: string) => {
  let chat: Chat;
  
  // Create a new chat if no current chat exists
  if (!currentChat.value) {
    chat = {
      id: Date.now().toString(),
      title: content.substring(0, 50),
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    chats.value.push(chat);
    currentChatId.value = chat.id;
  } else {
    chat = currentChat.value;
  }

  // Add user message
  const userMessage: Message = {
    id: Date.now().toString(),
    role: 'user',
    content,
    timestamp: Date.now()
  };
  chat.messages.push(userMessage);
  
  // Update chat title if it's the first message
  if (chat.messages.length === 1) {
    chat.title = content.substring(0, 50);
  }
  
  chat.updatedAt = Date.now();
  saveChats();

  // Prepare AI message
  const aiMessage: Message = {
    id: (Date.now() + 1).toString(),
    role: 'assistant',
    content: '',
    timestamp: Date.now()
  };
  chat.messages.push(aiMessage);
  saveChats();

  // Call AI API
  isLoading.value = true;
  try {
    await chatWithAI(
      chat.messages,
      (chunk) => {
        // Update AI message with streaming content
        aiMessage.content += chunk;
        chat.updatedAt = Date.now();
        saveChats();
      },
      (error) => {
        console.error('Error calling AI API:', error);
        let errorMessage = `Error: ${error.message}`;
        if (error.response?.status) {
          errorMessage += ` (Status: ${error.response.status})`;
        }
        aiMessage.content = errorMessage;
        chat.updatedAt = Date.now();
        saveChats();
      }
    );
  } catch (error: any) {
    console.error('Error sending message:', error);
    let errorMessage = `Error: Failed to send message`;
    if (error.message) {
      errorMessage += `: ${error.message}`;
    }
    if (error.response?.status) {
      errorMessage += ` (Status: ${error.response.status})`;
    }
    aiMessage.content = errorMessage;
    chat.updatedAt = Date.now();
    saveChats();
  } finally {
    isLoading.value = false;
  }
};

const clearChat = () => {
  if (currentChat.value) {
    currentChat.value.messages = [];
    currentChat.value.updatedAt = Date.now();
    saveChats();
  }
};

const deleteChat = (chatId: string) => {
  const index = chats.value.findIndex(chat => chat.id === chatId);
  if (index !== -1) {
    chats.value.splice(index, 1);
    if (currentChatId.value === chatId) {
      currentChatId.value = chats.value.length > 0 ? chats.value[chats.value.length - 1].id : '';
      if (chats.value.length === 0) {
        createNewChat();
      }
    }
    saveChats();
  }
};

// Lifecycle
onMounted(() => {
  loadChats();
});
</script>

<template>
  <div class="h-screen">
    <ChatInterface
      :messages="messages"
      :is-loading="isLoading"
      :chats="chats"
      :current-chat-id="currentChatId"
      @send="sendMessage"
      @clear="clearChat"
      @create-new-chat="createNewChat"
      @switch-chat="switchChat"
      @delete-chat="deleteChat"
    />
  </div>
</template>

<style scoped>
/* Add any component-specific styles here */
</style>
