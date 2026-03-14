# 数据库迁移指南：从 IndexedDB 到 PostgreSQL

本文档说明如何将在线课堂系统从本地 IndexedDB 存储迁移到 PostgreSQL 数据库。

## 概述

当前系统使用 IndexedDB 作为本地存储，适合单机使用。当需要部署到服务器或多用户访问时，需要迁移到 PostgreSQL。

迁移策略：
1. 保留现有的 TypeScript 类型定义（无需修改）
2. 创建新的 Prisma 数据库服务层
3. 逐步替换存储调用
4. 保留 IndexedDB 作为可选的客户端缓存

---

## 第一步：配置 PostgreSQL 数据库

### 1.1 安装 PostgreSQL

**Windows:**
```bash
# 使用 winget 安装
winget install PostgreSQL.PostgreSQL

# 或下载安装包：https://www.postgresql.org/download/windows/
```

**macOS:**
```bash
brew install postgresql
brew services start postgresql
```

**Linux (Ubuntu):**
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
```

### 1.2 创建数据库

```bash
# 登录 PostgreSQL
psql -U postgres

# 创建数据库
CREATE DATABASE education_db;

# 创建用户（可选）
CREATE USER edu_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE education_db TO edu_user;
```

### 1.3 配置环境变量

在 `.env` 文件中添加数据库连接：

```env
# .env
DATABASE_URL="postgresql://postgres:password@localhost:5432/education_db?schema=public"

# 或使用单独的用户
DATABASE_URL="postgresql://edu_user:your_password@localhost:5432/education_db?schema=public"
```

---

## 第二步：初始化 Prisma

### 2.1 生成 Prisma Client

```bash
npx prisma generate
```

### 2.2 创建数据表

```bash
# 开发环境 - 创建迁移文件并应用
npx prisma migrate dev --name init

# 生产环境 - 应用已存在的迁移
npx prisma migrate deploy
```

### 2.3 验证数据库

```bash
# 查看生成的表
npx prisma studio
```

这将打开一个 Web 界面，显示数据库中的所有表和数据。

---

## 第三步：创建数据库服务层

### 3.1 创建 Prisma Client 实例

```typescript
// lib/db.ts
import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
```

### 3.2 创建数据库存储服务

```typescript
// lib/db-storage.ts
import { prisma } from './db';
import type { User, Course, Homework, Exam, Discussion, LiveRoom, LiveMessage, HomeworkSubmission, ExamAttempt, Reply } from '@/types';

