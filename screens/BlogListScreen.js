import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getAllBlogs, deleteBlog } from '../services/blogService';
import { getCurrentUser } from '../services/authService';

const BlogListScreen = ({ navigation }) => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadBlogs = async () => {
    const result = await getAllBlogs();
    if (result.success) {
      setBlogs(result.blogs);
    } else {
      Alert.alert('Error', result.error);
    }
    setLoading(false);
    setRefreshing(false);
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadBlogs();
    });
    loadBlogs();
    return unsubscribe;
  }, [navigation]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadBlogs();
  }, []);

  const handleDelete = (blogId) => {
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
              loadBlogs();
            } else {
              Alert.alert('Error', result.error);
            }
          },
        },
      ]
    );
  };

  const currentUser = getCurrentUser();

  const renderBlogItem = ({ item }) => {
    const isAuthor = currentUser && item.authorId === currentUser.uid;
    const createdAt = item.createdAt?.toDate?.() || new Date();
    const dateStr = createdAt.toLocaleDateString();

    return (
      <TouchableOpacity
        style={styles.blogItem}
        onPress={() => navigation.navigate('BlogDetail', { blogId: item.id })}
      >
        <View style={styles.blogHeader}>
          <Text style={styles.blogTitle}>{item.title}</Text>
          {isAuthor && (
            <View style={styles.actions}>
              <TouchableOpacity
                onPress={() => navigation.navigate('EditBlog', { blogId: item.id })}
                style={styles.editButton}
              >
                <Text style={styles.editButtonText}>Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleDelete(item.id)}
                style={styles.deleteButton}
              >
                <Text style={styles.deleteButtonText}>Delete</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
        <Text style={styles.blogContent} numberOfLines={3}>
          {item.content}
        </Text>
        <View style={styles.metaRow}>
          <View>
            <Text style={styles.blogDate}>{dateStr}</Text>
            {item.authorName && (
              <Text style={styles.blogAuthor}>By {item.authorName}</Text>
            )}
          </View>
          <View style={styles.countRow}>
            <View style={styles.likeRow}>
              <Text style={styles.countText}>{item.likeCount || 0}</Text>
              <Text style={styles.countText}> Like</Text>
              <Ionicons
                name={item.likeCount > 0 ? 'heart' : 'heart-outline'}
                size={16}
                color={item.likeCount > 0 ? '#ff4081' : '#555'}
                style={styles.likeIcon}
              />
            </View>
            <Text style={styles.countText}>{item.commentCount || 0} Comments</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={blogs}
        renderItem={renderBlogItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No blogs yet. Create your first blog!</Text>
          </View>
        }
      />
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('CreateBlog')}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: 15,
  },
  blogItem: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  blogHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  blogTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
    marginRight: 10,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  editButton: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: '#007AFF',
    borderRadius: 5,
  },
  editButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  deleteButton: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: '#FF3B30',
    borderRadius: 5,
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  blogContent: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
    lineHeight: 20,
  },
  blogDate: {
    fontSize: 12,
    color: '#999',
    marginBottom: 5,
  },
  blogAuthor: {
    fontSize: 12,
    color: '#007AFF',
    fontWeight: '500',
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 60,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  fabText: {
    color: '#fff',
    fontSize: 28,
    fontWeight: 'bold',
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  countRow: {
    alignItems: 'flex-end',
  },
  likeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  likeIcon: {
    marginLeft: 4,
  },
  countText: {
    fontSize: 12,
    color: '#555',
  },
});

export default BlogListScreen;

