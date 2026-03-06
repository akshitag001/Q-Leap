export enum RoadmapStep {
  INTRODUCTION = 'INTRO',
  GATES = 'GATES',
  ALGORITHMS = 'ALGORITHMS',
  CRYPTOGRAPHY = 'CRYPTO'
}

export interface QubitState {
  theta: number; // Polar angle (0 to PI)
  phi: number;   // Azimuthal angle (0 to 2*PI)
  label: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface NewsletterForm {
  email: string;
  experienceLevel: 'beginner' | 'intermediate' | 'advanced';
  interests: string;
}