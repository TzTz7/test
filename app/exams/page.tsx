'use client';

import { useEffect, useState } from 'react';
import { storage } from '@/lib/storage';
import { Exam, Course, ExamAttempt } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';

export default function ExamsPage() {
  const [exams, setExams] = useState<Exam[]>([]);
  const [courses, setCourses] = useState<Record<string, Course>>({});
  const [attempts, setAttempts] = useState<ExamAttempt[]>([]);
  const { user } = useAuth();

  useEffect(() => {
    async function load() {
      const [examsData, coursesData, attemptsData] = await Promise.all([
        storage.getAll('exams'),
        storage.getAll('courses'),
        storage.getAll('examAttempts'),
      ]);
      
      const examsList = examsData as Exam[];
      const coursesList = coursesData as Course[];
      const attemptsList = attemptsData as ExamAttempt[];
      
      setExams(examsList);
      setCourses(coursesList.reduce((acc, c) => ({ ...acc, [c.id]: c }), {}));
      
      if (user) {
        const userAttempts = attemptsList.filter(a => a.studentId === user.id);
        setAttempts(userAttempts);
      }
    }
    load();
  }, [user]);

  const getBestScore = (examId: string) => {
    const examAttempts = attempts.filter(a => a.examId === examId && a.score !== undefined);
    if (examAttempts.length === 0) return null;
    return Math.max(...examAttempts.map(a => a.score || 0));
  };

  const getLastAttempt = (examId: string) => {
    return attempts.find(a => a.examId === examId);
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
            <h1 className="text-2xl font-bold text-gray-800">考试中心</h1>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="space-y-4">
          {exams.map(exam => {
            const course = courses[exam.courseId];
            const bestScore = getBestScore(exam.id);
            const lastAttempt = getLastAttempt(exam.id);
            const isPassed = bestScore !== null && bestScore >= 60;
            
            return (
              <Link href={`/exams/${exam.id}`} key={exam.id}>
                <div className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition cursor-pointer">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h2 className="text-xl font-semibold text-gray-800">{exam.title}</h2>
                        {bestScore !== null ? (
                          isPassed ? (
                            <span className="px-2 py-1 bg-green-100 text-green-600 text-xs rounded-full">
                              已通过 {bestScore}分
                            </span>
                          ) : (
                            <span className="px-2 py-1 bg-red-100 text-red-600 text-xs rounded-full">
                              未通过 {bestScore}分
                            </span>
                          )
                        ) : (
                          <span className="px-2 py-1 bg-yellow-100 text-yellow-600 text-xs rounded-full">
                            未参加
                          </span>
                        )}
                      </div>
                      <p className="text-gray-600 text-sm mb-2">{course?.title || '未知课程'}</p>
                      <p className="text-gray-500 text-sm line-clamp-2">{exam.description}</p>
                    </div>
                    <div className="text-right ml-4">
                      <div className="text-sm text-gray-500">考试时长</div>
                      <div className="font-medium text-gray-800">{exam.duration}分钟</div>
                      <div className="text-sm text-gray-500 mt-1">{exam.totalPoints}分</div>
                      <div className="text-sm text-gray-500 mt-1">
                        {exam.questions?.length || 0} 题
                      </div>
                    </div>
                  </div>
                  {lastAttempt && (
                    <div className="mt-4 pt-4 border-t text-sm text-gray-500">
                      上次答题: {new Date(lastAttempt.startedAt).toLocaleString('zh-CN')}
                      {lastAttempt.submittedAt && ` · 提交时间: ${new Date(lastAttempt.submittedAt).toLocaleString('zh-CN')}`}
                    </div>
                  )}
                </div>
              </Link>
            );
          })}
        </div>

        {exams.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📋</div>
            <p className="text-gray-500">暂无考试</p>
          </div>
        )}
      </main>
    </div>
  );
}
