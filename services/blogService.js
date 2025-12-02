import {
  collection,
  addDoc,
  getDocs,
  doc,
  getDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  where,
  Timestamp,
  runTransaction,
  increment,
} from 'firebase/firestore';
import { db } from '../config/firebase';

const BLOGS_COLLECTION = 'blogs';
const LIKES_COLLECTION = 'blogLikes';
const COMMENTS_COLLECTION = 'blogComments';

// Create a new blog post
export const createBlog = async (blogData) => {
  try {
    const docRef = await addDoc(collection(db, BLOGS_COLLECTION), {
      title: blogData.title,
      content: blogData.content,
      authorId: blogData.authorId,
      authorName: blogData.authorName,
      likeCount: 0,
      commentCount: 0,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });
    return { success: true, id: docRef.id };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Get all blog posts
export const getAllBlogs = async () => {
  try {
    const q = query(collection(db, BLOGS_COLLECTION), orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);
    const blogs = [];
    querySnapshot.forEach((snapshot) => {
      blogs.push({ id: snapshot.id, ...snapshot.data() });
    });
    return { success: true, blogs };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Get blogs by user ID
export const getBlogsByUser = async (userId) => {
  try {
    const q = query(
      collection(db, BLOGS_COLLECTION),
      where('authorId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    const querySnapshot = await getDocs(q);
    const blogs = [];
    querySnapshot.forEach((snapshot) => {
      blogs.push({ id: snapshot.id, ...snapshot.data() });
    });
    return { success: true, blogs };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Get a single blog post by ID
export const getBlogById = async (blogId) => {
  try {
    const docRef = doc(db, BLOGS_COLLECTION, blogId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      return { success: true, blog: { id: docSnap.id, ...docSnap.data() } };
    } else {
      return { success: false, error: 'Blog not found' };
    }
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Update a blog post
export const updateBlog = async (blogId, blogData) => {
  try {
    const docRef = doc(db, BLOGS_COLLECTION, blogId);
    await updateDoc(docRef, {
      ...blogData,
      updatedAt: Timestamp.now(),
    });
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Delete a blog post
export const deleteBlog = async (blogId) => {
  try {
    const docRef = doc(db, BLOGS_COLLECTION, blogId);
    await deleteDoc(docRef);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

const likeDocRef = (blogId, userId) => doc(db, LIKES_COLLECTION, `${blogId}_${userId}`);

export const getLikeStatus = async (blogId, userId) => {
  if (!userId) {
    return { success: true, liked: false };
  }
  try {
    const docSnap = await getDoc(likeDocRef(blogId, userId));
    return { success: true, liked: docSnap.exists() };
  } catch (error) {
    return { success: false, error: error.message, liked: false };
  }
};

export const likeBlog = async (blogId, userId) => {
  if (!userId) return { success: false, error: 'You must be logged in to like posts.' };

  try {
    await runTransaction(db, async (transaction) => {
      const likeRef = likeDocRef(blogId, userId);
      const likeSnap = await transaction.get(likeRef);
      if (likeSnap.exists()) {
        return;
      }

      transaction.set(likeRef, {
        blogId,
        userId,
        createdAt: Timestamp.now(),
      });

      const blogRef = doc(db, BLOGS_COLLECTION, blogId);
      transaction.update(blogRef, {
        likeCount: increment(1),
      });
    });

    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const unlikeBlog = async (blogId, userId) => {
  if (!userId) return { success: false, error: 'You must be logged in to unlike posts.' };

  try {
    await runTransaction(db, async (transaction) => {
      const likeRef = likeDocRef(blogId, userId);
      const likeSnap = await transaction.get(likeRef);
      if (!likeSnap.exists()) {
        return;
      }

      transaction.delete(likeRef);

      const blogRef = doc(db, BLOGS_COLLECTION, blogId);
      transaction.update(blogRef, {
        likeCount: increment(-1),
      });
    });

    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Comments
export const getComments = async (blogId) => {
  try {
    const q = query(
      collection(db, COMMENTS_COLLECTION),
      where('blogId', '==', blogId),
      orderBy('createdAt', 'desc')
    );
    const snapshot = await getDocs(q);
    const comments = snapshot.docs.map((docSnap) => ({
      id: docSnap.id,
      ...docSnap.data(),
    }));
    return { success: true, comments };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const addComment = async (blogId, commentData) => {
  try {
    const docRef = await addDoc(collection(db, COMMENTS_COLLECTION), {
      blogId,
      ...commentData,
      createdAt: Timestamp.now(),
    });
    await updateDoc(doc(db, BLOGS_COLLECTION, blogId), {
      commentCount: increment(1),
    });
    return { success: true, id: docRef.id };
  } catch (error) {
    return { success: false, error: error.message };
  }
};


