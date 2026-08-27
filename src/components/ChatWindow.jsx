import React, { useRef, useEffect } from 'react';
import Message from './Message';
import InputBox from './InputBox';
import { Sparkles, Code, BookOpen, Briefcase, Atom, AlertTriangle, PanelLeftOpen } from 'lucide-react';

/**
 * Suggestions array for the initial empty chat welcome screen
 */
const SUGGESTIONS = [
  {
    icon: Code,
    title: 'Explain Java OOP',
    desc: 'Understand Object-Oriented Programming principles with code samples',
    prompt: 'Explain Java Object-Oriented Programming (OOP) concepts with clean code examples.',
  },
  {
    icon: BookOpen,
    title: 'Write a Python program',
    desc: 'Generate efficient Python functions and algorithms',
    prompt: 'Write a Python program to calculate the Fibonacci sequence up to N terms with explanation.',
  },
  {
    icon: Briefcase,
    title: 'Help me prepare for an interview',
    desc: 'Technical questions, system design, and soft skills tips',
    prompt: 'Help me prepare for a Software Engineering placement interview with top technical and HR questions.',
  },
  {
    icon: Atom,
    title: 'Explain React hooks',
    desc: 'Learn useState, useEffect, useRef and custom hooks',
    prompt: 'Explain React hooks like useState, useEffect, and useRef with beginner-friendly examples.',
  },
];

/**
 * ChatWindow Component
 * Container for chat message stream, welcome prompt cards, auto-scrolling,
 * loading animations, error banners, and message input dock.
 */
const ChatWindow = ({
  messages,
  isLoading,
  error,
  sidebarOpen,
  onToggleSidebar,
  onSendMessage,
  onRegenerate,
  onStopGeneration,
  apiKeyMissing,
}) => {
  const messagesEndRef = useRef(null);

  // Auto scroll to bottom when messages or loading state changes
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  return (
    <main className="chat-window">
      {/* Floating Re-open Sidebar trigger if closed */}
      {!sidebarOpen && (
        <button
          className="floating-sidebar-btn"
          onClick={onToggleSidebar}
          title="Open Sidebar"
          aria-label="Open Sidebar"
        >
          <PanelLeftOpen size={18} />
          <span className="btn-label">Chats</span>
        </button>
      )}

      {/* Messages Scroll Area */}
      <div className="messages-scroll-area">
        {messages.length === 0 ? (
          /* Welcome Screen */
          <div className="welcome-screen">
            <div className="welcome-header">
              <div className="welcome-logo">
                <Sparkles size={40} className="sparkle-hero-icon" />
              </div>
              <h1 className="welcome-title">How can I help you today?</h1>
              <p className="welcome-subtitle">
                Powered by Google Gemini AI • Ask anything, analyze images, or practice code
              </p>
            </div>

            <div className="suggestions-grid">
              {SUGGESTIONS.map((s, index) => {
                const IconComponent = s.icon;
                return (
                  <button
                    key={index}
                    className="suggestion-card"
                    onClick={() => onSendMessage(s.prompt)}
                    disabled={apiKeyMissing}
                  >
                    <div className="card-icon">
                      <IconComponent size={20} />
                    </div>
                    <div className="card-content">
                      <span className="card-title">{s.title}</span>
                      <span className="card-desc">{s.desc}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          /* Messages List */
          <div className="messages-list">
            {messages.map((msg, index) => {
              const isLastAI =
                index === messages.length - 1 && msg.role === 'assistant';

              return (
                <Message
                  key={msg.id || index}
                  message={msg}
                  isLast={isLastAI}
                  onRegenerate={onRegenerate}
                  isLoading={isLoading}
                />
              );
            })}

            {/* AI Thinking/Typing Loading Indicator */}
            {isLoading && (
              <div className="message-row ai-row loading-row">
                <div className="message-container">
                  <div className="message-avatar ai-avatar">
                    <Sparkles size={18} />
                  </div>
                  <div className="message-content-wrapper">
                    <div className="message-header">
                      <span className="message-author">AI Assistant</span>
                    </div>
                    <div className="typing-indicator-bubble">
                      <div className="typing-dot"></div>
                      <div className="typing-dot"></div>
                      <div className="typing-dot"></div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Error Banner */}
            {error && (
              <div className="error-banner">
                <AlertTriangle size={18} className="error-icon" />
                <div className="error-text">
                  <strong>Error:</strong> {error}
                </div>
              </div>
            )}

            {/* Ref anchor for smooth scrolling */}
            <div ref={messagesEndRef} className="scroll-anchor" />
          </div>
        )}
      </div>

      {/* Message Input Dock */}
      <InputBox
        onSendMessage={onSendMessage}
        isLoading={isLoading}
        onStopGeneration={onStopGeneration}
        disabled={apiKeyMissing}
      />
    </main>
  );
};

export default ChatWindow;
