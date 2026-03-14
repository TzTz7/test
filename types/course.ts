export interface Course {
  id: string;
  title: string;
  description: string;
  teacherId: string;
  cover?: string;
  category: string;
  duration: string;
  studentsCount: number;
  chapters: Chapter[];
  createdAt: number;
  updatedAt: number;
}

export interface Chapter {
  id: string;
  title: string;
  lessons: Lesson[];
}

export interface Lesson {
  id: string;
  title: string;
  type: 'video' | 'text' | 'quiz';
  duration?: string;
  content: string;
  completed?: boolean;
}
