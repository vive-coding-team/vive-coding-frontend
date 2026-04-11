export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api';

export const API_ENDPOINTS = {
  extraction: '/extraction',
  files: '/file',
  fileById: (id: number) => `/file/${id}`,
  posts: '/posts',
  postById: (id: number) => `/posts/${id}`,
  postImage: (id: number) => `/posts/${id}/image`,
} as const;
