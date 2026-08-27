import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { User, Sparkles, Copy, Check, RotateCw } from 'lucide-react';

/**
 * Custom CodeBlock sub-component for rendering markdown code blocks
 */
const CodeBlock = ({ children, className }) => {
  const [copied, setCopied] = useState(false);
  const match = /language-(\w+)/.exec(className || '');
  const language = match ? match[1] : 'code';
  const codeContent = String(children).replace(/\n$/, '');

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(codeContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy code:', err);
    }
  };

  return (
    <div className="code-block-wrapper">
      <div className="code-block-header">
        <span className="code-language">{language}</span>
        <button
          className="copy-code-btn"
          onClick={handleCopyCode}
          aria-label="Copy code to clipboard"
          title="Copy Code"
        >
          {copied ? (
            <>
              <Check size={14} className="success-icon" />
              <span>Copied!</span>
            </>
          ) : (
            <>
              <Copy size={14} />
              <span>Copy Code</span>
            </>
          )}
        </button>
      </div>
      <div className="code-block-content">
        <pre className={className}>
          <code>{children}</code>
        </pre>
      </div>
    </div>
  );
};

/**
 * Message Component
 * Renders individual chat message bubble (User or AI) with Markdown formatting,
 * multiple image attachments gallery, copy functionality, and regeneration triggers.
 */
const Message = ({
  message,
  isLast,
  onRegenerate,
  isLoading,
}) => {
  const [copiedMessage, setCopiedMessage] = useState(false);
  const isUser = message.role === 'user';

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopiedMessage(true);
      setTimeout(() => setCopiedMessage(false), 2000);
    } catch (err) {
      console.error('Failed to copy message:', err);
    }
  };

  // Support both multiple images array (message.images) and single image (message.image)
  const imagesList = Array.isArray(message.images)
    ? message.images
    : message.image
    ? [message.image]
    : [];

  return (
    <div className={`message-row ${isUser ? 'user-row' : 'ai-row'}`}>
      <div className="message-container">
        {/* Avatar Icon */}
        <div className={`message-avatar ${isUser ? 'user-avatar' : 'ai-avatar'}`}>
          {isUser ? <User size={18} /> : <Sparkles size={18} />}
        </div>

        {/* Bubble Content */}
        <div className="message-content-wrapper">
          <div className="message-header">
            <span className="message-author">{isUser ? 'You' : 'AI Assistant'}</span>
            {message.timestamp && (
              <span className="message-time">
                {new Date(message.timestamp).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            )}
          </div>

          <div className="message-bubble">
            {/* Display Multiple Image Attachments Grid */}
            {imagesList.length > 0 && (
              <div className={`message-images-grid ${imagesList.length === 1 ? 'single-image' : 'multi-images'}`}>
                {imagesList.map((img, idx) => (
                  <div key={img.id || idx} className="message-image-card">
                    <img
                      src={img.dataUrl}
                      alt={img.name || `Attached image ${idx + 1}`}
                      className="message-attached-image"
                    />
                  </div>
                ))}
              </div>
            )}

            {isUser ? (
              // User plain text content
              message.content ? (
                <p className="user-text-content">{message.content}</p>
              ) : null
            ) : (
              // AI Markdown content
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  code({ node, inline, className, children, ...props }) {
                    if (inline) {
                      return <code className="inline-code" {...props}>{children}</code>;
                    }
                    return <CodeBlock className={className}>{children}</CodeBlock>;
                  },
                }}
              >
                {message.content}
              </ReactMarkdown>
            )}
          </div>

          {/* Action Toolbar for AI responses */}
          {!isUser && (
            <div className="message-actions">
              <button
                className="action-btn copy-btn"
                onClick={handleCopyMessage}
                aria-label="Copy AI response"
                title="Copy Response"
              >
                {copiedMessage ? (
                  <>
                    <Check size={14} className="success-icon" />
                    <span className="action-label">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy size={14} />
                    <span className="action-label">Copy</span>
                  </>
                )}
              </button>

              {/* Show Regenerate button for the last AI message */}
              {isLast && onRegenerate && (
                <button
                  className="action-btn regenerate-btn"
                  onClick={onRegenerate}
                  disabled={isLoading}
                  aria-label="Regenerate AI response"
                  title="Regenerate response"
                >
                  <RotateCw size={14} className={isLoading ? 'spin' : ''} />
                  <span className="action-label">Regenerate</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Message;
