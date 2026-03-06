import { GoogleGenAI, Type } from "@google/genai";
import { QuizQuestion } from '../types';

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const chatWithGemini = async (message: string, context: string): Promise<string> => {
  try {
    const model = 'gemini-2.5-flash';
    const systemInstruction = `You are a friendly and expert Quantum Computing Tutor named "Q-Bot".
    Your goal is to explain complex quantum concepts (Qubits, Superposition, Entanglement, Gates, Algorithms like Grover/Shor) in simple, intuitive terms.
    The user is currently viewing the "${context}" section of the app.
    Keep answers concise (under 150 words) unless asked for a deep dive.
    Use analogies where possible.`;

    const response = await ai.models.generateContent({
      model,
      contents: message,
      config: {
        systemInstruction,
      }
    });

    return response.text || "I'm having trouble entangling my thoughts right now. Please try again.";
  } catch (error) {
    console.error("Gemini Chat Error:", error);
    return "Error connecting to the quantum realm (API Error).";
  }
};

export const generateQuiz = async (topic: string): Promise<QuizQuestion[]> => {
  try {
    const model = 'gemini-2.5-flash';
    const prompt = `Generate 3 multiple-choice questions about ${topic} in Quantum Computing.`;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              correctAnswerIndex: { type: Type.INTEGER },
              explanation: { type: Type.STRING }
            },
            required: ["question", "options", "correctAnswerIndex", "explanation"]
          }
        }
      }
    });

    const jsonText = response.text;
    if (!jsonText) return [];
    return JSON.parse(jsonText) as QuizQuestion[];

  } catch (error) {
    console.error("Gemini Quiz Error:", error);
    return [];
  }
};