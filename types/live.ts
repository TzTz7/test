export interface LiveRoom {
  id: string;
  title: string;
  courseId: string;
  teacherId: string;
  status: 'scheduled' | 'live' | 'ended';
  scheduledAt?: number;
  startedAt?: number;
  endedAt?: number;
  viewerCount: number;
}

export interface LiveMessage {
  id: string;
  roomId: string;
  userId: string;
  userName: string;
  content: string;
  timestamp: number;
}
