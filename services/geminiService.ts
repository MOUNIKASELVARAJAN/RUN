
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const getNarratorCommentary = async (score: number, deathReason: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are the Ancient Spirit of the Cursed Temple. A foolish explorer just died. 
      Score: ${score} meters. 
      Cause of Death: ${deathReason}.
      Give a short (max 2 sentences), mystical, and slightly mocking commentary about their failure.`,
      config: {
        temperature: 0.9,
        maxOutputTokens: 100,
      }
    });
    return response.text || "The temple claims another soul. Your journey ends in dust.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "The temple claims another soul. Your journey ends in dust.";
  }
};

export const getGameIntro = async () => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are the Ancient Spirit of the Cursed Temple. Give a one-sentence mystical welcome to a new explorer who is about to run for their life.`,
      config: {
        temperature: 0.8,
        maxOutputTokens: 60,
      }
    });
    return response.text || "Run, mortal, for the shadows grow hungry.";
  } catch (error) {
    return "Run, mortal, for the shadows grow hungry.";
  }
};
