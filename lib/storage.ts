import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { User, Course, Homework, Exam, Discussion, LiveRoom, LiveMessage, HomeworkSubmission, ExamAttempt, Reply } from '@/types';

interface EducationDB extends DBSchema {
  users: {
    key: string;
    value: User;
    indexes: { 'by-username': string; 'by-role': string };
  };
  courses: {
    key: string;
    value: Course;
    indexes: { 'by-teacher': string; 'by-category': string };
  };
  homework: {
    key: string;
    value: Homework;
    indexes: { 'by-course': string };
  };
  homeworkSubmissions: {
    key: string;
    value: HomeworkSubmission;
    indexes: { 'by-homework': string; 'by-student': string };
  };
  exams: {
    key: string;
    value: Exam;
    indexes: { 'by-course': string };
  };
  examAttempts: {
    key: string;
    value: ExamAttempt;
    indexes: { 'by-exam': string; 'by-student': string };
  };
  discussions: {
    key: string;
    value: Discussion;
    indexes: { 'by-course': string; 'by-user': string };
  };
  replies: {
    key: string;
    value: Reply;
    indexes: { 'by-discussion': string };
  };
  liveRooms: {
    key: string;
    value: LiveRoom;
    indexes: { 'by-course': string; 'by-teacher': string };
  };
  liveMessages: {
    key: string;
    value: LiveMessage;
    indexes: { 'by-room': string };
  };
  progress: {
    key: string;
    value: {
      userId: string;
      courseId: string;
      completedLessons: string[];
      totalTime: number;
      lastAccessedAt: number;
    };
  };
}

let dbPromise: Promise<IDBPDatabase<EducationDB>> | null = null;

export async function getDB() {
  if (!dbPromise) {
    dbPromise = openDB<EducationDB>('education-db', 1, {
      upgrade(db) {
        // Users store
        const userStore = db.createObjectStore('users', { keyPath: 'id' });
        userStore.createIndex('by-username', 'username', { unique: true });
        userStore.createIndex('by-role', 'role');

        // Courses store
        const courseStore = db.createObjectStore('courses', { keyPath: 'id' });
        courseStore.createIndex('by-teacher', 'teacherId');

        // Homework store
        const homeworkStore = db.createObjectStore('homework', { keyPath: 'id' });
        homeworkStore.createIndex('by-course', 'courseId');

        // Homework submissions store
        const submissionStore = db.createObjectStore('homeworkSubmissions', { keyPath: 'id' });
        submissionStore.createIndex('by-homework', 'homeworkId');
        submissionStore.createIndex('by-student', 'studentId');

        // Exams store
        const examStore = db.createObjectStore('exams', { keyPath: 'id' });
        examStore.createIndex('by-course', 'courseId');

        // Exam attempts store
        const attemptStore = db.createObjectStore('examAttempts', { keyPath: 'id' });
        attemptStore.createIndex('by-exam', 'examId');
        attemptStore.createIndex('by-student', 'studentId');

        // Discussions store
        const discussionStore = db.createObjectStore('discussions', { keyPath: 'id' });
        discussionStore.createIndex('by-course', 'courseId');
        discussionStore.createIndex('by-user', 'userId');

        // Replies store
        const replyStore = db.createObjectStore('replies', { keyPath: 'id' });
        replyStore.createIndex('by-discussion', 'discussionId');

        // Live rooms store
        const liveRoomStore = db.createObjectStore('liveRooms', { keyPath: 'id' });
        liveRoomStore.createIndex('by-course', 'courseId');
        liveRoomStore.createIndex('by-teacher', 'teacherId');

        // Live messages store
        const liveMessageStore = db.createObjectStore('liveMessages', { keyPath: 'id' });
        liveMessageStore.createIndex('by-room', 'roomId');

        // Progress store
        db.createObjectStore('progress', { keyPath: 'userId' });
      },
    });
  }
  return dbPromise;
}

// Storage operations with flexible typing for IndexedDB
// Using type assertion to bypass strict idb typing
export const storage = {
  async getAll(storeName: string): Promise<unknown[]> {
    const db = await getDB();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (db as any).getAll(storeName);
  },

  async get(storeName: string, key: string): Promise<unknown> {
    const db = await getDB();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (db as any).get(storeName, key);
  },

  async put(storeName: string, value: unknown): Promise<string> {
    const db = await getDB();
    const item = value as { id?: string };
    const id = item.id || crypto.randomUUID();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (db as any).put(storeName, { ...item, id });
    return id;
  },

  async delete(storeName: string, key: string): Promise<void> {
    const db = await getDB();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (db as any).delete(storeName, key);
  },

  async query(storeName: string, indexName: string, value: string): Promise<unknown[]> {
    const db = await getDB();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (db as any).getAllFromIndex(storeName, indexName, value);
  }
};
