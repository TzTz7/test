import { storage } from './storage';
import { User, Course, Homework, Exam, LiveRoom, Discussion } from '@/types';

export async function initializeDemoData() {
  const users = await storage.getAll('users');
  if (users.length > 0) return; // Already initialized

  // Create demo users
  const teacher: User = {
    id: 'teacher-1',
    username: 'teacher',
    password: '123456',
    role: 'teacher',
    name: '张老师',
    email: 'teacher@example.com',
    createdAt: Date.now(),
  };

  const student: User = {
    id: 'student-1',
    username: 'student',
    password: '123456',
    role: 'student',
    name: '李同学',
    email: 'student@example.com',
    createdAt: Date.now(),
  };

  const admin: User = {
    id: 'admin-1',
    username: 'admin',
    password: '123456',
    role: 'admin',
    name: '管理员',
    createdAt: Date.now(),
  };

  await storage.put('users', teacher);
  await storage.put('users', student);
  await storage.put('users', admin);

  // Create demo course
  const course: Course = {
    id: 'course-1',
    title: 'JavaScript 入门教程',
    description: '从零开始学习 JavaScript 编程，掌握前端开发基础',
    teacherId: teacher.id,
    cover: '',
    category: '编程',
    duration: '20小时',
    studentsCount: 1,
    chapters: [
      {
        id: 'chapter-1',
        title: '第一章：JavaScript 基础',
        lessons: [
          {
            id: 'lesson-1',
            title: '变量和数据类型',
            type: 'video',
            duration: '15分钟',
            content: '介绍 JavaScript 中的变量声明和数据类型',
          },
          {
            id: 'lesson-2',
            title: '运算符和表达式',
            type: 'video',
            duration: '20分钟',
            content: '学习 JavaScript 中的运算符',
          },
        ],
      },
      {
        id: 'chapter-2',
        title: '第二章：函数和对象',
        lessons: [
          {
            id: 'lesson-3',
            title: '函数的定义和调用',
            type: 'video',
            duration: '25分钟',
            content: '学习如何定义和调用函数',
          },
        ],
      },
    ],
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  await storage.put('courses', course);

  // Create demo homework
  const homework: Homework = {
    id: 'homework-1',
    courseId: course.id,
    title: 'JavaScript 基础练习',
    description: '完成以下 JavaScript 练习题',
    dueDate: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 days from now
    totalPoints: 100,
    createdAt: Date.now(),
  };
  await storage.put('homework', homework);

  // Create demo exam
  const exam: Exam = {
    id: 'exam-1',
    courseId: course.id,
    title: 'JavaScript 基础知识测验',
    description: '测试你对 JavaScript 基础知识的掌握程度',
    duration: 30,
    totalPoints: 100,
    questions: [
      {
        id: 'q1',
        type: 'single',
        content: '下列哪个不是 JavaScript 的数据类型？',
        options: ['String', 'Number', 'Boolean', 'Char'],
        correctAnswer: 'Char',
        points: 20,
      },
      {
        id: 'q2',
        type: 'multiple',
        content: '下列哪些是 JavaScript 的变量声明方式？',
        options: ['var', 'let', 'const', 'define'],
        correctAnswer: ['var', 'let', 'const'],
        points: 30,
      },
      {
        id: 'q3',
        type: 'essay',
        content: '请简述 JavaScript 中 var、let、const 的区别',
        points: 50,
      },
    ],
    createdAt: Date.now(),
  };
  await storage.put('exams', exam);

  // Create demo live room
  const liveRoom: LiveRoom = {
    id: 'live-1',
    title: 'JavaScript 实战课程',
    courseId: course.id,
    teacherId: teacher.id,
    status: 'scheduled',
    scheduledAt: Date.now() + 2 * 60 * 60 * 1000, // 2 hours from now
    viewerCount: 0,
  };
  await storage.put('liveRooms', liveRoom);

  // Create demo discussion
  const discussion: Discussion = {
    id: 'discussion-1',
    courseId: course.id,
    userId: student.id,
    title: '如何更好地学习 JavaScript？',
    content: '大家有什么好的学习方法推荐吗？',
    replies: [],
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  await storage.put('discussions', discussion);

  console.log('Demo data initialized successfully');
}
