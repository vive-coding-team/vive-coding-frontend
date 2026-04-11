import { useState } from 'react';
import type { Post } from '@/types/post';
import { useUploadImage } from '@/hooks/usePosts';
import { Button } from '@/components/ui/Button';
import { API_BASE_URL } from '@/constants/api';

interface PostCardProps {
  post: Post;
}

export function PostCard({ post }: PostCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const uploadImage = useUploadImage();

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    uploadImage.mutate({ id: post.id, image: file });
    e.target.value = '';
  };

  const imageUrl = post.imageUrl
    ? post.imageUrl.startsWith('http')
      ? post.imageUrl
      : `${API_BASE_URL}${post.imageUrl}`
    : null;

  const isLong = post.text.length > 200;
  const displayText = isLong && !isExpanded ? post.text.slice(0, 200) + '...' : post.text;

  return (
    <article className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      {imageUrl && (
        <img
          src={imageUrl}
          alt="게시글 이미지"
          className="mb-3 h-48 w-full rounded-lg object-cover"
        />
      )}
      <p className="whitespace-pre-wrap text-sm text-gray-800">{displayText}</p>
      {isLong && (
        <button
          type="button"
          className="mt-1 text-xs text-blue-600 hover:underline"
          onClick={() => setIsExpanded((v) => !v)}
        >
          {isExpanded ? '접기' : '더 보기'}
        </button>
      )}
      <div className="mt-3 flex items-center justify-between">
        <time className="text-xs text-gray-400">
          {new Date(post.createdAt).toLocaleString('ko-KR')}
        </time>
        <label className="cursor-pointer">
          <span className="sr-only">이미지 업로드</span>
          <Button
            variant="secondary"
            isLoading={uploadImage.isPending}
            className="text-xs"
            onClick={() => document.getElementById(`img-input-${post.id}`)?.click()}
            type="button"
          >
            {post.imageUrl ? '이미지 변경' : '이미지 추가'}
          </Button>
          <input
            id={`img-input-${post.id}`}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleImageChange}
          />
        </label>
      </div>
      {uploadImage.isError && (
        <p className="mt-1 text-xs text-red-500">{uploadImage.error.message}</p>
      )}
    </article>
  );
}
