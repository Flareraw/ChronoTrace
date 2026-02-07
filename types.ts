export interface BirthDateResult {
  found: boolean;
  date: string; // YYYY-MM-DD or MM-DD or "Unknown"
  confidence: 'High' | 'Medium' | 'Low';
  reasoning: string;
  sources: string[];
}

export interface TaskLogItem {
  id: string;
  message: string;
  status: 'pending' | 'completed' | 'failed';
}

export interface ActionSuggestion {
  title: string;
  description: string;
  icon: string;
}

export enum AnalysisStatus {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}
