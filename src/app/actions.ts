'use server';

import { generateCodeFromPrompt } from '@/ai/flows/generate-code-from-prompt';
import { explainCodeError } from '@/ai/flows/explain-code-error';

export async function handleGenerateCode(prompt: string): Promise<string> {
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
// Please check your Gemini API key in the .env file.`;
    }
    
    if (errorMessage.includes('Ollama is not running')) {
      return `// Error: Ollama connection failed.
// Please make sure Ollama is running on your local machine.`;
    }

    return `// An error occurred: ${errorMessage}`;
  }
}

export async function handleAiChat(prompt: string, code: string): Promise<string> {
  // For now, we'll just use the code explainer flow as an example
  // In a real app, you might have a more sophisticated routing logic
  // based on the user's prompt.
  try {
    const result = await explainCodeError({ codeError: `${prompt}\n\n${code}` });
    return `${result.explanation}\n\n**Suggested Fixes:**\n${result.suggestedFixes}`;
  } catch (error) {
    console.error(error);
    const errorMessage = error instanceof Error ? error.message : String(error);
     if (errorMessage.includes('Ollama is not running')) {
      return `Error: Ollama connection failed. Please make sure Ollama is running on your local machine.`;
    }
    return `An error occurred: ${errorMessage}`;
  }
}
