import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor — attach access token
api.interceptors.request.use(config => {
  const token = localStorage.getItem('access_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response interceptor — auto-refresh on 401
api.interceptors.response.use(
  res => res,
  async err => {
    const original = err.config;
    if (err.response?.status === 401 && !original._retry) {
      original._retry = true;
      try {
        const refresh = localStorage.getItem('refresh_token');
        const { data } = await axios.post('/api/auth/token/refresh/', { refresh });
        localStorage.setItem('access_token', data.access);
        api.defaults.headers.common.Authorization = `Bearer ${data.access}`;
        return api(original);
      } catch {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  }
);

// ── Auth ──
export const authAPI = {
  register: data => api.post('/auth/register/', data),
  login:    data => api.post('/auth/login/', data),
  logout:   data => api.post('/auth/logout/', data),
  profile:  ()   => api.get('/auth/profile/'),
  updateProfile: data => api.patch('/auth/profile/', data),
  badges:   ()   => api.get('/auth/badges/'),
  leaderboard: (params) => api.get('/auth/leaderboard/', { params }),
};

// ── Tasks ──
export const tasksAPI = {
  list:       (params) => api.get('/tasks/', { params }),
  create:     data => api.post('/tasks/', data),
  update:     (id, data) => api.patch(`/tasks/${id}/`, data),
  delete:     id => api.delete(`/tasks/${id}/`),
  complete:   id => api.post(`/tasks/${id}/complete/`),
  stats:      ()   => api.get('/tasks/stats/'),
  categories: {
    list:   () => api.get('/tasks/categories/'),
    create: data => api.post('/tasks/categories/', data),
    delete: id => api.delete(`/tasks/categories/${id}/`),
  },
  subtasks: {
    create: (taskId, data) => api.post(`/tasks/${taskId}/subtasks/`, data),
    toggle: (taskId, subId) => api.patch(`/tasks/${taskId}/subtasks/${subId}/`),
  },
};

// ── Habits ──
export const habitsAPI = {
  list:     (params) => api.get('/habits/', { params }),
  create:   data => api.post('/habits/', data),
  update:   (id, data) => api.patch(`/habits/${id}/`, data),
  delete:   id => api.delete(`/habits/${id}/`),
  complete: id => api.post(`/habits/${id}/complete/`),
  unmark:   id => api.post(`/habits/${id}/unmark/`),
  logs:     (id, params) => api.get(`/habits/${id}/logs/`, { params }),
  stats:    ()  => api.get('/habits/stats/'),
};

// ── Performance ──
export const performanceAPI = {
  summary:  ()   => api.get('/performance/summary/'),
  sessions: {
    list:   (params) => api.get('/performance/sessions/', { params }),
    create: data => api.post('/performance/sessions/', data),
  },
  scores: {
    list:   () => api.get('/performance/scores/'),
    create: data => api.post('/performance/scores/', data),
  },
};

// ── Communities ──
export const communitiesAPI = {
  groups: {
    list:       (params) => api.get('/communities/groups/', { params }),
    create:     data => api.post('/communities/groups/', data),
    detail:     id => api.get(`/communities/groups/${id}/`),
    join:       id => api.post(`/communities/groups/${id}/join/`),
  },
  posts: {
    list:   (params) => api.get('/communities/posts/', { params }),
    create: data => api.post('/communities/posts/', data),
    like:   id => api.post(`/communities/posts/${id}/like/`),
    delete: id => api.delete(`/communities/posts/${id}/`),
  },
  comments: {
    list:   postId => api.get(`/communities/posts/${postId}/comments/`),
    create: (postId, data) => api.post(`/communities/posts/${postId}/comments/`, data),
  },
};

// ── Competitions ──
export const competitionsAPI = {
  challenges:   ()  => api.get('/competitions/challenges/'),
  join:         id  => api.post(`/competitions/challenges/${id}/join/`),
  myChallenges: ()  => api.get('/competitions/my-challenges/'),
};

// ── AI Coach ──
export const aiAPI = {
  ask:     data => api.post('/ai/ask/', data),
  history: ()   => api.get('/ai/history/'),
};

export default api;
