# AI Chat - Modern ChatGPT Clone powered by Gemini AI

A complete, responsive, full-featured AI chatbot web application built with **React.js (JavaScript)**, **Vite**, **Pure CSS**, and the official **Google Gemini AI API**.

**Developed & Maintained by:** **Alok Biswal**

![Developer](https://img.shields.io/badge/Developer-Alok_Biswal-blue?logo=github)
![React](https://img.shields.io/badge/React-19.0-61dafb?logo=react)
![Vite](https://img.shields.io/badge/Vite-6.0-646cff?logo=vite)
![Google Gemini AI](https://img.shields.io/badge/Gemini_AI-3.6_Flash-8e75ff?logo=google)
![CSS3](https://img.shields.io/badge/Pure_CSS-Vanilla-1572b6?logo=css3)

---

## 👨‍💻 Developer Information

- **Project Owner**: **Alok Biswal**
- **Project Name**: AI Chat (ChatGPT Web Application)
- **Primary Tech Stack**: React.js, JavaScript, HTML5, Vanilla CSS, Vite, Google Gemini AI API

---

## 📌 Table of Contents
1. [Project Overview](#-project-overview)
2. [Key Features](#-key-features)
3. [Tech Stack](#-tech-stack)
4. [Project Structure](#-project-structure)
5. [Installation & Setup](#-installation--setup)
6. [Configuring the Gemini API Key](#-configuring-the-gemini-api-key)
7. [API Security Best Practices](#-api-security-best-practices)
8. [How the Chatbot Works (Data Flow)](#-how-the-chatbot-works-data-flow)
9. [React Concepts Demonstrated (Placement Interview Guide)](#-react-concepts-demonstrated-placement-interview-guide)

---

## 🚀 Project Overview

**AI Chat** is a modern conversational assistant designed and built by **Alok Biswal**. It provides a real-time chat interface where users can ask questions, request code snippets, practice technical interview questions, or brainstorm ideas. The app connects directly to Google's **Gemini AI model** to deliver intelligent, multi-turn responses with full markdown and code syntax formatting.

---

## ✨ Key Features

- 💬 **ChatGPT-Style Layout**: Sidebar navigation, message timeline, auto-scrolling, and bottom input dock.
- 🤖 **Real AI Integration**: Powered by Google Gemini AI (`@google/genai` SDK).
- 📜 **Conversation Management**:
  - Create **New Chats**.
  - History saved automatically in `localStorage`.
  - Auto-generated conversation titles based on the first prompt.
  - Delete individual chats or **Clear All Chats** with confirmation prompts.
- 💡 **Interactive Suggestion Cards**: Welcome screen with clickable prompt starters.
- 🎨 **Dark & Light Mode**: Seamless theme switcher with persistent user preference.
- 📱 **100% Mobile Responsive**: Slide-out hamburger drawer menu on mobile viewports.
- 📝 **Markdown & Code Block Support**: Renders headings, bold text, lists, and code blocks with horizontal scroll.
- 📋 **Copy to Clipboard**: Quick copy buttons for full AI responses and code snippets with checkmark feedback.
- 🔄 **Regenerate Response**: Re-trigger generation for the last prompt.
- ⚡ **Auto-Resizing Input**: Textarea expands as you type (Enter to send, Shift+Enter for new lines).
- 🛡️ **Error Handling & Validation**: Graceful banners for network failures, rate limits, or missing API keys.

---

## 🛠️ Tech Stack

- **Developer**: Alok Biswal
- **Frontend Library**: React.js (v19)
- **Build Tool**: Vite
- **Language**: JavaScript (ES6+)
- **Styling**: Pure Vanilla CSS (Flexbox, Grid, CSS Custom Properties, Animations, Media Queries)
- **AI SDK**: `@google/genai`
- **Markdown & Icons**: `react-markdown`, `remark-gfm`, `lucide-react`
- **Storage**: Browser `localStorage`

---

## 📁 Project Structure

```text
AI CHAT BOAT/
├── public/
├── src/
│   ├── components/
│   │   ├── Header.jsx       # Top bar (Logo, theme toggle, mobile menu trigger)
│   │   ├── Sidebar.jsx      # Drawer with conversation history, clear all, & author badge
│   │   ├── ChatWindow.jsx   # Message stream, welcome cards & auto-scroll anchor
│   │   ├── Message.jsx      # Individual message bubble with Markdown & Copy code
│   │   └── InputBox.jsx     # Auto-resizing input textarea with send/stop actions
│   ├── services/
│   │   └── gemini.js        # Gemini API service & history formatter
│   ├── App.jsx              # Main React state container & storage manager
│   ├── main.jsx             # Entry point
│   ├── App.css              # ChatGPT layout styling & responsive media queries
│   └── index.css            # CSS variables, themes & global reset rules
├── .env                     # Local environment variables (do NOT commit to git)
├── .env.example             # Template for required environment variables
├── .gitignore               # Files excluded from git tracking
├── package.json             # Project dependencies & scripts (Author: Alok Biswal)
├── vite.config.js           # Vite configuration
└── README.md                # Documentation by Alok Biswal
```

---

## ⚙️ Installation & Setup

```bash
cd "AI CHAT BOAT"
npm install
npm run dev
```

---

## 🎓 Placement Interview Statement by Alok Biswal

When presenting this project in college placement interviews, **Alok Biswal** can highlight:

1. **Independent Architecture**: Built from scratch using Vite, React.js hooks, and pure CSS without relying on utility libraries like Tailwind or Bootstrap.
2. **State & Local Persistence**: Complete chat state persistence using `useState`, `useEffect`, and `localStorage`.
3. **Real-time API Integration**: Asynchronous API communication using `@google/genai` with model fallback handling.
4. **Clean Code & Design**: Accessible UX, dark/light theme switching via CSS variables, and full mobile responsiveness.
