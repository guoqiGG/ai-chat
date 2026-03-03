# AI 聊天助手

基于 Vue 3 + TypeScript + Vite 开发的 AI 聊天助手，调用智谱 AI API 实现对话功能。

## 功能特性

- ✅ 多轮对话，AI 能记住之前的对话内容
- ✅ 流式输出，AI 回答逐字显示
- ✅ 对话记录保存在本地，刷新页面不会丢失
- ✅ 支持清空对话，开始新的话题
- ✅ Markdown 渲染，包括代码高亮
- ✅ 深色主题，现代简约设计
- ✅ 响应式布局，支持移动端适配
- ✅ 错误处理和加载状态提示

## 技术栈

- Vue 3 + TypeScript
- Vite
- Tailwind CSS
- axios
- markdown-it + highlight.js
- md-editor-v3

## 安装步骤

1. 克隆项目
   ```bash
   git clone <repository-url>
   cd ai-chat-app
   ```

2. 安装依赖
   ```bash
   npm install
   ```

3. 配置 API Key
   在 `.env` 文件中填入你的智谱 AI API Key：
   ```
   VITE_ZHIPU_API_KEY=your_api_key_here
   ```

4. 启动开发服务器
   ```bash
   npm run dev
   ```

5. 构建生产版本
   ```bash
   npm run build
   ```

## 使用方法

1. 在输入框中输入你的问题
2. 点击发送按钮或按 Enter 键发送消息
3. 等待 AI 回复（回复会逐字显示）
4. 可以继续提问，AI 会记住之前的对话内容
5. 点击顶部的 "清空对话" 按钮可以开始新的话题

## 界面预览

- 现代简约的深色主题设计
- 类似微信的聊天界面布局
- 流畅的动画效果
- 响应式设计，适配各种设备

## 注意事项

- API Key 从环境变量读取，不要硬编码在代码中
- 确保网络连接正常，以便与智谱 AI API 进行通信
- 对于较长的对话，可能会受到 API 上下文长度的限制

