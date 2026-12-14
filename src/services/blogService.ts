import DOMPurify from 'dompurify';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { auth, db, storage } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreErrors';
import {
  ArticleComment,
  BlogCategory,
  FirestoreArticle,
  ModerationReport,
  PlatformCategory,
  PublicProfile,
  UserAccount,
  UserNotification,
} from '../types/blog';
import { ARTICLES, MASCOT_LOGO_URL } from '../data/articles';

export function sanitizeHtml(rawHtml: string): string {
  return DOMPurify.sanitize(rawHtml, {
    ALLOWED_TAGS: [
      'h1',
      'h2',
      'h3',
      'h4',
      'p',
      'br',
      'strong',
      'b',
      'em',
      'i',
      'u',
      'ul',
      'ol',
      'li',
      'blockquote',
      'pre',
      'code',
      'a',
      'img',
    ],
    ALLOWED_ATTR: ['href', 'target', 'rel', 'src', 'alt'],
    ALLOW_DATA_ATTR: false,
  });
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 140);
}

export function estimateReadingTime(html: string): number {
  const plain = html.replace(/<[^>]*>/g, ' ').trim();
  const words = plain ? plain.split(/\s+/).length : 0;
  return Math.max(1, Math.min(120, Math.ceil(words / 180)));
}

