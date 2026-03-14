'use client';

import { useEffect, useState } from 'react';
import { storage } from '@/lib/storage';
import { LiveRoom, Course, User } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';

export default function LivePage() {
  const [liveRooms, setLiveRooms] = useState<LiveRoom[]>([]);
  const [courses, setCourses] = useState<Record<string, Course>>({});
  const [teachers, setTeachers] = useState<Record<string, User>>({});
  const { user } = useAuth();

  useEffect(() => {
    async function load() {
      const [roomsData, coursesData, usersData] = await Promise.all([
        storage.getAll('liveRooms'),
        storage.getAll('courses'),
        storage.getAll('users'),
      ]);
      
      const rooms = roomsData as LiveRoom[];
      const coursesList = coursesData as Course[];
      const usersList = usersData as User[];
      
      setLiveRooms(rooms);
      setCourses(coursesList.reduce((acc, c) => ({ ...acc, [c.id]: c }), {}));
      setTeachers(usersList.reduce((acc, u) => ({ ...acc, [u.id]: u }), {}));
    }
    load();
  }, []);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'live':
        return <span className="px-2 py-1 bg-red-100 text-red-600 text-xs rounded-full">🔴 直播中</span>;
      case 'scheduled':
        return <span className="px-2 py-1 bg-yellow-100 text-yellow-600 text-xs rounded-full">⏰ 即将开始</span>;
      case 'ended':
        return <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">已结束</span>;
      default:
        return null;
    }
  };

  const formatTime = (timestamp?: number) => {
    if (!timestamp) return '';
    return new Date(timestamp).toLocaleString('zh-CN');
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
            <h1 className="text-2xl font-bold text-gray-800">直播课堂</h1>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {liveRooms.map(room => (
            <Link href={`/live/${room.id}`} key={room.id}>
              <div className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-lg transition cursor-pointer h-full">
                <div className={`h-40 flex items-center justify-center ${
                  room.status === 'live' ? 'bg-red-500' : 
                  room.status === 'scheduled' ? 'bg-yellow-500' : 'bg-gray-500'
                }`}>
                  <span className="text-6xl">🎥</span>
                </div>
                <div className="p-6">
                  <div className="flex items-center gap-2 mb-2">
                    {getStatusBadge(room.status)}
                  </div>
                  <h2 className="text-xl font-semibold mb-2 text-gray-800">{room.title}</h2>
                  <p className="text-gray-600 text-sm mb-4">
                    {courses[room.courseId]?.title || '未知课程'}
                  </p>
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span>👨‍🏫 {teachers[room.teacherId]?.name || '未知'}</span>
                    <span>👁️ {room.viewerCount} 人观看</span>
                  </div>
                  {room.scheduledAt && room.status === 'scheduled' && (
                    <div className="mt-4 pt-4 border-t text-sm text-gray-500">
                      预计开始: {formatTime(room.scheduledAt)}
                    </div>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>

        {liveRooms.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🎥</div>
            <p className="text-gray-500">暂无直播课程</p>
          </div>
        )}
      </main>
    </div>
  );
}
