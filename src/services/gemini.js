import { GoogleGenAI } from '@google/genai';

/**
 * Helper to retrieve the Gemini API key from environment variables.
 */
export const getApiKey = () => {
  return import.meta.env.VITE_GEMINI_API_KEY || '';
};

/**
 * Checks if the API key is configured.
 * @returns {boolean}
 */
export const isApiKeyConfigured = () => {
  const key = getApiKey();
  return Boolean(key && key.trim() !== '' && key !== 'your_gemini_api_key_here');
};

/**
 * Generates an AI response from Gemini based on conversation history,
 * supporting multi-turn chat and multiple attached images per message.
 * 
 * @param {Array<{role: string, content: string, images?: Array<{base64Data: string, mimeType: string}>, image?: object}>} messages - Conversation history.
 * @param {Object} options - Custom model configuration.
 * @returns {Promise<string>} Generated text response.
 */
export const generateAIResponse = async (messages, options = {}) => {
  const apiKey = getApiKey();

  if (!isApiKeyConfigured()) {
    throw new Error(
      'Gemini API Key missing or invalid. Please add VITE_GEMINI_API_KEY to your .env file.'
    );
  }

  if (!messages || messages.length === 0) {
    throw new Error('No messages provided for generation.');
  }

  // Multimodal working models in priority order
  const modelsToTry = [
    options.model || 'gemini-3.6-flash',
    'gemini-flash-latest',
    'gemini-3.5-flash',
    'gemini-flash-lite-latest',
  ];

  const ai = new GoogleGenAI({ apiKey });
  let lastError = null;

  // Format messages into Google Gen AI multimodal contents structure
  const formattedContents = messages.map((msg) => {
    const parts = [];

    // Text content part
    if (msg.content && msg.content.trim() !== '') {
      parts.push({ text: msg.content.trim() });
    }

    // Support both multiple images array (msg.images) and single image fallback (msg.image)
    const imagesList = Array.isArray(msg.images)
      ? msg.images
      : msg.image
      ? [msg.image]
      : [];

    imagesList.forEach((img) => {
      if (img && img.base64Data && img.mimeType) {
        parts.push({
          inlineData: {
            data: img.base64Data,
            mimeType: img.mimeType,
          },
        });
      }
    });

    // Ensure at least one part exists
    if (parts.length === 0) {
      parts.push({ text: ' ' });
    }

    return {
      role: msg.role === 'assistant' || msg.role === 'model' ? 'model' : 'user',
      parts,
    };
  });

  for (const modelName of modelsToTry) {
    try {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: formattedContents,
      });

      if (response && response.text) {
        return response.text;
      }
    } catch (err) {
      console.warn(`Model ${modelName} failed, attempting next fallback model...`, err);
      lastError = err;

      const errString = String(err?.message || JSON.stringify(err));

      if (errString.includes('API_KEY_INVALID') || errString.includes('API key not valid')) {
        throw new Error('Invalid Gemini API Key. Please double-check your VITE_GEMINI_API_KEY in the .env file.');
      }
    }
  }

  const finalErrMessage = lastError?.message || 'Rate limit or connection issue. Please try again.';
  if (finalErrMessage.includes('RESOURCE_EXHAUSTED') || finalErrMessage.includes('quota')) {
    throw new Error('Gemini API free tier rate limit reached. Please wait a few seconds before trying again.');
  }

  throw new Error(`Gemini AI Error: ${finalErrMessage}`);
};
