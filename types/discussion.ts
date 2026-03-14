export interface Discussion {
  id: string;
  courseId: string;
  userId: string;
  title: string;
  content: string;
  replies: Reply[];
  createdAt: number;
  updatedAt: number;
}

export interface Reply {
  id: string;
  discussionId: string;
  userId: string;
  content: string;
  createdAt: number;
}
