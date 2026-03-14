export interface Homework {
  id: string;
  courseId: string;
  title: string;
  description: string;
  dueDate: number;
  totalPoints: number;
  attachments?: string[];
  createdAt: number;
}

export interface HomeworkSubmission {
  id: string;
  homeworkId: string;
  studentId: string;
  content: string;
  attachments?: string[];
  submittedAt: number;
  grade?: number;
  feedback?: string;
  gradedAt?: number;
}
