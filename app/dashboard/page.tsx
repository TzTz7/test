'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { initializeDemoData } from '@/lib/init-data';
import Link from 'next/link';
import { User, Course, Homework, Exam, LiveRoom } from '@/types';

export default function DashboardPage() {
  const { user, logout, isLoading } = useAuth();
  const router = useRouter();
  const [courses, setCourses] = useState<Course[]>([]);
  const [homework, setHomework] = useState<Homework[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [liveRooms, setLiveRooms] = useState<LiveRoom[]>([]);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login');
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    async function loadData() {
      await initializeDemoData();
      const { storage } = await import('@/lib/storage');
      
      const [coursesData, homeworkData, examsData, liveData] = await Promise.all([
        storage.getAll('courses'),
        storage.getAll('homework'),
        storage.getAll('exams'),
        storage.getAll('liveRooms'),
      ]);
      
      setCourses(coursesData as Course[]);
      setHomework(homeworkData as Homework[]);
      setExams(examsData as Exam[]);
      setLiveRooms(liveData as LiveRoom[]);
    }
    
    if (user) {
      loadData();
    }
  }, [user]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-500">加载中...</div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">在线课堂</h1>
          <div className="flex items-center gap-4">
            <span className="text-gray-600">
              {user.name} ({user.role === 'teacher' ? '教师' : user.role === 'student' ? '学生' : '管理员'})
            </span>
            <button
              onClick={logout}
              className="text-blue-600 hover:text-blue-700"
            >
              退出登录
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Welcome */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-800 mb-2">欢迎回来，{user.name}！</h2>
          <p className="text-gray-500">今天我们学习什么内容？</p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="text-3xl mb-2">📚</div>
            <div className="text-2xl font-bold">{courses.length}</div>
            <div className="text-gray-500">课程数量</div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="text-3xl mb-2">📝</div>
            <div className="text-2xl font-bold">{homework.length}</div>
            <div className="text-gray-500">作业数量</div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="text-3xl mb-2">📋</div>
            <div className="text-2xl font-bold">{exams.length}</div>
            <div className="text-gray-500">考试数量</div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="text-3xl mb-2">🎥</div>
            <div className="text-2xl font-bold">{liveRooms.length}</div>
            <div className="text-gray-500">直播课堂</div>
          </div>
        </div>

        {/* Navigation Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Link href="/courses" className="block">
            <div className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition cursor-pointer">
              <div className="text-4xl mb-4">📖</div>
              <h3 className="text-xl font-semibold mb-2">课程学习</h3>
              <p className="text-gray-500">浏览和学习课程内容</p>
            </div>
          </Link>

          <Link href="/homework" className="block">
            <div className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition cursor-pointer">
              <div className="text-4xl mb-4">✏️</div>
              <h3 className="text-xl font-semibold mb-2">作业中心</h3>
              <p className="text-gray-500">查看和提交作业</p>
            </div>
          </Link>

          <Link href="/exams" className="block">
            <div className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition cursor-pointer">
              <div className="text-4xl mb-4">📊</div>
              <h3 className="text-xl font-semibold mb-2">考试中心</h3>
              <p className="text-gray-500">参加在线考试</p>
            </div>
          </Link>

          <Link href="/live" className="block">
            <div className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition cursor-pointer">
              <div className="text-4xl mb-4">🎥</div>
              <h3 className="text-xl font-semibold mb-2">直播课堂</h3>
              <p className="text-gray-500">参与实时直播课程</p>
            </div>
          </Link>

          <Link href="/discussions" className="block">
            <div className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition cursor-pointer">
              <div className="text-4xl mb-4">💬</div>
              <h3 className="text-xl font-semibold mb-2">讨论区</h3>
              <p className="text-gray-500">与同学和老师交流</p>
            </div>
          </Link>

          {user.role === 'teacher' || user.role === 'admin' ? (
            <Link href="/admin" className="block">
              <div className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition cursor-pointer">
                <div className="text-4xl mb-4">⚙️</div>
                <h3 className="text-xl font-semibold mb-2">管理后台</h3>
                <p className="text-gray-500">管理课程和用户</p>
              </div>
            </Link>
          ) : null}
        </div>
      </main>
    </div>
  );
}
