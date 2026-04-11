import { useState } from 'react';
import { useCreatePost } from '@/hooks/usePosts';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Textarea';

export function PostForm() {
  const [text, setText] = useState('');
  const createPost = useCreatePost();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    createPost.mutate(
      { text: text.trim() },
      { onSuccess: () => setText('') },
    );
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <h2 className="mb-3 text-base font-semibold text-gray-900">새 게시글 작성</h2>
      <Textarea
        id="post-text"
        label="내용"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="내용을 입력하세요..."
        rows={4}
        required
        error={createPost.isError ? createPost.error.message : undefined}
      />
      <div className="mt-3 flex justify-end">
        <Button type="submit" isLoading={createPost.isPending} disabled={!text.trim()}>
          게시
        </Button>
      </div>
    </form>
  );
}
