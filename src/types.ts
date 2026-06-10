export interface Note {
  id: string;
  title: string;
  content: string;
  updatedAt: string;
  color?: string;
  tags?: string[];
}

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  status: 'todo' | 'in_progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
  dueDate?: string;
  subtasks: Subtask[];
  aiSuggested?: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: string;
}

export interface AISettings {
  temperature?: number;
  systemInstruction?: string;
}
