'use client';

import { useEffect, useState } from 'react';
import { storage } from '@/lib/storage';
import { Homework, Course, HomeworkSubmission } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';

export default function HomeworkPage() {
  const [homework, setHomework] = useState<Homework[]>([]);
  const [courses, setCourses] = useState<Record<string, Course>>({});
  const [submissions, setSubmissions] = useState<HomeworkSubmission[]>([]);
  const { user } = useAuth();

  useEffect(() => {
    async function load() {
      const [homeworkData, coursesData, submissionsData] = await Promise.all([
        storage.getAll('homework'),
        storage.getAll('courses'),
        storage.getAll('homeworkSubmissions'),
      ]);
      
      const homeworkList = homeworkData as Homework[];
      const coursesList = coursesData as Course[];
      const submissionsList = submissionsData as HomeworkSubmission[];
      
      setHomework(homeworkList);
      setCourses(coursesList.reduce((acc, c) => ({ ...acc, [c.id]: c }), {}));
      
      // Filter submissions for current user
      if (user) {
        const userSubmissions = submissionsList.filter(s => s.studentId === user.id);
        setSubmissions(userSubmissions);
      }
    }
    load();
  }, [user]);

  const getSubmissionStatus = (homeworkId: string) => {
    return submissions.find(s => s.homeworkId === homeworkId);
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('zh-CN');
  };

  const isOverdue = (dueDate: number) => {
    return Date.now() > dueDate;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="text-gray-600 hover:text-gray-800">
              ← 返回
            </Link>
            <h1 className="text-2xl font-bold text-gray-800">作业中心</h1>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="space-y-4">
          {homework.map(hw => {
            const submission = getSubmissionStatus(hw.id);
            const course = courses[hw.courseId];
            const overdue = !submission && isOverdue(hw.dueDate);
            
            return (
              <Link href={`/homework/${hw.id}`} key={hw.id}>
                <div className={`bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition cursor-pointer ${
                  overdue ? 'border-l-4 border-red-500' : ''
                }`}>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h2 className="text-xl font-semibold text-gray-800">{hw.title}</h2>
                        {submission ? (
                          submission.grade !== undefined ? (
                            <span className="px-2 py-1 bg-green-100 text-green-600 text-xs rounded-full">
                              已批改 {submission.grade}分
                            </span>
                          ) : (
                            <span className="px-2 py-1 bg-blue-100 text-blue-600 text-xs rounded-full">
                              已提交
                            </span>
                          )
                        ) : overdue ? (
                          <span className="px-2 py-1 bg-red-100 text-red-600 text-xs rounded-full">
                            已逾期
                          </span>
                        ) : (
                          <span className="px-2 py-1 bg-yellow-100 text-yellow-600 text-xs rounded-full">
                            未提交
                          </span>
                        )}
                      </div>
                      <p className="text-gray-600 text-sm mb-2">{course?.title || '未知课程'}</p>
                      <p className="text-gray-500 text-sm line-clamp-2">{hw.description}</p>
                    </div>
                    <div className="text-right ml-4">
                      <div className="text-sm text-gray-500">截止日期</div>
                      <div className={`font-medium ${overdue ? 'text-red-600' : 'text-gray-800'}`}>
                        {formatDate(hw.dueDate)}
                      </div>
                      <div className="text-sm text-gray-500 mt-1">{hw.totalPoints}分</div>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {homework.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📝</div>
            <p className="text-gray-500">暂无作业</p>
          </div>
        )}
      </main>
    </div>
  );
}
