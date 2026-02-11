const { GoogleGenAI } = require('@google/genai');

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function validateYouTubeUrl(url) {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: `You are a YouTube URL validator. Analyze the following URL and determine if it is a valid YouTube video URL.

URL: ${url}

Return a JSON object with these fields:
- "isValid": boolean — true if this is a valid YouTube video URL
- "videoId": string or null — the YouTube video ID if valid
- "cleanUrl": string or null — the canonical YouTube URL (https://www.youtube.com/watch?v=VIDEO_ID) if valid
- "reason": string — explanation of why the URL is valid or invalid`,
    config: {
      responseMimeType: 'application/json',
    },
  });

  return JSON.parse(response.text);
}

module.exports = { validateYouTubeUrl };
