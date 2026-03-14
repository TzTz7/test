export interface Exam {
  id: string;
  courseId: string;
  title: string;
  description: string;
  duration: number;
  totalPoints: number;
  questions: Question[];
  startTime?: number;
  endTime?: number;
  createdAt: number;
}

export interface Question {
  id: string;
  type: 'single' | 'multiple' | 'essay';
  content: string;
  options?: string[];
  correctAnswer?: string | string[];
  points: number;
}

export interface ExamAttempt {
  id: string;
  examId: string;
  studentId: string;
  answers: Record<string, string | string[]>;
  score?: number;
  startedAt: number;
  submittedAt?: number;
}
