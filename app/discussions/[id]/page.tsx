'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { storage } from '@/lib/storage';
import { Discussion, User, Reply } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';

export default function DiscussionDetailPage() {
  const params = useParams();
  const discussionId = params.id as string;
  const [discussion, setDiscussion] = useState<Discussion | null>(null);
  const [users, setUsers] = useState<Record<string, User>>({});
  const [replies, setReplies] = useState<Reply[]>([]);
  const [newReply, setNewReply] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    async function load() {
      const [discussionsData, usersData, repliesData] = await Promise.all([
        storage.getAll('discussions'),
        storage.getAll('users'),
        storage.getAll('replies'),
      ]);
      
      const discussionsList = discussionsData as Discussion[];
      const usersList = usersData as User[];
      const repliesList = repliesData as Reply[];
      
      const found = discussionsList.find(d => d.id === discussionId);
      if (found) {
        setDiscussion(found);
        const discussionReplies = repliesList.filter(r => r.discussionId === discussionId);
        setReplies(discussionReplies);
      }
      setUsers(usersList.reduce((acc, u) => ({ ...acc, [u.id]: u }), {}));
    }
    load();
  }, [discussionId]);

  const handleReply = async () => {
    if (!user || !newReply.trim() || isSubmitting) return;

    setIsSubmitting(true);

    const reply: Reply = {
      id: crypto.randomUUID(),
      discussionId,
      userId: user.id,
      content: newReply,
      createdAt: Date.now(),
    };

    await storage.put('replies', reply);
    setReplies(prev => [...prev, reply]);
    setNewReply('');
    setIsSubmitting(false);
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString('zh-CN');
  };

  if (!discussion) {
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
        <div className="max-w-4xl mx-auto px-4 py-4">
          <Link href="/discussions" className="text-gray-600 hover:text-gray-800">
            ← 返回讨论区
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Main Post */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">{discussion.title}</h1>
          
          <div className="flex items-center gap-4 text-sm text-gray-500 mb-6">
            <span className="flex items-center gap-1">
              <span>👤</span>
              {users[discussion.userId]?.name || '未知用户'}
            </span>
            <span>•</span>
            <span>{formatDate(discussion.createdAt)}</span>
          </div>
          
          <div className="prose max-w-none">
            <p className="text-gray-700 leading-relaxed">{discussion.content}</p>
          </div>
        </div>

        {/* Replies */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            全部回复 ({replies.length})
          </h2>
          
          <div className="space-y-4">
            {replies.map(reply => (
              <div key={reply.id} className="bg-white rounded-xl shadow-sm p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-medium text-blue-600">
                    {users[reply.userId]?.name || '未知用户'}
                  </span>
                  <span className="text-sm text-gray-400">
                    {formatDate(reply.createdAt)}
                  </span>
                </div>
                <p className="text-gray-700">{reply.content}</p>
              </div>
            ))}
          </div>

          {replies.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              暂无回复，快来发表第一个回复吧！
            </div>
          )}
        </div>

        {/* Reply Form */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="font-semibold text-gray-800 mb-4">发表评论</h3>
          
          {user ? (
            <>
              <textarea
                value={newReply}
                onChange={e => setNewReply(e.target.value)}
                placeholder="请输入你的回复..."
                rows={4}
                className="w-full p-3 border rounded-lg resize-none focus:ring-2 focus:ring-blue-500 outline-none mb-4"
              />
              <div className="flex justify-end">
                <button
                  onClick={handleReply}
                  disabled={!newReply.trim() || isSubmitting}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition"
                >
                  {isSubmitting ? '提交中...' : '发表回复'}
                </button>
              </div>
            </>
          ) : (
            <div className="text-center text-gray-500 py-4">
              请先登录后发表回复
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
