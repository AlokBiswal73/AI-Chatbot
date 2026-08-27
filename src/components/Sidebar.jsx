import React, { useState } from 'react';
import { Plus, MessageSquare, Trash2, X, Sparkles, AlertCircle, UserCheck } from 'lucide-react';

/**
 * Sidebar Component
 * Displays conversation history, creation of new chats, and clear all functionality.
 * Created by Alok Biswal.
 */
const Sidebar = ({
  isOpen,
  onClose,
  conversations,
  activeChatId,
  onSelectChat,
  onNewChat,
  onDeleteChat,
  onClearAllChats,
  apiKeyMissing,
}) => {
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const handleDeleteClick = (e, id) => {
    e.stopPropagation();
    if (deleteConfirmId === id) {
      onDeleteChat(id);
      setDeleteConfirmId(null);
    } else {
      setDeleteConfirmId(id);
      setTimeout(() => {
        setDeleteConfirmId((prev) => (prev === id ? null : prev));
      }, 3000);
    }
  };

  const handleClearAllClick = () => {
    if (showClearConfirm) {
      onClearAllChats();
      setShowClearConfirm(false);
    } else {
      setShowClearConfirm(true);
      setTimeout(() => setShowClearConfirm(false), 4000);
    }
  };

  return (
    <>
      {/* Mobile backdrop overlay */}
      <div
        className={`sidebar-backdrop ${isOpen ? 'active' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className={`app-sidebar ${isOpen ? 'open' : ''}`}>
        {/* Sidebar Header */}
        <div className="sidebar-header">
          <div className="sidebar-brand">
            <div className="brand-logo-small">
              <Sparkles size={18} />
            </div>
            <span className="sidebar-brand-name">AI Chat</span>
          </div>

          <button
            className="icon-btn mobile-close-btn"
            onClick={onClose}
            aria-label="Close sidebar"
            title="Close Sidebar"
          >
            <X size={20} />
          </button>
        </div>

        {/* New Chat Button */}
        <button className="new-chat-btn" onClick={onNewChat}>
          <Plus size={18} />
          <span>New Chat</span>
        </button>

        {/* API Key Warning Alert if missing */}
        {apiKeyMissing && (
          <div className="sidebar-api-alert">
            <AlertCircle size={16} />
            <div className="alert-content">
              <strong>API Key Not Set</strong>
              <p>Add <code>VITE_GEMINI_API_KEY</code> to <code>.env</code> file.</p>
            </div>
          </div>
        )}

        {/* Chat History List */}
        <div className="conversations-container">
          <div className="conversations-label">Recent Chats</div>
          
          {conversations.length === 0 ? (
            <div className="empty-history">
              <MessageSquare size={24} className="empty-icon" />
              <p>No chat history yet.</p>
              <span>Click "New Chat" to begin a conversation.</span>
            </div>
          ) : (
            <ul className="conversations-list">
              {conversations.map((chat) => {
                const isActive = chat.id === activeChatId;
                const isConfirmingDelete = deleteConfirmId === chat.id;

                return (
                  <li
                    key={chat.id}
                    className={`conversation-item ${isActive ? 'active' : ''}`}
                    onClick={() => onSelectChat(chat.id)}
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        onSelectChat(chat.id);
                      }
                    }}
                  >
                    <MessageSquare size={16} className="chat-icon" />
                    <span className="chat-title" title={chat.title}>
                      {chat.title || 'New Conversation'}
                    </span>

                    <button
                      className={`delete-chat-btn ${isConfirmingDelete ? 'confirming' : ''}`}
                      onClick={(e) => handleDeleteClick(e, chat.id)}
                      aria-label={`Delete chat ${chat.title}`}
                      title={isConfirmingDelete ? 'Click to confirm delete' : 'Delete conversation'}
                    >
                      <Trash2 size={15} />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Sidebar Footer & Developer Credit */}
        <div className="sidebar-footer">
          {conversations.length > 0 && (
            <button
              className={`clear-all-btn ${showClearConfirm ? 'confirming' : ''}`}
              onClick={handleClearAllClick}
            >
              <Trash2 size={16} />
              <span>{showClearConfirm ? 'Confirm Clear All?' : 'Clear All Chats'}</span>
            </button>
          )}

          <div className="developer-credit">
            <UserCheck size={14} className="credit-icon" />
            <span>Developed by <strong>Alok Biswal</strong></span>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
