'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { storage } from '@/lib/storage';
import { Exam, Question, ExamAttempt } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';

export default function ExamPage() {
  const params = useParams();
  const router = useRouter();
  const examId = params.id as string;
  const [exam, setExam] = useState<Exam | null>(null);
  const [attempt, setAttempt] = useState<ExamAttempt | null>(null);
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    async function load() {
      const [examsData, attemptsData] = await Promise.all([
        storage.getAll('exams'),
        storage.getAll('examAttempts'),
      ]);
      
      const examsList = examsData as Exam[];
      const attemptsList = attemptsData as ExamAttempt[];
      
      const found = examsList.find(e => e.id === examId);
      if (found) {
        setExam(found);
        
        // Check for existing attempt
        if (user) {
          const userAttempt = attemptsList.find(
            a => a.examId === examId && a.studentId === user.id
          );
          if (userAttempt) {
            setAttempt(userAttempt);
            setAnswers(userAttempt.answers || {});
            if (userAttempt.submittedAt) {
              setIsSubmitted(true);
            } else {
              // Resume countdown
              setTimeLeft(Math.max(0, found.duration * 60 - (Date.now() - userAttempt.startedAt) / 1000));
              setIsStarting(true);
            }
          }
        }
      }
    }
    load();
  }, [examId, user?.id]);

  // Timer
  useEffect(() => {
    if (!isStarting || isSubmitted || timeLeft <= 0) return;
    
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    
    return () => clearInterval(timer);
  }, [isStarting, isSubmitted]);

  const startExam = () => {
    if (!user || !exam) return;
    
    const newAttempt: ExamAttempt = {
      id: crypto.randomUUID(),
      examId,
      studentId: user.id,
      answers: {},
      startedAt: Date.now(),
    };
    
    storage.put('examAttempts', newAttempt);
    setAttempt(newAttempt);
    setTimeLeft(exam.duration * 60);
    setIsStarting(true);
  };

  const handleAnswer = (questionId: string, answer: string | string[]) => {
    setAnswers(prev => ({ ...prev, [questionId]: answer }));
  };

  const handleSubmit = useCallback(async () => {
    if (!user || !exam || !attempt) return;
    
    // Calculate score
    let score = 0;
    exam.questions.forEach(q => {
      const userAnswer = answers[q.id];
      if (q.type === 'single' && userAnswer === q.correctAnswer) {
        score += q.points;
      } else if (q.type === 'multiple' && Array.isArray(q.correctAnswer) && Array.isArray(userAnswer)) {
        const correct = q.correctAnswer.sort().join(',');
        const userAns = [...userAnswer].sort().join(',');
        if (correct === userAns) {
          score += q.points;
        }
      }
      // Essay questions need manual grading (0 points for now)
    });
    
    const updatedAttempt: ExamAttempt = {
      ...attempt,
      answers,
      score,
      submittedAt: Date.now(),
    };
    
    await storage.put('examAttempts', updatedAttempt);
    setIsSubmitted(true);
  }, [user, exam, attempt, answers]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!exam) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-500">加载中...</div>
      </div>
    );
  }

  // Show result
  if (isSubmitted && attempt?.score !== undefined) {
    const passScore = exam.totalPoints * 0.6;
    const isPassed = attempt.score >= passScore;
    
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white shadow-sm">
          <div className="max-w-4xl mx-auto px-4 py-4">
            <Link href="/exams" className="text-gray-600 hover:text-gray-800">
              ← 返回考试列表
            </Link>
          </div>
        </header>
        
        <main className="max-w-4xl mx-auto px-4 py-8">
          <div className="bg-white rounded-xl shadow-sm p-8 text-center">
            <div className="text-6xl mb-4">{isPassed ? '🎉' : '😢'}</div>
            <h1 className="text-2xl font-bold mb-2">
              {isPassed ? '考试通过！' : '考试未通过'}
            </h1>
            <div className="text-5xl font-bold text-blue-600 my-6">
              {attempt.score} <span className="text-xl text-gray-500">/ {exam.totalPoints}</span>
            </div>
            <p className="text-gray-500">
              考试时长: {Math.round((attempt.submittedAt! - attempt.startedAt) / 60000)} 分钟
            </p>
          </div>
        </main>
      </div>
    );
  }

  // Start exam page
  if (!isStarting) {
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white shadow-sm">
          <div className="max-w-4xl mx-auto px-4 py-4">
            <Link href="/exams" className="text-gray-600 hover:text-gray-800">
              ← 返回考试列表
            </Link>
          </div>
        </header>
        
        <main className="max-w-4xl mx-auto px-4 py-8">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h1 className="text-2xl font-bold text-gray-800 mb-4">{exam.title}</h1>
            <p className="text-gray-600 mb-6">{exam.description}</p>
            
            <div className="grid grid-cols-3 gap-4 text-sm mb-6">
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="text-gray-500">考试时长</div>
                <div className="text-xl font-semibold">{exam.duration}分钟</div>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="text-gray-500">总分</div>
                <div className="text-xl font-semibold">{exam.totalPoints}分</div>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="text-gray-500">题目数量</div>
                <div className="text-xl font-semibold">{exam.questions?.length || 0}题</div>
              </div>
            </div>
            
            {!user ? (
              <div className="text-center text-gray-500">请先登录后参加考试</div>
            ) : (
              <button
                onClick={startExam}
                className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
              >
                开始考试
              </button>
            )}
          </div>
        </main>
      </div>
    );
  }

  // Exam in progress
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-3 flex justify-between items-center">
          <div className="font-semibold text-gray-800">{exam.title}</div>
          <div className={`font-mono text-xl ${timeLeft < 300 ? 'text-red-600' : 'text-gray-800'}`}>
            ⏱️ {formatTime(timeLeft)}
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        {exam.questions?.map((q, idx) => (
          <div key={q.id} className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-start gap-2 mb-4">
              <span className="font-semibold text-gray-800">
                {idx + 1}. {q.content}
              </span>
              <span className="text-sm text-gray-500">({q.points}分)</span>
            </div>
            
            {q.type === 'single' && (
              <div className="space-y-2">
                {q.options?.map(opt => (
                  <label key={opt} className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 cursor-pointer">
                    <input
                      type="radio"
                      name={q.id}
                      value={opt}
                      checked={answers[q.id] === opt}
                      onChange={() => handleAnswer(q.id, opt)}
                      className="w-4 h-4 text-blue-600"
                    />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>
            )}
            
            {q.type === 'multiple' && (
              <div className="space-y-2">
                {q.options?.map(opt => (
                  <label key={opt} className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 cursor-pointer">
                    <input
                      type="checkbox"
                      value={opt}
                      checked={(answers[q.id] as string[])?.includes(opt) || false}
                      onChange={(e) => {
                        const current = (answers[q.id] as string[]) || [];
                        const newAnswers = e.target.checked
                          ? [...current, opt]
                          : current.filter(a => a !== opt);
                        handleAnswer(q.id, newAnswers);
                      }}
                      className="w-4 h-4 text-blue-600 rounded"
                    />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>
            )}
            
            {q.type === 'essay' && (
              <textarea
                value={(answers[q.id] as string) || ''}
                onChange={e => handleAnswer(q.id, e.target.value)}
                placeholder="请输入你的答案..."
                className="w-full h-32 p-3 border rounded-lg resize-none focus:ring-2 focus:ring-blue-500 outline-none"
              />
            )}
          </div>
        ))}
        
        <button
          onClick={handleSubmit}
          className="w-full py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium"
        >
          提交试卷
        </button>
      </main>
    </div>
  );
}
