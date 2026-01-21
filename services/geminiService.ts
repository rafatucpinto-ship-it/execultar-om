
import { GoogleGenAI, Type } from "@google/genai";
import { Task } from "../types";

export const getAIOptimization = async (description: string, location: string): Promise<any> => {
  // Initialize GoogleGenAI with process.env.API_KEY directly inside the function per guidelines
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Otimize esta tarefa: "${description}" no local "${location}". Forneça uma descrição mais profissional, uma categoria sugerida (Trabalho, Pessoal, Saúde, Educação, Outros) e uma estimativa de horas.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          optimizedDescription: { type: Type.STRING },
          category: { type: Type.STRING },
          suggestedHours: { type: Type.NUMBER },
          reasoning: { type: Type.STRING }
        },
        required: ["optimizedDescription", "category", "suggestedHours"]
      }
    }
  });

  // Accessing text property directly as it is not a method
  return JSON.parse(response.text?.trim() || "{}");
};

export const getSmartProductivityTip = async (tasks: Task[]): Promise<string> => {
  // Initialize GoogleGenAI with process.env.API_KEY directly inside the function per guidelines
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  // Fix: Replaced non-existent 'totalHours' with 'hours' and 'minutes' from Task type
  const taskSummary = tasks.map(t => `${t.description} (${t.hours}h ${t.minutes}m)`).join(", ");
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Com base nestas tarefas: ${taskSummary || "Nenhuma tarefa"}, dê uma dica curta e motivadora de produtividade em português.`,
  });

  // Accessing text property directly as it is not a method
  return response.text || "Continue focado em seus objetivos!";
};
