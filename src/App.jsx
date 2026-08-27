import React, { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import ChatWindow from './components/ChatWindow';
import { generateAIResponse, isApiKeyConfigured } from './services/gemini';

const STORAGE_KEYS = {
  CONVERSATIONS: 'ai_chat_conversations_v4',
  ACTIVE_ID: 'ai_chat_active_id_v4',
  THEME: 'ai_chat_theme_v4',
};

function App() {
  // Theme State
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem(STORAGE_KEYS.THEME) || 'dark';
  });

  // Conversations State
  const [conversations, setConversations] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CONVERSATIONS);
      return saved ? JSON.parse(saved) : [];
    } catch (err) {
      console.error('Failed to load conversations from localStorage:', err);
      return [];
    }
  });

  // Active Chat ID State
  const [activeChatId, setActiveChatId] = useState(() => {
    return localStorage.getItem(STORAGE_KEYS.ACTIVE_ID) || null;
  });

  // Sidebar Open State: defaults to open on desktop (>768px), closed on mobile
  const [sidebarOpen, setSidebarOpen] = useState(() => {
    return window.innerWidth > 768;
  });

  // UI & Network States
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const apiKeyMissing = !isApiKeyConfigured();

  // Apply Theme to DOM root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
  }, [theme]);

  // Persist Conversations to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CONVERSATIONS, JSON.stringify(conversations));
    } catch (err) {
      console.error('Failed to save conversations to localStorage:', err);
    }
  }, [conversations]);

  // Persist Active Chat ID to localStorage
  useEffect(() => {
    if (activeChatId) {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_ID, activeChatId);
    } else {
      localStorage.removeItem(STORAGE_KEYS.ACTIVE_ID);
    }
  }, [activeChatId]);

  // Helper to create a new empty conversation object
  const createNewChatObject = useCallback(() => {
    return {
      id: `chat_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      title: 'New Conversation',
      messages: [],
      createdAt: new Date().toISOString(),
    };
  }, []);

  // Ensure active conversation exists
  useEffect(() => {
    if (conversations.length === 0) {
      const initialChat = createNewChatObject();
      setConversations([initialChat]);
      setActiveChatId(initialChat.id);
    } else if (!activeChatId || !conversations.some((c) => c.id === activeChatId)) {
      setActiveChatId(conversations[0].id);
    }
  }, [conversations, activeChatId, createNewChatObject]);

  // Get current active conversation
  const activeConversation = conversations.find((c) => c.id === activeChatId) || {
    id: activeChatId,
    title: 'New Conversation',
    messages: [],
  };

  // Close sidebar on mobile screens when action is triggered
  const autoCloseMobileSidebar = () => {
    if (window.innerWidth <= 768) {
      setSidebarOpen(false);
    }
  };

  // --- HANDLERS ---

  const handleNewChat = () => {
    const newChat = createNewChatObject();
    setConversations((prev) => [newChat, ...prev]);
    setActiveChatId(newChat.id);
    setError(null);
    autoCloseMobileSidebar();
  };

  const handleSelectChat = (id) => {
    setActiveChatId(id);
    setError(null);
    autoCloseMobileSidebar();
  };

  const handleDeleteChat = (id) => {
    setConversations((prev) => {
      const filtered = prev.filter((chat) => chat.id !== id);
      if (filtered.length === 0) {
        const fallback = createNewChatObject();
        setActiveChatId(fallback.id);
        return [fallback];
      }
      if (activeChatId === id) {
        setActiveChatId(filtered[0].id);
      }
      return filtered;
    });
  };

  const handleClearAllChats = () => {
    const freshChat = createNewChatObject();
    setConversations([freshChat]);
    setActiveChatId(freshChat.id);
    setError(null);
    autoCloseMobileSidebar();
  };

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleToggleSidebar = () => {
    setSidebarOpen((prev) => !prev);
  };

  // Send Text + Multiple Image Attachments & Fetch AI Response
  const handleSendMessage = async (text, imagesPayload = []) => {
    const imagesArray = Array.isArray(imagesPayload)
      ? imagesPayload
      : imagesPayload
      ? [imagesPayload]
      : [];

    if ((!text && imagesArray.length === 0) || isLoading) return;
    setError(null);
    autoCloseMobileSidebar();

    const userMessage = {
      id: `msg_usr_${Date.now()}`,
      role: 'user',
      content: text || '',
      images: imagesArray,
      timestamp: new Date().toISOString(),
    };

    const isFirstMessage = activeConversation.messages.length === 0;
    let titleText = text ? text.slice(0, 32) : `📷 ${imagesArray.length} Image${imagesArray.length > 1 ? 's' : ''}`;
    if (text && text.length > 32) titleText += '...';

    const newTitle = isFirstMessage ? titleText : activeConversation.title;

    const updatedMessages = [...activeConversation.messages, userMessage];

    setConversations((prev) =>
      prev.map((chat) =>
        chat.id === activeChatId
          ? { ...chat, title: newTitle, messages: updatedMessages }
          : chat
      )
    );

    setIsLoading(true);

    try {
      const responseText = await generateAIResponse(updatedMessages);

      const aiMessage = {
        id: `msg_ai_${Date.now()}`,
        role: 'assistant',
        content: responseText,
        timestamp: new Date().toISOString(),
      };

      setConversations((prev) =>
        prev.map((chat) =>
          chat.id === activeChatId
            ? { ...chat, messages: [...chat.messages, aiMessage] }
            : chat
        )
      );
    } catch (err) {
      console.error('Error generating AI response:', err);
      setError(err.message || 'An unexpected error occurred while communicating with AI.');
    } finally {
      setIsLoading(false);
    }
  };

  // Regenerate Last AI Response
  const handleRegenerate = async () => {
    if (isLoading || activeConversation.messages.length === 0) return;

    const currentMessages = activeConversation.messages;
    const lastMsg = currentMessages[currentMessages.length - 1];

    let messagesToUse = currentMessages;
    if (lastMsg.role === 'assistant') {
      messagesToUse = currentMessages.slice(0, -1);
    }

    if (messagesToUse.length === 0) return;

    setConversations((prev) =>
      prev.map((chat) =>
        chat.id === activeChatId
          ? { ...chat, messages: messagesToUse }
          : chat
      )
    );

    setIsLoading(true);
    setError(null);

    try {
      const responseText = await generateAIResponse(messagesToUse);

      const newAiMessage = {
        id: `msg_ai_${Date.now()}`,
        role: 'assistant',
        content: responseText,
        timestamp: new Date().toISOString(),
      };

      setConversations((prev) =>
        prev.map((chat) =>
          chat.id === activeChatId
            ? { ...chat, messages: [...messagesToUse, newAiMessage] }
            : chat
        )
      );
    } catch (err) {
      console.error('Error regenerating AI response:', err);
      setError(err.message || 'Failed to regenerate response.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleStopGeneration = () => {
    setIsLoading(false);
  };

  return (
    <div className="app-container">
      <Header
        theme={theme}
        sidebarOpen={sidebarOpen}
        onToggleTheme={handleToggleTheme}
        onToggleSidebar={handleToggleSidebar}
        onNewChat={handleNewChat}
        apiKeyMissing={apiKeyMissing}
      />

      <div className="app-body">
        <Sidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          conversations={conversations}
          activeChatId={activeChatId}
          onSelectChat={handleSelectChat}
          onNewChat={handleNewChat}
          onDeleteChat={handleDeleteChat}
          onClearAllChats={handleClearAllChats}
          apiKeyMissing={apiKeyMissing}
        />

        <ChatWindow
          messages={activeConversation.messages}
          isLoading={isLoading}
          error={error}
          sidebarOpen={sidebarOpen}
          onToggleSidebar={handleToggleSidebar}
          onSendMessage={handleSendMessage}
          onRegenerate={handleRegenerate}
          onStopGeneration={handleStopGeneration}
          apiKeyMissing={apiKeyMissing}
        />
      </div>
    </div>
  );
}

export default App;
