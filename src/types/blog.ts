export type BlogCategory =
  | 'Technology'
  | 'Artificial Intelligence'
  | 'Gaming'
  | 'Space & Science'
  | 'Programming'
  | 'AI & Robotics';

export type ProfessionStatus =
  | 'Student'
  | 'Engineer'
  | 'Researcher'
  | 'Creator'
  | 'Executive';

export interface UserAccount {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  role: 'user';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PublicProfile {
  uid: string;
  fullName: string;
  photoURL: string;
  age: number;
  educationalStream: string;
  professionStatus: ProfessionStatus;
  areaOfInterest: string;
  bio: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface FirestoreArticle {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  title: string;
  slug: string;
  description: string;
  contentHtml: string;
  coverImage: string;
  galleryImages: string[];
  category: BlogCategory;
  tags: string[];
  readingTimeMinutes: number;
  status: 'draft' | 'published';
  featured: boolean;
  likesCount: number;
  commentsCount: number;
  createdAt?: unknown;
  updatedAt?: unknown;
  // Optional metadata for curated flagship dispatches
  isCurated?: boolean;
  dateLabel?: string;
}

export interface ArticleComment {
  id: string;
  articleId: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  parentId: string;
  body: string;
  createdAt?: unknown;
}

export interface UserNotification {
  id: string;
  recipientId: string;
  actorId: string;
  actorName: string;
  type: 'comment' | 'follow' | 'like';
  articleId: string;
  articleTitle: string;
  read: boolean;
  createdAt?: unknown;
}

export interface ModerationReport {
  id: string;
  articleId: string;
  articleTitle: string;
  reporterId: string;
  reason: string;
  status: 'open' | 'resolved' | 'dismissed';
  createdAt?: unknown;
}

export interface PlatformCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  accent: 'primary' | 'secondary';
}

export const BRAND_INFO = {
  name: 'REXTECH.BLOGGING',
  ceo: 'MR. Rounak Karmakar',
  instagramId: '_____________rex__________',
  instagramUrl: 'https://instagram.com/_____________rex__________',
  email: 'dispatch@rextech.blog',
  adminEmail: 'rounakkarmakae@gmail.com',
};
