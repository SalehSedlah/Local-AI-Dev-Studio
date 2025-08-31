'use server';

import { generateCodeFromPrompt } from '@/ai/flows/generate-code-from-prompt';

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
    return `// An error occurred: ${error instanceof Error ? error.message : String(error)}`;
  }
}
