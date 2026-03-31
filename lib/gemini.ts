import { generateStoryboardAction, generatePanelImageAction } from "@/lib/server/gemini-actions";

export interface Panel {
  panel_number: number;
  description: string;
  dialogue: string;
  image_prompt: string;
  image_url?: string;
}

export interface Storyboard {
  story_summary: string;
  panels: Panel[];
}

export async function generateStoryboard(storyText: string): Promise<Storyboard> {
  const result = await generateStoryboardAction(storyText);

  if (result.error) {
    console.error(result.error);
    throw new Error(result.error);
  }

  return result.data as Storyboard;
}

export async function generatePanelImage(prompt: string): Promise<string> {
  const result = await generatePanelImageAction(prompt);

  if (result.error) {
    console.error(result.error);
    throw new Error(result.error);
  }

  return result.data as string;
}