export function generateSafeId(prefix: string): string {
  const random = Math.random().toString(36).slice(2, 9);
  return `${prefix}_${Date.now()}_${random}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

const CATEGORY_MAP: Record<string, BlogCategory> = {
  'AI & Robotics': 'Artificial Intelligence',
  Technology: 'Technology',
  Space: 'Space & Science',
  Programming: 'Programming',
  Gaming: 'Gaming',
};

export const CURATED_STARTER_ARTICLES: FirestoreArticle[] = ARTICLES.map(
  (art, idx) => ({
    id: art.id,
    authorId: 'rextech_editorial_curated',
    authorName: art.author.name,
    authorAvatar: art.author.avatarUrl || MASCOT_LOGO_URL,
    title: art.title.replace(/\.$/, ''),
    slug: art.slug,
    description: art.subtitle,
    contentHtml: sanitizeHtml(`
      <h2>${art.leadSection.heading}</h2>
      ${art.leadSection.paragraphs.map((p) => `<p>${p}</p>`).join('')}
      <blockquote>${art.pullQuote.text}<br/><em>${art.pullQuote.cite}</em></blockquote>
      <h2>${art.middleSection.heading}</h2>
      ${art.middleSection.paragraphs.map((p) => `<p>${p}</p>`).join('')}
      <pre><code>// ${art.codeBlock.filename} [${art.codeBlock.tag}]\n${art.codeBlock.code}</code></pre>
      <h2>${art.closingSection.heading}</h2>
      ${art.closingSection.paragraphs.map((p) => `<p>${p}</p>`).join('')}
    `),
    coverImage: art.heroImage,
    galleryImages: [],
    category: CATEGORY_MAP[art.navCategory] ?? 'Technology',
    tags: [art.categoryLabel.toLowerCase(), 'rextech', '2027'],
    readingTimeMinutes: parseInt(art.readTime, 10) || 6,
    status: 'published',
    featured: idx === 0,
    likesCount: 42 - idx * 5,
    commentsCount: 0,
    isCurated: true,
    dateLabel: art.date,
  }),
);

export const DEFAULT_CATEGORIES: PlatformCategory[] = [
  {
    id: 'technology',
    name: 'Technology',
    slug: 'technology',
    description: 'Hardware silicon, photonics, quantum systems, and next-gen compute.',
    accent: 'primary',
  },
  {
    id: 'artificial-intelligence',
    name: 'Artificial Intelligence',
    slug: 'ai',
    description: 'Autonomous reasoning, embodied robotics, and physical world models.',
    accent: 'primary',
  },
  {
    id: 'gaming',
    name: 'Gaming',
    slug: 'gaming',
    description: 'Neural rendering, WebGPU engines, and interactive virtual worlds.',
    accent: 'secondary',
  },
  {
    id: 'space-science',
    name: 'Space & Science',
    slug: 'space',
    description: 'Orbital logistics, propulsion breakthroughs, and deep-space research.',
    accent: 'primary',
  },
  {
    id: 'programming',
    name: 'Programming',
    slug: 'programming',
    description: 'Systems languages, compilers, memory safety, and distributed tooling.',
    accent: 'secondary',
  },
];

export async function fetchPublishedArticles(maxCount = 50): Promise<FirestoreArticle[]> {
  try {
    const q = query(
      collection(db, 'articles'),
      where('status', '==', 'published'),
      orderBy('createdAt', 'desc'),
      limit(maxCount),
    );
    const snap = await getDocs(q);
    const dbArticles = snap.docs.map(
      (d) => ({ id: d.id, ...d.data() }) as FirestoreArticle,
    );
    const dbIds = new Set(dbArticles.map((a) => a.id));
    const merged = [
      ...dbArticles,
      ...CURATED_STARTER_ARTICLES.filter((c) => !dbIds.has(c.id)),
    ];
    return merged;
  } catch (error) {
    // Fallback to curated starter articles if index is still building or offline
    console.warn('Firestore articles query fallback:', error);
    return CURATED_STARTER_ARTICLES;
  }
}

export async function fetchArticleByIdOrSlug(
  idOrSlug: string,
): Promise<FirestoreArticle | null> {
  // Check Firestore by document ID first
  try {
    const directRef = doc(db, 'articles', idOrSlug);
    const directSnap = await getDoc(directRef);
    if (directSnap.exists()) {
      return { id: directSnap.id, ...directSnap.data() } as FirestoreArticle;
    }
  } catch {
    // Ignore and check slug or curated list
  }

  // Check Firestore by slug (published only so rules allow unauth read)
  try {
    const slugQuery = query(
      collection(db, 'articles'),
      where('status', '==', 'published'),
      where('slug', '==', idOrSlug),
      limit(1),
    );
    const slugSnap = await getDocs(slugQuery);
    if (!slugSnap.empty) {
      const d = slugSnap.docs[0];
      return { id: d.id, ...d.data() } as FirestoreArticle;
    }
  } catch {
    // Ignore
  }

  return (
    CURATED_STARTER_ARTICLES.find(
      (a) => a.id === idOrSlug || a.slug === idOrSlug,
    ) ?? null
  );
}

export async function fetchAuthorArticles(
  authorId: string,
  includeDrafts: boolean,
): Promise<FirestoreArticle[]> {
  const path = 'articles';
  try {
    const q = includeDrafts
      ? query(
          collection(db, path),
          where('authorId', '==', authorId),
          limit(50),
        )
      : query(
          collection(db, path),
          where('authorId', '==', authorId),
          where('status', '==', 'published'),
          limit(50),
        );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as FirestoreArticle);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export interface ArticleInputPayload {
  id?: string;
  title: string;
  description: string;
  contentHtml: string;
  coverImage: string;
  galleryImages: string[];
  category: BlogCategory;
  tags: string[];
  status: 'draft' | 'published';
  authorName: string;
  authorAvatar: string;
}

export async function saveArticle(input: ArticleInputPayload): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('You must sign in with Google to save articles.');

  const articleId = input.id || generateSafeId('art');
  const articleRef = doc(db, 'articles', articleId);
  const sanitizedHtml = sanitizeHtml(input.contentHtml).slice(0, 80000);
  const title = input.title.trim().slice(0, 160);
  const slugBase = slugify(title) || articleId;
  const slug = `${slugBase}-${articleId.slice(-5)}`.slice(0, 180);
  const cleanTags = input.tags
    .map((t) => t.trim().slice(0, 40))
    .filter(Boolean)
    .slice(0, 10);
  const cleanGallery = input.galleryImages
    .map((g) => g.trim().slice(0, 1200))
    .filter(Boolean)
    .slice(0, 8);

  const payload = {
    id: articleId,
    authorId: uid,
    authorName: (input.authorName || 'REXTECH Creator').trim().slice(0, 100),
    authorAvatar: (input.authorAvatar || MASCOT_LOGO_URL).trim().slice(0, 1000),
    title,
    slug,
    description: input.description.trim().slice(0, 500),
    contentHtml: sanitizedHtml.length >= 10 ? sanitizedHtml : `<p>${input.description.trim()}</p>`,
    coverImage: input.coverImage.trim().slice(0, 1200),
    galleryImages: cleanGallery,
    category: input.category,
    tags: cleanTags,
    readingTimeMinutes: estimateReadingTime(sanitizedHtml),
    status: input.status,
    updatedAt: serverTimestamp(),
  };

  try {
    const existingSnap = await getDoc(articleRef);
    if (existingSnap.exists()) {
      await updateDoc(articleRef, payload);
    } else {
      await setDoc(articleRef, {
        ...payload,
        featured: false,
        likesCount: 0,
        commentsCount: 0,
        createdAt: serverTimestamp(),
      });
    }
    return articleId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `articles/${articleId}`);
  }
}

export async function deleteArticleById(articleId: string): Promise<void> {
  const path = `articles/${articleId}`;
  try {
    await deleteDoc(doc(db, 'articles', articleId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function uploadMediaFile(
  file: File,
  folder: 'covers' | 'gallery' | 'avatars',
): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Sign in required to upload media.');
  const safeName = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '')}`;
  const storageRef = ref(storage, `rextech/${folder}/${uid}/${safeName}`);
  await uploadBytes(storageRef, file);
  return getDownloadURL(storageRef);
}

