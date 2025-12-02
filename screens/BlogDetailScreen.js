import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import dayjs from 'dayjs';
import { Ionicons } from '@expo/vector-icons';
import {
  getBlogById,
  deleteBlog,
  likeBlog,
  unlikeBlog,
  getLikeStatus,
  getComments,
  addComment,
} from '../services/blogService';
import { getCurrentUser } from '../services/authService';

const BlogDetailScreen = ({ route, navigation }) => {
  const { blogId } = route.params;
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isLiked, setIsLiked] = useState(false);
  const [likeLoading, setLikeLoading] = useState(false);
  const [comments, setComments] = useState([]);
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [postingComment, setPostingComment] = useState(false);

  useEffect(() => {
    loadBlog();
  }, [blogId]);

  const loadBlog = async () => {
    const result = await getBlogById(blogId);
    if (result.success) {
      setBlog(result.blog);
      await loadReactions();
    } else {
      Alert.alert('Error', result.error);
      navigation.goBack();
    }
    setLoading(false);
  };

  const loadReactions = async () => {
    setCommentsLoading(true);
    if (currentUser) {
      const likeStatus = await getLikeStatus(blogId, currentUser.uid);
      if (likeStatus.success) {
        setIsLiked(likeStatus.liked);
      }
    } else {
      setIsLiked(false);
    }

    const commentResult = await getComments(blogId);
    if (commentResult.success) {
      setComments(commentResult.comments);
    } else {
      Alert.alert('Error', commentResult.error);
    }
    setCommentsLoading(false);
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Blog',
      'Are you sure you want to delete this blog?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const result = await deleteBlog(blogId);
            if (result.success) {
              navigation.goBack();
            } else {
              Alert.alert('Error', result.error);
            }
          },
        },
      ]
    );
  };

  const currentUser = getCurrentUser();
  const isAuthor = currentUser && blog && blog.authorId === currentUser.uid;

  const handleToggleLike = async () => {
    if (!currentUser) {
      Alert.alert('Login required', 'Please sign in to react to this blog.');
      return;
    }
    setLikeLoading(true);
    const result = isLiked
      ? await unlikeBlog(blogId, currentUser.uid)
      : await likeBlog(blogId, currentUser.uid);
    setLikeLoading(false);

    if (result.success) {
      setIsLiked(!isLiked);
      setBlog((prev) =>
        prev
          ? {
              ...prev,
              likeCount: Math.max(0, (prev.likeCount || 0) + (isLiked ? -1 : 1)),
            }
          : prev
      );
    } else if (result.error) {
      Alert.alert('Error', result.error);
    }
  };

  const handleAddComment = async () => {
    if (!currentUser) {
      Alert.alert('Login required', 'Please sign in to comment on this blog.');
      return;
    }
    if (!commentText.trim()) {
      Alert.alert('Error', 'Comment cannot be empty.');
      return;
    }
    setPostingComment(true);
    const result = await addComment(blogId, {
      text: commentText.trim(),
      authorId: currentUser.uid,
      authorName: currentUser.email?.split('@')[0] || 'Anonymous',
    });
    setPostingComment(false);

    if (result.success) {
      setCommentText('');
      await loadReactions();
      setBlog((prev) =>
        prev
          ? { ...prev, commentCount: (prev.commentCount || 0) + 1 }
          : prev
      );
    } else {
      Alert.alert('Error', result.error);
    }
  };

  const formatTimestamp = (timestamp) => {
    if (timestamp?.toDate) {
      return dayjs(timestamp.toDate()).format('MMM D, YYYY h:mm A');
    }
    return dayjs().format('MMM D, YYYY h:mm A');
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  if (!blog) {
    return null;
  }

  const createdAt = blog.createdAt?.toDate?.() || new Date();
  const updatedAt = blog.updatedAt?.toDate?.() || new Date();
  const dateStr = createdAt.toLocaleDateString();
  const timeStr = createdAt.toLocaleTimeString();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <View style={styles.contentContainer}>
        {isAuthor && (
          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.editButton}
              onPress={() => navigation.navigate('EditBlog', { blogId: blog.id })}
            >
              <Text style={styles.editButtonText}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.deleteButton}
              onPress={handleDelete}
            >
              <Text style={styles.deleteButtonText}>Delete</Text>
            </TouchableOpacity>
          </View>
        )}
        <Text style={styles.title}>{blog.title}</Text>
        <View style={styles.meta}>
          {blog.authorName && (
            <Text style={styles.author}>By {blog.authorName}</Text>
          )}
          <Text style={styles.date}>{dateStr} at {timeStr}</Text>
        </View>
        <Text style={styles.bodyText}>{blog.content}</Text>

        <View style={styles.reactionRow}>
          <TouchableOpacity
            style={styles.likeIconButton}
            onPress={handleToggleLike}
            disabled={likeLoading}
          >
            {likeLoading ? (
              <ActivityIndicator color="#ff4081" />
            ) : (
              <Ionicons
                name={isLiked ? 'heart' : 'heart-outline'}
                size={28}
                color={isLiked ? '#ff4081' : '#555'}
              />
            )}
            <Text style={styles.likeCountText}>{blog.likeCount || 0}</Text>
          </TouchableOpacity>
          <Text style={styles.commentCount}>{blog.commentCount || 0} comments</Text>
        </View>

        <View style={styles.commentsSection}>
          <Text style={styles.sectionTitle}>Comments</Text>
          <TextInput
            style={styles.commentInput}
            placeholder="Write a comment..."
            value={commentText}
            onChangeText={setCommentText}
            multiline
          />
          <TouchableOpacity
            style={[styles.postButton, postingComment && styles.buttonDisabled]}
            onPress={handleAddComment}
            disabled={postingComment}
          >
            {postingComment ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.postButtonText}>Post Comment</Text>
            )}
          </TouchableOpacity>

          {commentsLoading ? (
            <ActivityIndicator style={styles.commentsLoader} color="#007AFF" />
          ) : comments.length === 0 ? (
            <Text style={styles.emptyComments}>No comments yet. Be the first!</Text>
          ) : (
            comments.map((comment) => (
              <View key={comment.id} style={styles.commentCard}>
                <View style={styles.commentHeader}>
                  <Text style={styles.commentAuthor}>{comment.authorName || 'User'}</Text>
                  <Text style={styles.commentDate}>
                    {formatTimestamp(comment.createdAt)}
                  </Text>
                </View>
                <Text style={styles.commentText}>{comment.text}</Text>
              </View>
            ))
          )}
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 32,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  contentContainer: {
    flex: 1,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: 20,
    gap: 10,
  },
  editButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    backgroundColor: '#007AFF',
    borderRadius: 8,
  },
  editButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  deleteButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    backgroundColor: '#FF3B30',
    borderRadius: 8,
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  meta: {
    marginBottom: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  author: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
    marginBottom: 5,
  },
  date: {
    fontSize: 12,
    color: '#999',
  },
  bodyText: {
    fontSize: 16,
    color: '#333',
    lineHeight: 24,
  },
  reactionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 10,
  },
  likeIconButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  likeCountText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
  },
  commentCount: {
    color: '#555',
    fontWeight: '500',
  },
  commentsSection: {
    marginTop: 10,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 10,
    color: '#333',
  },
  commentInput: {
    backgroundColor: '#fff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    padding: 15,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  postButton: {
    backgroundColor: '#007AFF',
    borderRadius: 10,
    padding: 15,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 15,
  },
  postButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  commentsLoader: {
    marginVertical: 20,
  },
  emptyComments: {
    color: '#888',
    textAlign: 'center',
    marginVertical: 20,
  },
  commentCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  commentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  commentAuthor: {
    fontWeight: '700',
    color: '#333',
  },
  commentDate: {
    fontSize: 12,
    color: '#999',
  },
  commentText: {
    fontSize: 14,
    color: '#444',
    lineHeight: 20,
  },
});

export default BlogDetailScreen;

