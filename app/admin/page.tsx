'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { storage } from '@/lib/storage';
import { User, Course, Homework, Exam } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';

export default function AdminPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState({ users: 0, courses: 0, homework: 0, exams: 0 });
  const [activeTab, setActiveTab] = useState<'users' | 'courses' | 'homework' | 'exams'>('users');
  const [users, setUsers] = useState<User[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [homework, setHomework] = useState<Homework[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);

  useEffect(() => {
    if (!isLoading && (!user || (user.role !== 'admin' && user.role !== 'teacher'))) {
      router.push('/dashboard');
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    async function load() {
      const [usersData, coursesData, homeworkData, examsData] = await Promise.all([
        storage.getAll('users'),
        storage.getAll('courses'),
        storage.getAll('homework'),
        storage.getAll('exams'),
      ]);
      
      setUsers(usersData as User[]);
      setCourses(coursesData as Course[]);
      setHomework(homeworkData as Homework[]);
      setExams(examsData as Exam[]);
      
      setStats({
        users: (usersData as User[]).length,
        courses: (coursesData as Course[]).length,
        homework: (homeworkData as Homework[]).length,
        exams: (examsData as Exam[]).length,
      });
    }
    load();
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-500">加载中...</div>
      </div>
    );
  }

  if (!user || (user.role !== 'admin' && user.role !== 'teacher')) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="text-gray-600 hover:text-gray-800">
              ← 返回
            </Link>
            <h1 className="text-2xl font-bold text-gray-800">管理后台</h1>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Stats */}
        <div className="grid grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="text-4xl mb-2">👥</div>
            <div className="text-2xl font-bold">{stats.users}</div>
            <div className="text-gray-500">用户总数</div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="text-4xl mb-2">📚</div>
            <div className="text-2xl font-bold">{stats.courses}</div>
            <div className="text-gray-500">课程总数</div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="text-4xl mb-2">📝</div>
            <div className="text-2xl font-bold">{stats.homework}</div>
            <div className="text-gray-500">作业总数</div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="text-4xl mb-2">📋</div>
            <div className="text-2xl font-bold">{stats.exams}</div>
            <div className="text-gray-500">考试总数</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {(['users', 'courses', 'homework', 'exams'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-lg transition ${
                activeTab === tab
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-100'
              }`}
            >
              {tab === 'users' && '用户管理'}
              {tab === 'courses' && '课程管理'}
              {tab === 'homework' && '作业管理'}
              {tab === 'exams' && '考试管理'}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="bg-white rounded-xl shadow-sm">
          {activeTab === 'users' && (
            <div className="p-6">
              <h2 className="text-lg font-semibold mb-4">用户列表</h2>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="text-left border-b">
                      <th className="pb-3 font-medium">用户名</th>
                      <th className="pb-3 font-medium">姓名</th>
                      <th className="pb-3 font-medium">角色</th>
                      <th className="pb-3 font-medium">邮箱</th>
                      <th className="pb-3 font-medium">注册时间</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(u => (
                      <tr key={u.id} className="border-b">
                        <td className="py-3">{u.username}</td>
                        <td className="py-3">{u.name}</td>
                        <td className="py-3">
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            u.role === 'admin' ? 'bg-purple-100 text-purple-600' :
                            u.role === 'teacher' ? 'bg-blue-100 text-blue-600' :
                            'bg-green-100 text-green-600'
                          }`}>
                            {u.role === 'admin' ? '管理员' : u.role === 'teacher' ? '教师' : '学生'}
                          </span>
                        </td>
                        <td className="py-3 text-gray-500">{u.email || '-'}</td>
                        <td className="py-3 text-gray-500">
                          {new Date(u.createdAt).toLocaleDateString('zh-CN')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'courses' && (
            <div className="p-6">
              <h2 className="text-lg font-semibold mb-4">课程列表</h2>
              <div className="space-y-4">
                {courses.map(c => (
                  <div key={c.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <h3 className="font-medium">{c.title}</h3>
                      <p className="text-sm text-gray-500">{c.category} · {c.duration}</p>
                    </div>
                    <span className="px-2 py-1 bg-blue-100 text-blue-600 text-xs rounded-full">
                      {c.studentsCount} 学生
                    </span>
                  </div>
                ))}
                {courses.length === 0 && (
                  <p className="text-gray-500 text-center py-4">暂无课程</p>
                )}
              </div>
            </div>
          )}

          {activeTab === 'homework' && (
            <div className="p-6">
              <h2 className="text-lg font-semibold mb-4">作业列表</h2>
              <div className="space-y-4">
                {homework.map(h => (
                  <div key={h.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <h3 className="font-medium">{h.title}</h3>
                      <p className="text-sm text-gray-500">
                        满分: {h.totalPoints}分 · 截止: {new Date(h.dueDate).toLocaleDateString('zh-CN')}
                      </p>
                    </div>
                  </div>
                ))}
                {homework.length === 0 && (
                  <p className="text-gray-500 text-center py-4">暂无作业</p>
                )}
              </div>
            </div>
          )}

          {activeTab === 'exams' && (
            <div className="p-6">
              <h2 className="text-lg font-semibold mb-4">考试列表</h2>
              <div className="space-y-4">
                {exams.map(e => (
                  <div key={e.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <h3 className="font-medium">{e.title}</h3>
                      <p className="text-sm text-gray-500">
                        时长: {e.duration}分钟 · {e.questions?.length || 0}题
                      </p>
                    </div>
                    <span className="px-2 py-1 bg-green-100 text-green-600 text-xs rounded-full">
                      {e.totalPoints}分
                    </span>
                  </div>
                ))}
                {exams.length === 0 && (
                  <p className="text-gray-500 text-center py-4">暂无考试</p>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