export async function toggleArticleLike(
  article: FirestoreArticle,
  currentlyLiked: boolean,
): Promise<boolean> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Sign in required to like articles.');
  if (article.isCurated) {
    // Check if article actually exists in Firestore
    const snap = await getDoc(doc(db, 'articles', article.id));
    if (!snap.exists()) {
      throw new Error(
        'This starter showcase is read-only until synced by an admin in the Admin Dashboard.',
      );
    }
  }

  const likeId = `${article.id}_${uid}`;
  const likeRef = doc(db, 'article_likes', likeId);
  const articleRef = doc(db, 'articles', article.id);
  const batch = writeBatch(db);

  try {
    if (currentlyLiked) {
      batch.delete(likeRef);
      batch.update(articleRef, {
        likesCount: increment(-1),
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(likeRef, {
        articleId: article.id,
        userId: uid,
        createdAt: serverTimestamp(),
      });
      batch.update(articleRef, {
        likesCount: increment(1),
        updatedAt: serverTimestamp(),
      });

      if (article.authorId !== uid) {
        const notifId = generateSafeId('notif');
        batch.set(doc(db, 'notifications', notifId), {
          recipientId: article.authorId,
          actorId: uid,
          actorName: (auth.currentUser?.displayName || 'A reader').slice(0, 100),
          type: 'like',
          articleId: article.id,
          articleTitle: article.title.slice(0, 160),
          read: false,
          createdAt: serverTimestamp(),
        });
      }
    }
    await batch.commit();
    return !currentlyLiked;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `article_likes/${likeId}`);
  }
}

export async function fetchUserLikesAndBookmarks(): Promise<{
  likedIds: string[];
  bookmarkedIds: string[];
}> {
  const uid = auth.currentUser?.uid;
  if (!uid) return { likedIds: [], bookmarkedIds: [] };

  try {
    const [likesSnap, bookmarksSnap] = await Promise.all([
      getDocs(
        query(collection(db, 'article_likes'), where('userId', '==', uid), limit(100)),
      ),
      getDocs(
        query(collection(db, 'bookmarks'), where('userId', '==', uid), limit(100)),
      ),
    ]);
    return {
      likedIds: likesSnap.docs.map((d) => d.data().articleId as string),
      bookmarkedIds: bookmarksSnap.docs.map((d) => d.data().articleId as string),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'bookmarks');
  }
}

export async function toggleBookmark(
  articleId: string,
  currentlyBookmarked: boolean,
): Promise<boolean> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Sign in required to bookmark articles.');

  const snap = await getDoc(doc(db, 'articles', articleId));
  if (!snap.exists()) {
    throw new Error(
      'This starter showcase is read-only until synced by an admin in the Admin Dashboard.',
    );
  }

  const bookmarkId = `${articleId}_${uid}`;
  const bookmarkRef = doc(db, 'bookmarks', bookmarkId);

  try {
    if (currentlyBookmarked) {
      await deleteDoc(bookmarkRef);
    } else {
      await setDoc(bookmarkRef, {
        articleId,
        userId: uid,
        createdAt: serverTimestamp(),
      });
    }
    return !currentlyBookmarked;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `bookmarks/${bookmarkId}`);
  }
}

