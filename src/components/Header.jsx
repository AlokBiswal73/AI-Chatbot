import React from 'react';
import { Menu, Plus, Sun, Moon, Sparkles, PanelLeftClose, PanelLeftOpen } from 'lucide-react';

/**
 * Header Component
 * Renders top navigation bar with sidebar toggle button (visible on all devices), logo, theme switcher, and new chat action.
 */
const Header = ({
  theme,
  sidebarOpen,
  onToggleTheme,
  onToggleSidebar,
  onNewChat,
  apiKeyMissing,
}) => {
  return (
    <header className="app-header">
      <div className="header-left">
        <button
          className="icon-btn sidebar-toggle-btn"
          onClick={onToggleSidebar}
          aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
          title={sidebarOpen ? 'Collapse Sidebar' : 'Open Sidebar'}
        >
          {sidebarOpen ? <PanelLeftClose size={20} /> : <PanelLeftOpen size={20} />}
        </button>

        <div className="brand">
          <div className="brand-logo">
            <Sparkles size={20} className="sparkle-icon" />
          </div>
          <span className="brand-title">AI Chat</span>
          <span className="brand-badge">Gemini AI</span>
        </div>
      </div>

      <div className="header-right">
        {apiKeyMissing && (
          <span className="api-key-warning-badge" title="Set VITE_GEMINI_API_KEY in .env file">
            ⚠️ API Key Missing
          </span>
        )}

        <button
          className="new-chat-header-btn"
          onClick={onNewChat}
          aria-label="Start a new chat"
          title="Start a new conversation"
        >
          <Plus size={18} />
          <span className="btn-text">New Chat</span>
        </button>

        <button
          className="icon-btn theme-toggle-btn"
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
        >
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>
      </div>
    </header>
  );
};

export default Header;