// User operations
export const dbStorage = {
  // Users
  async getAllUsers() {
    return prisma.user.findMany();
  },

  async getUserById(id: string) {
    return prisma.user.findUnique({ where: { id } });
  },

  async getUserByUsername(username: string) {
    return prisma.user.findUnique({ where: { username } });
  },

  async createUser(data: Omit<User, 'id' | 'createdAt'>) {
    return prisma.user.create({ data });
  },

  // Courses
  async getAllCourses() {
    return prisma.course.findMany();
  },

  async getCourseById(id: string) {
    return prisma.course.findUnique({ where: { id } });
  },

  async getCoursesByTeacher(teacherId: string) {
    return prisma.course.findMany({ where: { teacherId } });
  },

  async createCourse(data: Omit<Course, 'id' | 'createdAt' | 'updatedAt'>) {
    return prisma.course.create({ data });
  },

  // Homework
  async getAllHomework() {
    return prisma.homework.findMany();
  },

  async getHomeworkById(id: string) {
    return prisma.homework.findUnique({ where: { id } });
  },

  async getHomeworkByCourse(courseId: string) {
    return prisma.homework.findMany({ where: { courseId } });
  },

  async createHomework(data: Omit<Homework, 'id' | 'createdAt' | 'updatedAt'>) {
    return prisma.homework.create({ data });
  },

  // Homework Submissions
  async getHomeworkSubmissions(homeworkId: string) {
    return prisma.homeworkSubmission.findMany({ where: { homeworkId } });
  },

  async getStudentSubmission(homeworkId: string, studentId: string) {
    return prisma.homeworkSubmission.findUnique({
      where: { homeworkId_studentId: { homeworkId, studentId } }
    });
  },

  async createHomeworkSubmission(data: Omit<HomeworkSubmission, 'id' | 'createdAt' | 'updatedAt'>) {
    return prisma.homeworkSubmission.create({ data });
  },

  async updateHomeworkSubmission(id: string, data: Partial<HomeworkSubmission>) {
    return prisma.homeworkSubmission.update({ where: { id }, data });
  },

  // Exams
  async getAllExams() {
    return prisma.exam.findMany();
  },

  async getExamById(id: string) {
    return prisma.exam.findUnique({ where: { id } });
  },

  async createExam(data: Omit<Exam, 'id' | 'createdAt' | 'updatedAt'>) {
    return prisma.exam.create({ data });
  },

  // Exam Attempts
  async getExamAttempts(examId: string) {
    return prisma.examAttempt.findMany({ where: { examId } });
  },

  async getStudentExamAttempt(examId: string, studentId: string) {
    return prisma.examAttempt.findUnique({
      where: { examId_studentId: { examId, studentId } }
    });
  },

  async createExamAttempt(data: Omit<ExamAttempt, 'id' | 'createdAt' | 'updatedAt'>) {
    return prisma.examAttempt.create({ data });
  },

  async updateExamAttempt(id: string, data: Partial<ExamAttempt>) {
    return prisma.examAttempt.update({ where: { id }, data });
  },

  // Discussions
  async getAllDiscussions() {
    return prisma.discussion.findMany({ include: { replies: true } });
  },

  async getDiscussionById(id: string) {
    return prisma.discussion.findUnique({ where: { id }, include: { replies: true } });
  },

  async createDiscussion(data: Omit<Discussion, 'id' | 'createdAt' | 'updatedAt' | 'replies'>) {
    return prisma.discussion.create({ data });
  },

  // Replies
  async getRepliesByDiscussion(discussionId: string) {
    return prisma.reply.findMany({ where: { discussionId } });
  },

  async createReply(data: Omit<Reply, 'id' | 'createdAt' | 'updatedAt'>) {
    return prisma.reply.create({ data });
  },

  // Live Rooms
  async getAllLiveRooms() {
    return prisma.liveRoom.findMany();
  },

  async getLiveRoomById(id: string) {
    return prisma.liveRoom.findUnique({ where: { id } });
  },

  async createLiveRoom(data: Omit<LiveRoom, 'id' | 'createdAt' | 'updatedAt'>) {
    return prisma.liveRoom.create({ data });
  },

  async updateLiveRoom(id: string, data: Partial<LiveRoom>) {
    return prisma.liveRoom.update({ where: { id }, data });
  },

  // Live Messages
  async getLiveMessages(roomId: string) {
    return prisma.liveMessage.findMany({ 
      where: { roomId },
      orderBy: { timestamp: 'asc' }
    });
  },

  async createLiveMessage(data: Omit<LiveMessage, 'id' | 'createdAt'>) {
    return prisma.liveMessage.create({ data });
  },

  // Learning Progress
  async getProgress(userId: string, courseId: string) {
    return prisma.learningProgress.findUnique({
      where: { userId_courseId: { userId, courseId } }
    });
  },

  async upsertProgress(data: {
    userId: string;
    courseId: string;
    completedLessons: string[];
    totalTime: number;
  }) {
    return prisma.learningProgress.upsert({
      where: { userId_courseId: { userId: userId, courseId: data.courseId } },
      update: {
        completedLessons: data.completedLessons,
        totalTime: data.totalTime,
        lastAccessedAt: new Date()
      },
      create: {
        ...data,
        lastAccessedAt: new Date()
      }
    });
  },
};
```

---

## 第四步：替换存储调用

### 4.1 创建统一存储接口

```typescript
// lib/storage-switch.ts
import { storage as indexedDBStorage } from './storage';
import { dbStorage } from './db-storage';

// 切换开关：true = 使用 PostgreSQL, false = 使用 IndexedDB
const USE_DATABASE = process.env.DATABASE_URL ? true : false;