export async function fetchCommentsForArticle(
  articleId: string,
): Promise<ArticleComment[]> {
  try {
    const q = query(
      collection(db, 'comments'),
      where('articleId', '==', articleId),
      orderBy('createdAt', 'asc'),
      limit(100),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as ArticleComment);
  } catch {
    return [];
  }
}

export async function postComment(
  article: FirestoreArticle,
  body: string,
  parentId = '',
  authorNameOverride?: string,
  authorAvatarOverride?: string,
): Promise<ArticleComment> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Sign in required to post comments.');

  const articleSnap = await getDoc(doc(db, 'articles', article.id));
  if (!articleSnap.exists()) {
    throw new Error(
      'Comments open once this starter article is synced to Firestore by an admin.',
    );
  }

  const commentId = generateSafeId('cmt');
  const commentPayload = {
    articleId: article.id,
    authorId: uid,
    authorName: (authorNameOverride || auth.currentUser?.displayName || 'Creator').slice(
      0,
      100,
    ),
    authorAvatar: (
      authorAvatarOverride ||
      auth.currentUser?.photoURL ||
      MASCOT_LOGO_URL
    ).slice(0, 1000),
    parentId: parentId.slice(0, 128),
    body: body.trim().slice(0, 2000),
    createdAt: serverTimestamp(),
  };

  const batch = writeBatch(db);
  batch.set(doc(db, 'comments', commentId), commentPayload);
  batch.update(doc(db, 'articles', article.id), {
    commentsCount: increment(1),
    updatedAt: serverTimestamp(),
  });

  if (article.authorId !== uid) {
    const notifId = generateSafeId('notif');
    batch.set(doc(db, 'notifications', notifId), {
      recipientId: article.authorId,
      actorId: uid,
      actorName: commentPayload.authorName,
      type: 'comment',
      articleId: article.id,
      articleTitle: article.title.slice(0, 160),
      read: false,
      createdAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
    return { id: commentId, ...commentPayload };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `comments/${commentId}`);
  }
}

export async function removeComment(
  commentId: string,
  articleId: string,
): Promise<void> {
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'comments', commentId));
    batch.update(doc(db, 'articles', articleId), {
      commentsCount: increment(-1),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `comments/${commentId}`);
  }
}

export async function fetchPublicProfiles(maxCount = 24): Promise<PublicProfile[]> {
  try {
    const q = query(collection(db, 'public_profiles'), limit(maxCount));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as PublicProfile);
  } catch {
    return [];
  }
}

export async function fetchPublicProfile(uid: string): Promise<PublicProfile | null> {
  try {
    const snap = await getDoc(doc(db, 'public_profiles', uid));
    return snap.exists() ? (snap.data() as PublicProfile) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `public_profiles/${uid}`);
  }
}

export async function checkIsFollowing(targetId: string): Promise<boolean> {
  const uid = auth.currentUser?.uid;
  if (!uid || uid === targetId) return false;
  try {
    const snap = await getDoc(doc(db, 'follows', `${uid}_${targetId}`));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function toggleFollowAuthor(
  targetId: string,
  currentlyFollowing: boolean,
  actorName: string,
): Promise<boolean> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Sign in required to follow authors.');
  if (uid === targetId) throw new Error('You cannot follow your own account.');

  const followId = `${uid}_${targetId}`;
  const followRef = doc(db, 'follows', followId);

  try {
    if (currentlyFollowing) {
      await deleteDoc(followRef);
    } else {
      const batch = writeBatch(db);
      batch.set(followRef, {
        followerId: uid,
        targetId,
        createdAt: serverTimestamp(),
      });
      const notifId = generateSafeId('notif');
      batch.set(doc(db, 'notifications', notifId), {
        recipientId: targetId,
        actorId: uid,
        actorName: actorName.slice(0, 100),
        type: 'follow',
        articleId: '',
        articleTitle: '',
        read: false,
        createdAt: serverTimestamp(),
      });
      await batch.commit();
    }
    return !currentlyFollowing;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `follows/${followId}`);
  }
}

