'use client';

import { useEffect, useState } from 'react';
import { storage } from '@/lib/storage';
import { Discussion, Course, User, Reply } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';

export default function DiscussionsPage() {
  const [discussions, setDiscussions] = useState<Discussion[]>([]);
  const [courses, setCourses] = useState<Record<string, Course>>({});
  const [users, setUsers] = useState<Record<string, User>>({});
  const [showCreate, setShowCreate] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [selectedCourse, setSelectedCourse] = useState('');
  const { user } = useAuth();

  useEffect(() => {
    async function load() {
      const [discussionsData, coursesData, usersData] = await Promise.all([
        storage.getAll('discussions'),
        storage.getAll('courses'),
        storage.getAll('users'),
      ]);
      
      const discussionsList = discussionsData as Discussion[];
      const coursesList = coursesData as Course[];
      const usersList = usersData as User[];
      
      setDiscussions(discussionsList);
      setCourses(coursesList.reduce((acc, c) => ({ ...acc, [c.id]: c }), {}));
      setUsers(usersList.reduce((acc, u) => ({ ...acc, [u.id]: u }), {}));
      
      if (coursesList.length > 0) {
        setSelectedCourse(coursesList[0].id);
      }
    }
    load();
  }, []);

  const handleCreate = async () => {
    if (!user || !newTitle.trim() || !newContent.trim() || !selectedCourse) return;

    const discussion: Discussion = {
      id: crypto.randomUUID(),
      courseId: selectedCourse,
      userId: user.id,
      title: newTitle,
      content: newContent,
      replies: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    await storage.put('discussions', discussion);
    setDiscussions(prev => [discussion, ...prev]);
    setShowCreate(false);
    setNewTitle('');
    setNewContent('');
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    
    if (diff < 60000) return '刚刚';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`;
    return date.toLocaleDateString('zh-CN');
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
            <h1 className="text-2xl font-bold text-gray-800">讨论区</h1>
          </div>
          {user && (
            <button
              onClick={() => setShowCreate(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              发布话题
            </button>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Create Modal */}
        {showCreate && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-6 w-full max-w-lg">
              <h2 className="text-xl font-semibold mb-4">发布新话题</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">选择课程</label>
                  <select
                    value={selectedCourse}
                    onChange={e => setSelectedCourse(e.target.value)}
                    className="w-full p-2 border rounded-lg"
                  >
                    {Object.values(courses).map(c => (
                      <option key={c.id} value={c.id}>{c.title}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">标题</label>
                  <input
                    type="text"
                    value={newTitle}
                    onChange={e => setNewTitle(e.target.value)}
                    placeholder="请输入话题标题"
                    className="w-full p-2 border rounded-lg"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">内容</label>
                  <textarea
                    value={newContent}
                    onChange={e => setNewContent(e.target.value)}
                    placeholder="请输入话题内容"
                    rows={4}
                    className="w-full p-2 border rounded-lg resize-none"
                  />
                </div>
              </div>
              
              <div className="flex justify-end gap-2 mt-6">
                <button
                  onClick={() => setShowCreate(false)}
                  className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                >
                  取消
                </button>
                <button
                  onClick={handleCreate}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  发布
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Discussion List */}
        <div className="space-y-4">
          {discussions.map(discussion => (
            <Link href={`/discussions/${discussion.id}`} key={discussion.id}>
              <div className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition cursor-pointer">
                <div className="flex items-start gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h2 className="text-lg font-semibold text-gray-800">{discussion.title}</h2>
                      <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                        {courses[discussion.courseId]?.title || '未知课程'}
                      </span>
                    </div>
                    <p className="text-gray-600 text-sm mb-3 line-clamp-2">{discussion.content}</p>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span>👤 {users[discussion.userId]?.name || '未知用户'}</span>
                      <span>•</span>
                      <span>{formatDate(discussion.createdAt)}</span>
                      <span>•</span>
                      <span>💬 {discussion.replies?.length || 0} 条回复</span>
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {discussions.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">💬</div>
            <p className="text-gray-500">暂无讨论话题</p>
          </div>
        )}
      </main>
    </div>
  );
}