export const storage = USE_DATABASE ? {
  // Users
  async getAll(storeName: string) {
    if (storeName === 'users') return dbStorage.getAllUsers();
    // ... 其他表
    return indexedDBStorage.getAll(storeName);
  },

  async get(storeName: string, key: string) {
    switch (storeName) {
      case 'users': return dbStorage.getUserById(key);
      case 'courses': return dbStorage.getCourseById(key);
      case 'homework': return dbStorage.getHomeworkById(key);
      case 'exams': return dbStorage.getExamById(key);
      // ... 其他
      default: return indexedDBStorage.get(storeName, key);
    }
  },

  async put(storeName: string, value: unknown) {
    // 根据 storeName 调用对应的 create/update 方法
    // ...
    return indexedDBStorage.put(storeName, value);
  },

  async query(storeName: string, indexName: string, value: string) {
    switch (storeName) {
      case 'courses' when indexName === 'by-teacher':
        return dbStorage.getCoursesByTeacher(value);
      case 'homework' when indexName === 'by-course':
        return dbStorage.getHomeworkByCourse(value);
      // ... 其他
      default:
        return indexedDBStorage.query(storeName, indexName, value);
    }
  },
} : indexedDBStorage;
```

### 4.2 渐进式替换策略

如果不想一次性替换所有存储，可以逐个模块替换：

```typescript
// contexts/AuthContext.tsx - 只替换用户认证相关
import { dbStorage } from '@/lib/db-storage';

const login = async (username: string, password: string): Promise<boolean> => {
  // 优先使用数据库
  if (process.env.DATABASE_URL) {
    const user = await dbStorage.getUserByUsername(username);
    if (user && user.password === password) {
      setUser(user);
      localStorage.setItem('currentUser', JSON.stringify(user));
      return true;
    }
    return false;
  }
  
  // 回退到 IndexedDB
  const { storage } = await import('@/lib/storage');
  // ...
};
```

---

## 第五步：数据迁移（可选）

如果已有本地数据需要迁移到 PostgreSQL：

```typescript
// scripts/migrate-data.ts
import { storage } from '@/lib/storage';
import { dbStorage } from '@/lib/db-storage';

async function migrateAllData() {
  console.log('Starting data migration...');

  // Migrate Users
  const users = await storage.getAll('users') as any[];
  for (const user of users) {
    await dbStorage.createUser({
      username: user.username,
      password: user.password,
      role: user.role.toUpperCase(),
      name: user.name,
      email: user.email,
      avatar: user.avatar,
    });
    console.log(`Migrated user: ${user.username}`);
  }

  // Migrate Courses
  const courses = await storage.getAll('courses') as any[];
  for (const course of courses) {
    await dbStorage.createCourse({
      title: course.title,
      description: course.description,
      teacherId: course.teacherId,
      cover: course.cover,
      category: course.category,
      duration: course.duration,
      studentsCount: course.studentsCount,
      chapters: course.chapters,
    });
    console.log(`Migrated course: ${course.title}`);
  }

  // ... 继续迁移其他数据

  console.log('Data migration completed!');
}

migrateAllData();
```

运行迁移：
```bash
npx tsx scripts/migrate-data.ts
```

---

## 第六步：部署到生产环境

### 6.1 构建应用

```bash
npm run build
```

### 6.2 生产环境数据库

推荐使用云数据库服务：
- **Supabase** (PostgreSQL + 额外功能)
- **Neon** (Serverless PostgreSQL)
- **Railway** / **Render** / **Fly.io**

示例 - Supabase:
```env
DATABASE_URL="postgresql://postgres:[YOUR-PASSWORD]@db.[YOUR-PROJECT].supabase.co:5432/postgres"
```

### 6.3 环境配置

生产环境 `.env`:
```env
DATABASE_URL="postgresql://..."
NODE_ENV=production
```

---

## 故障排除

### 连接问题

```bash
# 测试数据库连接
npx prisma db execute --sql "SELECT 1"

# 查看 Prisma 错误
npx prisma migrate status
```

### 数据不一致

```bash
# 重置数据库（开发环境）
npx prisma migrate reset

# 查看数据
npx prisma studio
```

---

## 相关文件

- `prisma/schema.prisma` - 数据库模型定义
- `lib/db.ts` - Prisma Client 实例
- `lib/db-storage.ts` - 数据库操作方法
- `lib/storage.ts` - 原 IndexedDB 存储（保留作为回退）
- `.env` - 数据库连接配置