export async function fetchUserNotifications(): Promise<UserNotification[]> {
  const uid = auth.currentUser?.uid;
  if (!uid) return [];
  try {
    const q = query(
      collection(db, 'notifications'),
      where('recipientId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(30),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as UserNotification);
  } catch {
    return [];
  }
}

export async function markNotificationRead(notificationId: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'notifications', notificationId), { read: true });
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.UPDATE,
      `notifications/${notificationId}`,
    );
  }
}

export async function reportArticle(
  articleId: string,
  articleTitle: string,
  reason: string,
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Sign in required to report content.');
  const reportId = generateSafeId('rep');
  try {
    await setDoc(doc(db, 'reports', reportId), {
      articleId,
      articleTitle: articleTitle.slice(0, 160),
      reporterId: uid,
      reason: reason.trim().slice(0, 500),
      status: 'open',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `reports/${reportId}`);
  }
}

// --- Admin Services ---
export async function fetchAllUsersAdmin(): Promise<UserAccount[]> {
  try {
    const snap = await getDocs(query(collection(db, 'users'), limit(100)));
    return snap.docs.map((d) => d.data() as UserAccount);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
  }
}

export async function fetchAllArticlesAdmin(): Promise<FirestoreArticle[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'articles'), orderBy('updatedAt', 'desc'), limit(100)),
    );
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as FirestoreArticle);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'articles');
  }
}

export async function setArticleFeaturedAdmin(
  articleId: string,
  featured: boolean,
): Promise<void> {
  try {
    await updateDoc(doc(db, 'articles', articleId), {
      featured,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `articles/${articleId}`);
  }
}

export async function fetchReportsAdmin(): Promise<ModerationReport[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'reports'), orderBy('createdAt', 'desc'), limit(50)),
    );
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as ModerationReport);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'reports');
  }
}

export async function updateReportStatusAdmin(
  reportId: string,
  status: 'resolved' | 'dismissed',
): Promise<void> {
  try {
    await updateDoc(doc(db, 'reports', reportId), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `reports/${reportId}`);
  }
}

export async function fetchCategories(): Promise<PlatformCategory[]> {
  try {
    const snap = await getDocs(query(collection(db, 'categories'), limit(30)));
    if (snap.empty) return DEFAULT_CATEGORIES;
    return snap.docs.map((d) => d.data() as PlatformCategory);
  } catch {
    return DEFAULT_CATEGORIES;
  }
}

export async function upsertCategoryAdmin(cat: PlatformCategory): Promise<void> {
  const cleanId = cat.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  try {
    await setDoc(doc(db, 'categories', cleanId), {
      id: cleanId,
      name: cat.name.trim().slice(0, 60),
      slug: cat.slug.trim().slice(0, 60),
      description: cat.description.trim().slice(0, 240),
      accent: cat.accent,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `categories/${cleanId}`);
  }
}

export async function deleteCategoryAdmin(categoryId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'categories', categoryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `categories/${categoryId}`);
  }
}

export async function seedStarterDispatchesAdmin(): Promise<number> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Admin sign-in required.');

  let created = 0;
  for (const starter of CURATED_STARTER_ARTICLES) {
    const refDoc = doc(db, 'articles', starter.id);
    const snap = await getDoc(refDoc);
    if (!snap.exists()) {
      await setDoc(refDoc, {
        id: starter.id,
        authorId: uid,
        authorName: starter.authorName,
        authorAvatar: starter.authorAvatar,
        title: starter.title,
        slug: starter.slug,
        description: starter.description,
        contentHtml: starter.contentHtml,
        coverImage: starter.coverImage,
        galleryImages: [],
        category: starter.category,
        tags: starter.tags,
        readingTimeMinutes: starter.readingTimeMinutes,
        status: 'published',
        featured: false,
        likesCount: 0,
        commentsCount: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      created += 1;
    }
  }
  return created;
}
