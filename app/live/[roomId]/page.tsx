'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams } from 'next/navigation';
import { storage } from '@/lib/storage';
import { LiveRoom, LiveMessage, User } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';

export default function LiveRoomPage() {
  const params = useParams();
  const roomId = params.roomId as string;
  const [room, setRoom] = useState<LiveRoom | null>(null);
  const [messages, setMessages] = useState<LiveMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [viewerCount, setViewerCount] = useState(0);
  const { user } = useAuth();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function loadRoom() {
      const roomsData = await storage.getAll('liveRooms');
      const rooms = roomsData as LiveRoom[];
      const found = rooms.find(r => r.id === roomId);
      if (found) {
        setRoom(found);
        setViewerCount(found.viewerCount);
      }
    }
    loadRoom();

    // Load messages
    const loadMessages = async () => {
      const msgs = await storage.query('liveMessages', 'by-room', roomId);
      setMessages(msgs as LiveMessage[]);
    };
    loadMessages();

    // Poll for new messages
    const interval = setInterval(loadMessages, 2000);
    return () => clearInterval(interval);
  }, [roomId]);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    if (!newMessage.trim() || !user) return;

    const message: LiveMessage = {
      id: crypto.randomUUID(),
      roomId,
      userId: user.id,
      userName: user.name,
      content: newMessage,
      timestamp: Date.now(),
    };

    await storage.put('liveMessages', message);
    setMessages(prev => [...prev, message]);
    setNewMessage('');
  };

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
  };

  if (!room) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-500">加载中...</div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-gray-900">
      {/* Header */}
      <header className="bg-gray-800 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/live" className="text-gray-400 hover:text-white">
            ← 返回
          </Link>
          <h1 className="text-white font-semibold">{room.title}</h1>
          {room.status === 'live' && (
            <span className="px-2 py-1 bg-red-600 text-white text-xs rounded-full animate-pulse">
              🔴 直播中
            </span>
          )}
        </div>
        <div className="flex items-center gap-4">
          <span className="text-gray-400">👁️ {viewerCount} 人观看</span>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex">
        {/* Video Area */}
        <div className="flex-1 flex items-center justify-center bg-black">
          {room.status === 'live' ? (
            <div className="text-center">
              <div className="text-8xl mb-4">🎥</div>
              <h2 className="text-2xl text-white mb-2">{room.title}</h2>
              <p className="text-gray-400">正在直播</p>
            </div>
          ) : room.status === 'scheduled' ? (
            <div className="text-center">
              <div className="text-8xl mb-4">⏰</div>
              <h2 className="text-2xl text-white mb-2">直播即将开始</h2>
              <p className="text-gray-400">请耐心等待...</p>
            </div>
          ) : (
            <div className="text-center">
              <div className="text-8xl mb-4">📺</div>
              <h2 className="text-2xl text-white mb-2">直播已结束</h2>
              <p className="text-gray-400">感谢您的观看</p>
            </div>
          )}
        </div>

        {/* Chat Area */}
        <div className="w-80 bg-white border-l flex flex-col">
          <div className="p-4 border-b font-semibold">聊天室</div>
          
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map(msg => (
              <div key={msg.id} className="text-sm">
                <div className="flex items-baseline gap-2">
                  <span className="font-medium text-blue-600">{msg.userName}</span>
                  <span className="text-xs text-gray-400">{formatTime(msg.timestamp)}</span>
                </div>
                <p className="text-gray-700 mt-1">{msg.content}</p>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-4 border-t">
            <div className="flex gap-2">
              <input
                type="text"
                value={newMessage}
                onChange={e => setNewMessage(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && sendMessage()}
                placeholder="发送消息..."
                className="flex-1 border rounded px-3 py-2 text-sm"
                disabled={!user}
              />
              <button
                onClick={sendMessage}
                disabled={!user || !newMessage.trim()}
                className="px-4 py-2 bg-blue-600 text-white rounded text-sm disabled:bg-gray-300"
              >
                发送
              </button>
            </div>
            {!user && (
              <p className="text-xs text-gray-500 mt-2">请先登录后发送消息</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
