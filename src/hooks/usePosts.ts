import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { postService } from '@/services/postService';
import type { PostRequest } from '@/types/post';

const POSTS_KEY = ['posts'] as const;

export function usePosts() {
  return useQuery({
    queryKey: POSTS_KEY,
    queryFn: postService.getAll,
  });
}

export function useCreatePost() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: PostRequest) => postService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: POSTS_KEY });
    },
  });
}

export function useUploadImage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, image }: { id: number; image: File }) =>
      postService.uploadImage(id, image),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: POSTS_KEY });
    },
  });
}
