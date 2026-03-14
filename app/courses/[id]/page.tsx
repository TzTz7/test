'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { storage } from '@/lib/storage';
import { Course, User, Lesson } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';

export default function CourseDetailPage() {
  const params = useParams();
  const courseId = params.id as string;
  const [course, setCourse] = useState<Course | null>(null);
  const [teacher, setTeacher] = useState<User | null>(null);
  const [completedLessons, setCompletedLessons] = useState<string[]>([]);
  const [currentLesson, setCurrentLesson] = useState<Lesson | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    async function load() {
      const coursesData = await storage.getAll('courses');
      const usersData = await storage.getAll('users');
      
      const coursesList = coursesData as Course[];
      const usersList = usersData as User[];
      
      const foundCourse = coursesList.find(c => c.id === courseId);
      if (foundCourse) {
        setCourse(foundCourse);
        const teacherData = usersList.find(u => u.id === foundCourse.teacherId);
        setTeacher(teacherData || null);
        
        // Load progress
        const progressKey = `${user?.id}-${courseId}`;
        const progressData = await storage.get('progress', progressKey);
        const progress = progressData as { completedLessons?: string[] } | undefined;
        setCompletedLessons(progress?.completedLessons || []);
        
        // Set first lesson as current
        if (foundCourse.chapters?.length > 0 && foundCourse.chapters[0].lessons?.length > 0) {
          setCurrentLesson(foundCourse.chapters[0].lessons[0]);
        }
      }
    }
    load();
  }, [courseId, user?.id]);

  const markLessonComplete = async (lessonId: string) => {
    if (!user) return;
    
    const progressKey = `${user.id}-${courseId}`;
    const progressData = await storage.get('progress', progressKey);
    const progress = (progressData as { completedLessons?: string[]; totalTime?: number; lastAccessedAt?: number } | undefined) || {
      completedLessons: [],
      totalTime: 0,
      lastAccessedAt: Date.now()
    };
    
    if (!progress.completedLessons?.includes(lessonId)) {
      progress.completedLessons = [...(progress.completedLessons || []), lessonId];
      progress.lastAccessedAt = Date.now();
      await storage.put('progress', { ...progress, userId: user.id, courseId });
      setCompletedLessons(progress.completedLessons);
    }
  };

  const totalLessons = course?.chapters?.reduce((acc, ch) => acc + (ch.lessons?.length || 0), 0) || 0;
  const progressPercent = totalLessons > 0 ? Math.round((completedLessons.length / totalLessons) * 100) : 0;

  if (!course) {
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
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Link href="/courses" className="text-gray-600 hover:text-gray-800">
              ← 返回课程列表
            </Link>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-sm text-gray-500">
              学习进度: {progressPercent}%
            </div>
            <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-blue-600 transition-all"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8 flex gap-6">
        {/* Sidebar - Course Content */}
        <div className="w-80 flex-shrink-0">
          <div className="bg-white rounded-xl shadow-sm p-4">
            <h2 className="text-lg font-semibold mb-4">课程目录</h2>
            <div className="space-y-4">
              {course.chapters?.map((chapter, idx) => (
                <div key={chapter.id}>
                  <h3 className="font-medium text-gray-700 mb-2">
                    第{idx + 1}章 {chapter.title}
                  </h3>
                  <div className="space-y-1">
                    {chapter.lessons?.map(lesson => (
                      <button
                        key={lesson.id}
                        onClick={() => setCurrentLesson(lesson)}
                        className={`w-full text-left px-3 py-2 rounded-lg text-sm transition ${
                          currentLesson?.id === lesson.id
                            ? 'bg-blue-100 text-blue-700'
                            : 'hover:bg-gray-100'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span>{completedLessons.includes(lesson.id) ? '✅' : '⬜'}</span>
                          <span className="flex-1">{lesson.title}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1">
          <div className="bg-white rounded-xl shadow-sm p-6">
            {currentLesson ? (
              <>
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h1 className="text-2xl font-bold text-gray-800">{currentLesson.title}</h1>
                    <p className="text-gray-500 text-sm mt-1">
                      {currentLesson.type === 'video' ? '🎥 视频' : currentLesson.type === 'text' ? '📖 文字' : '❓ 测验'}
                      {currentLesson.duration && ` · ${currentLesson.duration}`}
                    </p>
                  </div>
                  {!completedLessons.includes(currentLesson.id) && (
                    <button
                      onClick={() => markLessonComplete(currentLesson.id)}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                    >
                      完成本课时
                    </button>
                  )}
                  {completedLessons.includes(currentLesson.id) && (
                    <span className="px-4 py-2 bg-green-100 text-green-700 rounded-lg">
                      ✅ 已完成
                    </span>
                  )}
                </div>
                
                {/* Lesson Content */}
                <div className="prose max-w-none">
                  {currentLesson.type === 'video' && (
                    <div className="bg-gray-100 rounded-lg h-64 flex items-center justify-center mb-4">
                      <div className="text-center">
                        <div className="text-6xl mb-2">🎥</div>
                        <p className="text-gray-500">视频播放区域</p>
                      </div>
                    </div>
                  )}
                  <p className="text-gray-700 leading-relaxed">{currentLesson.content}</p>
                </div>
              </>
            ) : (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">📚</div>
                <p className="text-gray-500">选择一个课时开始学习</p>
              </div>
            )}
          </div>

          {/* Course Info */}
          <div className="bg-white rounded-xl shadow-sm p-6 mt-6">
            <h2 className="text-xl font-semibold mb-4">课程信息</h2>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-500">课程名称：</span>
                <span className="text-gray-800">{course.title}</span>
              </div>
              <div>
                <span className="text-gray-500">授课教师：</span>
                <span className="text-gray-800">{teacher?.name || '未知'}</span>
              </div>
              <div>
                <span className="text-gray-500">课程分类：</span>
                <span className="text-gray-800">{course.category}</span>
              </div>
              <div>
                <span className="text-gray-500">课程时长：</span>
                <span className="text-gray-800">{course.duration}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
