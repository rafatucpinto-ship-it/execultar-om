
export interface Task {
  id: string;
  description: string;
  location: string;
  omNumber: string; // Novo campo para o número da OM
  hours: number;
  minutes: number;
  completed: boolean;
  createdAt: number;
  category: 'Trabalho' | 'Pessoal' | 'Saúde' | 'Educação' | 'Outros';
}

export interface AIInsight {
  suggestion: string;
  optimizedDescription: string;
  suggestedHours: number;
}
