import { GoogleGenAI, Type } from "@google/genai";
import { SolverState, Suggestion } from "../types";

// Initialize the client with the environment variable
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Generates a list of possible 5-letter words based on Wordle constraints.
 */
export const getWordSuggestions = async (
  solverState: SolverState
): Promise<Suggestion[]> => {
  const { pattern, yellows, mustExclude } = solverState;

  // Format pattern (Green)
  const formattedPattern = pattern
    .map((char) => (char.trim() === "" ? "_" : char.toUpperCase()))
    .join("");

  // Aggregate "Must Contain" from all yellow inputs
  // We collect all unique letters entered in the yellow inputs
  const allYellowChars = new Set<string>();
  yellows.forEach(posString => {
    posString.split('').forEach(c => allYellowChars.add(c));
  });
  const mustContainStr = Array.from(allYellowChars).join(", ");

  // Build positional exclusion rules
  // E.g. "Position 2 must NOT contain: L"
  const positionalExclusions = yellows
    .map((chars, index) => {
        if (!chars) return null;
        return `- Position ${index + 1} must NOT contain any of: [${chars.split('').join(', ')}]`;
    })
    .filter(Boolean)
    .join("\n    ");

  const prompt = `
    I am playing a word game like Wordle. I need a list of valid English 5-letter words that fit these specific constraints:
    
    1. **Exact Pattern (Green)**: ${formattedPattern} (where '_' represents an unknown letter).
    
    2. **Must Contain (Yellow)**: The letters [${mustContainStr}] must exist somewhere in the word.
    
    3. **Positional Exclusions (Yellow Constraints)**:
       These letters are present in the word but are KNOWN to NOT be at specific positions:
       ${positionalExclusions || "(No positional exclusions specified)"}

    4. **Must NOT Contain (Gray)**: The letters [${mustExclude
      .toUpperCase()
      .split("")
      .join(", ")}] must NOT appear in the word.

    **Instructions**:
    - Return only common, valid English dictionary words.
    - Sort them by probability (commonality).
    - Limit to top 20 suggestions.
    - Provide a concise Chinese translation (Simplified Chinese) for each word (max 4 characters).
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            suggestions: {
              type: Type.ARRAY,
              items: { 
                type: Type.OBJECT,
                properties: {
                    word: { type: Type.STRING },
                    translation: { type: Type.STRING, description: "Concise Simplified Chinese meaning" }
                },
                required: ["word", "translation"]
              },
              description: "List of valid words with translations.",
            },
          },
          required: ["suggestions"],
        },
      },
    });

    const result = JSON.parse(response.text || "{}");
    
    // Sanitize results
    const items: Suggestion[] = (result.suggestions || [])
      .map((item: any) => ({
        word: item.word?.toUpperCase().trim(),
        translation: item.translation?.trim()
      }))
      .filter((item: Suggestion) => item.word && item.word.length === 5);

    return items;
  } catch (error) {
    console.error("Error fetching suggestions:", error);
    throw error;
  }
};