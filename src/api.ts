import axios, { AxiosError } from 'axios';
import type { Message } from './types';

// 从环境变量读取 API Key
const API_KEY = import.meta.env.VITE_DEEPSEEK_API_KEY;
const API_URL = 'https://api.deepseek.com/v1/chat/completions';

export interface ApiRequest {
  messages: Array<{
    role: 'user' | 'assistant' | 'system';
    content: string;
  }>;
  model: string;
  stream: boolean;
  temperature?: number;
  max_tokens?: number;
}

export interface ApiResponse {
  choices: Array<{
    message: {
      role: 'assistant';
      content: string;
    };
    finish_reason?: string;
  }>;
}

export async function chatWithAI(
  messages: Message[],
  onStream: (chunk: string) => void,
  onError: (error: AxiosError | Error) => void
): Promise<void> {
  if (!API_KEY) {
    // 如果没有 API Key，使用免费的开源模型
    // 这里使用 Hugging Face 的免费 API
    try {
      const hfResponse = await axios.post(
        'https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.2',
        {
          inputs: messages.map(msg => `${msg.role}: ${msg.content}`).join('\n'),
          parameters: {
            max_new_tokens: 1000,
            temperature: 0.7
          }
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer hf_placeholder' // 这里不需要真实的 API Key
          }
        }
      );
      
      if (hfResponse.status === 200 && hfResponse.data) {
        const content = hfResponse.data[0]?.generated_text || 'Sorry, I couldn\'t generate a response.';
        // 模拟流式输出
        let index = 0;
        const interval = setInterval(() => {
          if (index < content.length) {
            const chunk = content.substring(index, index + 1);
            onStream(chunk);
            index++;
          } else {
            clearInterval(interval);
          }
        }, 50);
        return;
      } else {
        const error = new Error(`Hugging Face API returned status ${hfResponse.status}`);
        onError(error);
        throw error;
      }
    } catch (error) {
      console.error('Hugging Face API request failed:', error);
      onError(error as Error);
      throw error;
    }
  }

  // 获取当前日期和时间
  const currentDate = new Date();
  const dateString = currentDate.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
    hour: '2-digit',
    minute: '2-digit'
  });

  // 构建消息数组，添加系统提示
  const apiMessages = [
    {
      role: 'system' as const,
      content: `You are a helpful AI assistant. Current date and time: ${dateString}. Please use this information when answering questions about dates, days of the week, or current events.`
    },
    ...messages.map((msg) => ({
      role: msg.role,
      content: msg.content
    }))
  ];

  const requestData: ApiRequest = {
    messages: apiMessages,
    model: 'deepseek-chat', // DeepSeek 大模型
    stream: true, // 启用真实的流式响应
    temperature: 0.7,
    max_tokens: 1000
  };

  try {
    console.log('Sending request to API:', requestData);
    
    // 首先尝试使用流式响应
    try {
      const response = await axios.post(API_URL, requestData, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${API_KEY}`
        },
        responseType: 'stream'
      });

      console.log('Streaming response received');
      
      const stream = response.data;
      
      // 检查stream是否有on方法（Node.js环境）
      if (stream && typeof stream.on === 'function') {
        // Node.js环境：使用EventEmitter API
        const decoder = new TextDecoder();
        let buffer = '';
        
        return new Promise<void>((resolve, reject) => {
          stream.on('data', (chunk: any) => {
            buffer += decoder.decode(chunk, { stream: true });
            
            // 处理SSE格式的响应
            const lines = buffer.split('\n');
            buffer = lines.pop() || '';

            for (const line of lines) {
              if (line.trim() === '') continue;
              if (line.startsWith('data: ')) {
                const data = line.substring(6);
                if (data === '[DONE]') {
                  resolve();
                  return;
                }
                try {
                  const parsed = JSON.parse(data);
                  const content = parsed.choices[0]?.delta?.content;
                  if (content) {
                    onStream(content);
                  }
                } catch (error) {
                  console.error('Error parsing streaming data:', error);
                }
              }
            }
          });

          stream.on('end', () => {
            resolve();
          });

          stream.on('error', (error: Error) => {
            console.error('Stream error:', error);
            onError(error);
            reject(error);
          });
        });
      } 
      // 检查stream是否是ReadableStream（浏览器环境）
      else if (typeof window !== 'undefined' && stream instanceof ReadableStream) {
        // 浏览器环境：使用ReadableStream API
        const reader = stream.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        
        return new Promise<void>(async (resolve, reject) => {
          try {
            while (true) {
              const { done, value } = await reader.read();
              if (done) {
                resolve();
                return;
              }
              
              buffer += decoder.decode(value, { stream: true });
              
              // 处理SSE格式的响应
              const lines = buffer.split('\n');
              buffer = lines.pop() || '';

              for (const line of lines) {
                if (line.trim() === '') continue;
                if (line.startsWith('data: ')) {
                  const data = line.substring(6);
                  if (data === '[DONE]') {
                    resolve();
                    return;
                  }
                  try {
                    const parsed = JSON.parse(data);
                    const content = parsed.choices[0]?.delta?.content;
                    if (content) {
                      onStream(content);
                    }
                  } catch (error) {
                    console.error('Error parsing streaming data:', error);
                  }
                }
              }
            }
          } catch (error) {
            console.error('Stream error:', error);
            onError(error as Error);
            reject(error);
          }
        });
      } else {
        // 流式响应不支持，回退到非流式响应
        console.warn('Streaming not supported, falling back to non-streaming response');
        // 重新发送请求，不使用streaming
        const nonStreamingResponse = await axios.post<ApiResponse>(API_URL, {
          ...requestData,
          stream: false
        }, {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${API_KEY}`
          }
        });

        if (nonStreamingResponse.status === 200 && nonStreamingResponse.data) {
          const content = nonStreamingResponse.data.choices[0]?.message?.content;
          if (content) {
            // 模拟流式输出
            let index = 0;
            const interval = setInterval(() => {
              if (index < content.length) {
                const chunk = content.substring(index, index + 1);
                onStream(chunk);
                index++;
              } else {
                clearInterval(interval);
              }
            }, 50);
          }
        }
      }
    } catch (streamError) {
      console.error('Streaming request failed, falling back to non-streaming:', streamError);
      // 回退到非流式响应
      const nonStreamingResponse = await axios.post<ApiResponse>(API_URL, {
        ...requestData,
        stream: false
      }, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${API_KEY}`
        }
      });

      if (nonStreamingResponse.status === 200 && nonStreamingResponse.data) {
        const content = nonStreamingResponse.data.choices[0]?.message?.content;
        if (content) {
          // 模拟流式输出
          let index = 0;
          const interval = setInterval(() => {
            if (index < content.length) {
              const chunk = content.substring(index, index + 1);
              onStream(chunk);
              index++;
            } else {
              clearInterval(interval);
            }
          }, 50);
        }
      }
    }
  } catch (error) {
    console.error('API request failed:', error);
    if (axios.isAxiosError(error)) {
      console.error('Axios error details:', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        message: error.message
      });
    }
    onError(error as Error);
    throw error;
  }
}
