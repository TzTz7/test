'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { storage } from '@/lib/storage';
import { Homework, Course, HomeworkSubmission } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';

export default function HomeworkDetailPage() {
  const params = useParams();
  const homeworkId = params.id as string;
  const [homework, setHomework] = useState<Homework | null>(null);
  const [course, setCourse] = useState<Course | null>(null);
  const [submission, setSubmission] = useState<HomeworkSubmission | null>(null);
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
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
      
      const found = homeworkList.find(h => h.id === homeworkId);
      if (found) {
        setHomework(found);
        const courseData = coursesList.find(c => c.id === found.courseId);
        setCourse(courseData || null);
        
        // Check for existing submission
        if (user) {
          const userSubmission = submissionsList.find(
            s => s.homeworkId === homeworkId && s.studentId === user.id
          );
          setSubmission(userSubmission || null);
          if (userSubmission) {
            setContent(userSubmission.content);
          }
        }
      }
    }
    load();
  }, [homeworkId, user?.id]);

  const handleSubmit = async () => {
    if (!user || !content.trim() || isSubmitting) return;

    setIsSubmitting(true);

    const newSubmission: HomeworkSubmission = {
      id: submission?.id || crypto.randomUUID(),
      homeworkId,
      studentId: user.id,
      content,
      submittedAt: Date.now(),
    };

    await storage.put('homeworkSubmissions', newSubmission);
    setSubmission(newSubmission);
    setIsSubmitting(false);
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString('zh-CN');
  };

  const isOverdue = homework && Date.now() > homework.dueDate && !submission;

  if (!homework) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-500">加载中...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Link href="/homework" className="text-gray-600 hover:text-gray-800">
              ← 返回作业列表
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Homework Info */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">{homework.title}</h1>
          
          <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
            <span>课程: {course?.title}</span>
            <span>•</span>
            <span>满分: {homework.totalPoints}分</span>
            <span>•</span>
            <span className={isOverdue ? 'text-red-600' : ''}>
              截止: {formatDate(homework.dueDate)}
            </span>
          </div>
          
          <div className="prose max-w-none">
            <p className="text-gray-700">{homework.description}</p>
          </div>
        </div>

        {/* Submission */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            {submission ? '我的提交' : '提交作业'}
          </h2>

          {submission?.grade !== undefined && (
            <div className="mb-4 p-4 bg-green-50 rounded-lg">
              <div className="text-green-600 font-semibold">作业已批改</div>
              <div className="text-2xl font-bold text-green-700 mt-1">
                {submission.grade} / {homework.totalPoints}
              </div>
              {submission.feedback && (
                <p className="text-gray-600 mt-2">{submission.feedback}</p>
              )}
            </div>
          )}

          {submission?.submittedAt && submission.grade === undefined && (
            <div className="mb-4 p-4 bg-blue-50 rounded-lg">
              <div className="text-blue-600 font-semibold">等待批改</div>
              <p className="text-gray-500 text-sm mt-1">
                提交时间: {formatDate(submission.submittedAt)}
              </p>
            </div>
          )}

          {!submission && (
            <textarea
              value={content}
              onChange={e => setContent(e.target.value)}
              placeholder="请输入你的作业答案..."
              className="w-full h-64 p-4 border rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              disabled={isOverdue || !user}
            />
          )}

          {submission && (
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-gray-700 whitespace-pre-wrap">{content}</p>
            </div>
          )}

          {!submission && (
            <div className="mt-4 flex justify-end gap-4">
              {isOverdue ? (
                <div className="text-red-600 font-medium">已超过截止日期，无法提交</div>
              ) : !user ? (
                <div className="text-gray-500">请先登录后提交作业</div>
              ) : (
                <button
                  onClick={handleSubmit}
                  disabled={!content.trim() || isSubmitting}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition"
                >
                  {isSubmitting ? '提交中...' : '提交作业'}
                </button>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
