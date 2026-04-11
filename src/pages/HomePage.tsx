import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePdfExtract } from '@/hooks/usePdfExtract';

function HomePage() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const navigate = useNavigate();
  const { state, extract } = usePdfExtract();

  const isLoading = state.status === 'uploading' || state.status === 'analyzing';
  const loadingLabel = state.status === 'analyzing'
    ? `AI 분석 중... (${state.current}/${state.total})`
    : '업로드 중...';

  useEffect(() => {
    if (state.status === 'done') {
      navigate('/solution');
    }
  }, [state.status, navigate]);

  const handleBrowseClick = () => {
    inputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.files?.[0] ?? null;
    setFile(next);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const next = e.dataTransfer.files?.[0] ?? null;
    setFile(next);
  }, []);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleUploadClick = () => {
    if (!file) return;
    extract(file);
  };

  return (
    <div className="flex min-h-screen w-full flex-col items-center bg-[#f0f2f5] px-6 py-10">
      <input
        ref={inputRef}
        type="file"
        accept=".ppt,.pptx,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation"
        className="hidden"
        onChange={handleFileChange}
      />

      <header className="mb-10 flex w-full max-w-[1057px] flex-col items-center text-center">
        <h1 className="font-['Pretendard',system-ui,sans-serif] text-[60px] font-bold leading-[71.6px] text-black">
          서비스 이름
        </h1>
        <p className="mt-3 font-['Pretendard',system-ui,sans-serif] text-[30px] font-normal leading-[35.8px] text-[#696969]">
          오래된 자료를 최신 자료로 변경해줍니다.
        </p>
      </header>

      <section
        className={`flex w-full max-w-[1057px] flex-col items-center rounded-[20px] border border-[#dddddd] bg-white px-8 py-14 shadow-sm transition-colors ${
          isDragging ? 'border-[#4468ed] bg-[#f7f9ff]' : ''
        }`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        <div className="flex flex-col items-center gap-6">
          <div
            className="flex h-[84px] w-[84px] items-center justify-center text-[#4468ed]"
            aria-hidden
          >
            <svg
              width="84"
              height="84"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M7 18a4.5 4.5 0 0 1-1.95-8.55A5.5 5.5 0 0 1 17.5 9a4.5 4.5 0 0 1-1.35 8.5H7Z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <path
                d="M12 12v9m0 0-3-3m3 3 3-3"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <p className="max-w-[584px] text-center font-['Pretendard',system-ui,sans-serif] text-[30px] font-normal leading-[35.8px] text-black">
            파일을 선택하거나 여기로 끌어다 놓으세요
          </p>

          <button
            type="button"
            onClick={handleBrowseClick}
            className="h-11 min-w-[165px] rounded-[15px] border border-[#dddddd] bg-white px-6 font-['Pretendard',system-ui,sans-serif] text-[20px] font-normal leading-6 text-black transition hover:bg-gray-50"
          >
            브라우저 파일
          </button>
        </div>

        <p className="mt-10 text-center font-['Pretendard',system-ui,sans-serif] text-[20px] font-normal leading-6 text-[#696969]">
          200MB 미만의 ppt, pptx 파일 사용을 권장합니다.
        </p>

        {file && (
          <p className="mt-2 text-center text-sm text-[#4468ed]">선택됨: {file.name}</p>
        )}
      </section>

      <button
        type="button"
        onClick={handleUploadClick}
        disabled={isLoading || !file}
        className="mt-10 flex h-[96px] w-full max-w-[376px] items-center justify-center rounded-[15px] bg-[#4468ed] font-['Pretendard',system-ui,sans-serif] text-[35px] font-bold leading-[41.77px] text-white transition hover:bg-[#3a5ad4] active:bg-[#324fc0] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isLoading ? loadingLabel : '파일 업로드 하기'}
      </button>

      {state.status === 'analyzing' && (
        <div className="mt-6 w-full max-w-[376px]">
          <div className="mb-2 flex justify-between text-[16px] text-[#696969]">
            <span>AI 분석 중...</span>
            <span>{state.current}/{state.total} 청크</span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-[#e0e0e0]">
            <div
              className="h-full rounded-full bg-[#4468ed] transition-all duration-500"
              style={{ width: `${state.total > 0 ? (state.current / state.total) * 100 : 0}%` }}
            />
          </div>
        </div>
      )}

      {state.status === 'failed' && (
        <p className="mt-4 text-center text-[18px] text-red-500">{state.error}</p>
      )}
    </div>
  );
}

export default HomePage;
