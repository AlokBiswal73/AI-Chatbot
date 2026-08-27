import React, { useState, useRef, useEffect } from 'react';
import { Send, Square, Image as ImageIcon, X } from 'lucide-react';

/**
 * InputBox Component
 * Handles text input and multiple image file attachments for Gemini AI prompts.
 */
const InputBox = ({
  onSendMessage,
  isLoading,
  onStopGeneration,
  disabled,
}) => {
  const [input, setInput] = useState('');
  const [selectedImages, setSelectedImages] = useState([]);
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);

  // Auto-resize textarea height
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`;
    }
  }, [input]);

  // Handle Multi-Image File Selection
  const handleImageSelect = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    // Limit maximum total attached images to 6
    if (selectedImages.length + files.length > 6) {
      alert('You can attach a maximum of 6 images per message.');
    }

    const filesToProcess = files.slice(0, 6 - selectedImages.length);

    const imagePromises = filesToProcess.map((file) => {
      return new Promise((resolve) => {
        if (!file.type.startsWith('image/')) {
          alert(`File "${file.name}" is not a valid image.`);
          return resolve(null);
        }

        if (file.size > 5 * 1024 * 1024) {
          alert(`File "${file.name}" exceeds 5MB limit.`);
          return resolve(null);
        }

        const reader = new FileReader();
        reader.onload = (event) => {
          const dataUrl = event.target.result;
          const base64Data = dataUrl.split(',')[1];
          resolve({
            id: `img_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
            dataUrl,
            base64Data,
            mimeType: file.type,
            name: file.name,
          });
        };
        reader.readAsDataURL(file);
      });
    });

    const newProcessedImages = await Promise.all(imagePromises);
    const validNewImages = newProcessedImages.filter(Boolean);

    setSelectedImages((prev) => [...prev, ...validNewImages]);

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Remove individual image from selection list
  const handleRemoveImage = (idToRemove) => {
    setSelectedImages((prev) => prev.filter((img) => img.id !== idToRemove));
  };

  const handleSubmit = (e) => {
    if (e) e.preventDefault();

    const hasText = Boolean(input.trim());
    const hasImages = selectedImages.length > 0;

    if ((!hasText && !hasImages) || isLoading || disabled) return;

    onSendMessage(input.trim(), selectedImages);

    // Reset input & image states
    setInput('');
    setSelectedImages([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }

    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const canSend = (input.trim() || selectedImages.length > 0) && !isLoading && !disabled;

  return (
    <div className="input-area-container">
      <div className="input-box-wrapper">
        {/* Multi-Image Attachment Preview Strip */}
        {selectedImages.length > 0 && (
          <div className="multi-image-preview-container">
            <div className="image-preview-header">
              <span>Attached Images ({selectedImages.length}/6)</span>
            </div>
            <div className="image-previews-list">
              {selectedImages.map((img) => (
                <div key={img.id} className="image-preview-wrapper">
                  <img src={img.dataUrl} alt={img.name} className="image-preview-thumb" />
                  <button
                    type="button"
                    className="remove-image-btn"
                    onClick={() => handleRemoveImage(img.id)}
                    title={`Remove ${img.name}`}
                    aria-label={`Remove ${img.name}`}
                  >
                    <X size={13} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="input-form">
          {/* Hidden File Input supporting multiple file selections */}
          <input
            type="file"
            multiple
            ref={fileInputRef}
            onChange={handleImageSelect}
            accept="image/*"
            style={{ display: 'none' }}
          />

          {/* Image Upload Trigger Button */}
          <button
            type="button"
            className={`input-btn image-upload-btn ${selectedImages.length > 0 ? 'active' : ''}`}
            onClick={() => fileInputRef.current?.click()}
            disabled={disabled || isLoading}
            title="Attach images to analyze"
            aria-label="Attach images to analyze"
          >
            <ImageIcon size={19} />
          </button>

          <textarea
            ref={textareaRef}
            className="chat-textarea"
            placeholder={
              disabled
                ? 'Configure API key in .env file to start chatting...'
                : selectedImages.length > 0
                ? `Ask something about these ${selectedImages.length} images...`
                : 'Message AI Assistant or upload multiple images...'
            }
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            rows={1}
            aria-label="Chat input message"
          />

          <div className="input-actions">
            {isLoading ? (
              <button
                type="button"
                className="input-btn stop-btn"
                onClick={onStopGeneration}
                title="Stop response generation"
                aria-label="Stop response generation"
              >
                <Square size={16} />
              </button>
            ) : (
              <button
                type="submit"
                className="input-btn send-btn"
                disabled={!canSend}
                title="Send Message (Enter)"
                aria-label="Send Message"
              >
                <Send size={18} />
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="input-disclaimer">
        <span>Upload multiple images & ask questions. Press Enter to send, Shift+Enter for new line.</span>
      </div>
    </div>
  );
};

export default InputBox;
