import { GoogleGenAI, Type } from "@google/genai";
import { BirthDateResult, ActionSuggestion } from '../types';

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const findBirthDate = async (channelName: string): Promise<BirthDateResult> => {
  const modelId = "gemini-3-pro-preview";

  const prompt = `
    Find the reliable birth date of the creator of the YouTube channel "${channelName}".
    
    Execute the following steps using Google Search:
    1. Identify the real name of the creator behind the channel.
    2. Search for "birth date", "birthday", "age" combined with the creator's name and channel name.
    3. Look for reliable sources like Famous Birthdays, Wikipedia, Fandom, or news articles.
    4. Look for social media posts (Twitter/X, Instagram) or YouTube video titles like "My Birthday", "Turning 25", "Draw My Life" that might reveal the date.
    
    Goal:
    - Prioritize finding the **Day and Month**. The Year is secondary but good to have.
    - If you find conflicting dates, use the most credible source.
    - If you cannot find the date, admit it.

    Return the result strictly as a JSON object with this schema:
    {
      "found": boolean,
      "date": string, // Format "YYYY-MM-DD", "MM-DD", or "Unknown"
      "confidence": "High" | "Medium" | "Low",
      "reasoning": "A short explanation of how you deduced the date and where it came from.",
      "sources": ["List of URL titles or domains you found"]
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            found: { type: Type.BOOLEAN },
            date: { type: Type.STRING },
            confidence: { type: Type.STRING, enum: ["High", "Medium", "Low"] },
            reasoning: { type: Type.STRING },
            sources: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING } 
            }
          },
          required: ["found", "date", "confidence", "reasoning", "sources"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");
    
    return JSON.parse(text) as BirthDateResult;
  } catch (error) {
    console.error("Error finding birth date:", error);
    throw error;
  }
};

export const getActionSuggestions = async (channelName: string, birthDate: string, reasoning: string): Promise<ActionSuggestion[]> => {
  const modelId = "gemini-3-flash-preview"; 

  const prompt = `
    I have analyzed the YouTube channel "${channelName}" and found their birth date to be ${birthDate}.
    Context: ${reasoning}.

    Generate 3 creative, funny, or practical suggestions on "What to do with this information?".
    Be witty. Suggestions could range from "Send a cake" to "Calculate their astrological compatibility with the algorithm".
    
    Return JSON:
    [
      { "title": "...", "description": "...", "icon": "emoji" }
    ]
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              icon: { type: Type.STRING }
            }
          }
        }
      }
    });

    const text = response.text;
    if (!text) return [];
    return JSON.parse(text) as ActionSuggestion[];
  } catch (error) {
    console.error("Error generating suggestions:", error);
    return [];
  }
};

export const suggestChannels = async (query: string): Promise<string[]> => {
  if (!query || query.length < 2) return [];
  const modelId = "gemini-3-flash-preview";
  
  const prompt = `
    List 5 real YouTube channel names that start with or are relevant to the query: "${query}".
    Return strictly a JSON array of strings. Example: ["PewDiePie", "MrBeast"].
    Do not add explanations.
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      }
    });
    
    const text = response.text;
    if (!text) return [];
    return JSON.parse(text) as string[];
  } catch (error) {
    return [];
  }
};
