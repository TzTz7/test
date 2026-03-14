'use client';

import { useEffect, useState } from 'react';
import { storage } from '@/lib/storage';
import { Course, User } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [teachers, setTeachers] = useState<Record<string, User>>({});
  const { user } = useAuth();

  useEffect(() => {
    async function load() {
      const coursesData = await storage.getAll('courses');
      const usersData = await storage.getAll('users');
      
      const coursesList = coursesData as Course[];
      const usersList = usersData as User[];
      
      const teacherMap = usersList
        .filter(u => u.role === 'teacher')
        .reduce((acc, t) => ({ ...acc, [t.id]: t }), {} as Record<string, User>);
      
      setCourses(coursesList);
      setTeachers(teacherMap);
    }
    load();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="text-gray-600 hover:text-gray-800">
              ← 返回
            </Link>
            <h1 className="text-2xl font-bold text-gray-800">课程列表</h1>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map(course => (
            <Link href={`/courses/${course.id}`} key={course.id}>
              <div className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-lg transition cursor-pointer h-full">
                <div className="h-40 bg-gradient-to-r from-blue-500 to-indigo-600 flex items-center justify-center">
                  <span className="text-6xl">📚</span>
                </div>
                <div className="p-6">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="px-2 py-1 bg-blue-100 text-blue-600 text-xs rounded-full">
                      {course.category}
                    </span>
                  </div>
                  <h2 className="text-xl font-semibold mb-2 text-gray-800">{course.title}</h2>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">{course.description}</p>
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span>👨‍🏫 {teachers[course.teacherId]?.name || '未知'}</span>
                    <span>⏱️ {course.duration}</span>
                  </div>
                  <div className="mt-4 pt-4 border-t text-sm text-gray-500">
                    {course.chapters?.reduce((acc, ch) => acc + ch.lessons.length, 0) || 0} 个课时
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {courses.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📚</div>
            <p className="text-gray-500">暂无课程</p>
          </div>
        )}
      </main>
    </div>
  );
}
