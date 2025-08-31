'use server';

import { generateCodeFromPrompt } from '@/ai/flows/generate-code-from-prompt';

export async function handleGenerateCode(prompt: string): Promise<string> {
  if (!process.env.GEMINI_API_KEY && !process.env.GOOGLE_API_KEY) {
    return `// Error: API key not found.
// Please get a Gemini API key from Google AI Studio and add it to your .env.local file.
// Example: GEMINI_API_KEY=YOUR_API_KEY_HERE`;
  }
  
  try {
    if (!prompt) {
      return '// Please enter a prompt.';
    }
    const result = await generateCodeFromPrompt({ prompt });
    // The AI might return markdown with code blocks, so we extract it.
    const code = result.code.replace(/```(html|javascript|jsx|tsx|css)?/g, '').replace(/```/g, '').trim();
    return code;
  } catch (error) {
    console.error(error);
    const errorMessage = error instanceof Error ? error.message : String(error);

    if (errorMessage.includes('API key not valid')) {
       return `// Error: Invalid API key.
// Please check your Gemini API key in the .env.local file.`;
    }

    return `// An error occurred: ${errorMessage}`;
  }
}
