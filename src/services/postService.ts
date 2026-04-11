import { API_BASE_URL, API_ENDPOINTS } from '@/constants/api';
import type { Post, PostRequest } from '@/types/post';

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const message = await res.text().catch(() => res.statusText);
    throw new Error(message || `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export const postService = {
  getAll: (): Promise<Post[]> =>
    fetch(`${API_BASE_URL}${API_ENDPOINTS.posts}`).then(handleResponse<Post[]>),

  getById: (id: number): Promise<Post> =>
    fetch(`${API_BASE_URL}${API_ENDPOINTS.postById(id)}`).then(handleResponse<Post>),

  create: (data: PostRequest): Promise<Post> =>
    fetch(`${API_BASE_URL}${API_ENDPOINTS.posts}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then(handleResponse<Post>),

  uploadImage: (id: number, image: File): Promise<Post> => {
    const formData = new FormData();
    formData.append('image', image);
    return fetch(`${API_BASE_URL}${API_ENDPOINTS.postImage(id)}`, {
      method: 'POST',
      body: formData,
    }).then(handleResponse<Post>);
  },
};
