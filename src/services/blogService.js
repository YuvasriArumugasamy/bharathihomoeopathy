import { initialAdminBlogs } from '../data/adminBlogData';
import { api } from '../utils/api';

const BLOGS_STORAGE_KEY = 'admin_blogs_store';

const normalizeBlog = (blog) => ({
  ...blog,
  id: blog?.id || blog?._id,
  shortDescription: blog?.shortDescription ?? blog?.excerpt ?? '',
  featuredImage: blog?.featuredImage ?? blog?.coverImage ?? '',
  author: typeof blog?.author === 'string' ? blog.author : blog?.author?.name || ''
});

const toApiBlog = (blog) => {
  const payload = {
    ...blog,
    excerpt: blog.shortDescription ?? blog.excerpt ?? '',
    coverImage: blog.featuredImage ?? blog.coverImage ?? '',
    author: typeof blog.author === 'string'
      ? { name: blog.author, role: 'Clinic Editorial Team' }
      : blog.author
  };
  delete payload.id;
  delete payload._id;
  delete payload.shortDescription;
  delete payload.featuredImage;
  return payload;
};

export const getStoredBlogs = () => {
  try {
    const raw = localStorage.getItem(BLOGS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (err) {
    console.warn("Could not read blogs from storage:", err.message);
  }
  try {
    localStorage.setItem(BLOGS_STORAGE_KEY, JSON.stringify(initialAdminBlogs));
  } catch {
    // Ignore quota error
  }
  return initialAdminBlogs;
};

export const saveStoredBlogs = (blogs) => {
  try {
    localStorage.setItem(BLOGS_STORAGE_KEY, JSON.stringify(blogs));
  } catch (err) {
    console.warn("Could not save blogs to storage:", err.message);
  }
};

export const blogService = {
  getAdminBlogs: async () => {
    try {
      const res = await api.get('/blogs');
      if (res && Array.isArray(res.data)) {
        const blogs = res.data.map(normalizeBlog);
        saveStoredBlogs(blogs);
        return blogs;
      }
    } catch {
      // Fallback to local storage
    }
    return getStoredBlogs();
  },

  getPublishedBlogs: async () => {
    const all = await blogService.getAdminBlogs();
    return all.filter(b => b.status === 'Published');
  },

  createBlog: async (blogData) => {
    const newBlog = {
      ...blogData,
      id: blogData.id || 'blog-' + Date.now(),
      views: blogData.views || 0,
      status: blogData.status || 'Published',
      publishDate: blogData.publishDate || new Date().toISOString().slice(0, 10),
      createdAt: new Date().toISOString()
    };
    const res = await api.post('/blogs', toApiBlog(newBlog));
    if (!res?.data?._id) throw new Error(res?.message || 'Article could not be saved. Please try again.');
    const savedBlog = normalizeBlog(res.data);
    saveStoredBlogs([savedBlog, ...getStoredBlogs()]);
    return savedBlog;
  },

  updateBlog: async (id, updatedData) => {
    const res = await api.put(`/blogs/${id}`, toApiBlog(updatedData));
    if (!res?.data) throw new Error(res?.message || 'Article could not be updated. Please try again.');
    const savedBlog = normalizeBlog(res.data);
    saveStoredBlogs(getStoredBlogs().map(blog => blog.id === id ? savedBlog : blog));
    return savedBlog;
  },

  deleteBlog: async (id) => {
    await api.delete(`/blogs/${id}`);
    saveStoredBlogs(getStoredBlogs().filter(blog => blog.id !== id));
    return { success: true };
  }
};

export default blogService;
