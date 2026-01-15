
import React, { useState, useCallback, useRef, useEffect } from 'react';
import type { UploadedImage } from '../types';
import { UploadIcon, TrashIcon } from './icons';

interface ImageUploaderProps {
  onImageUpload: (image: UploadedImage) => void;
  title: string;
  prompt: string;
  onPromptChange: (value: string) => void;
  onRemove?: () => void;
  existingImage?: UploadedImage | null;
}

const fileToBase64 = (file: File): Promise<{ base64: string, mimeType: string }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.split(',')[1];
      const mimeType = result.split(',')[0].split(':')[1].split(';')[0];
      if (base64 && mimeType) {
        resolve({ base64, mimeType });
      } else {
        reject(new Error("Failed to parse file data."));
      }
    };
    reader.onerror = error => reject(error);
  });
};

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageUpload, title, prompt, onPromptChange, onRemove, existingImage }) => {
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  useEffect(() => {
    if (existingImage) {
        // If an existing image is passed, create a blob URL for preview.
        // This is less efficient than passing base64 directly, but simplifies state management.
        // A more optimized approach would be to use the base64 string directly for the src.
        const url = URL.createObjectURL(existingImage.file);
        setPreview(url);
        // Clean up the URL when the component unmounts or the image changes.
        return () => URL.revokeObjectURL(url);
    } else {
        setPreview(null);
    }
  }, [existingImage]);


  const processFile = useCallback(async (file: File | null | undefined) => {
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('請上載有效的圖片檔案（PNG, JPG, WEBP 等）。');
        setPreview(null);
      } else {
        setError(null);
        // The useEffect will handle setting the preview from the new file via parent state update
        try {
          const { base64, mimeType } = await fileToBase64(file);
          onImageUpload({ file, base64, mimeType });
        } catch (err) {
          setError("讀取圖片檔案失敗。");
          console.error(err);
        }
      }
    }
  }, [onImageUpload]);

  const handleFileChange = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    await processFile(file);
    
    // By clearing the value, we allow the onChange event to fire even if the same file is selected again.
    if (event.target) {
      event.target.value = '';
    }
  }, [processFile]);

  const handleAreaClick = () => {
    fileInputRef.current?.click();
  };

  const handleDragOver = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(async (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    await processFile(file);
  }, [processFile]);


  return (
    <div className="flex flex-col items-center relative">
      {onRemove && (
         <button 
           onClick={onRemove} 
           className="absolute -top-3 -right-3 z-10 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500"
           aria-label={`移除 ${title}`}
         >
           <TrashIcon className="w-4 h-4" />
         </button>
      )}
      <h3 className="text-lg font-semibold text-gray-800 mb-2">{title}</h3>
      <div 
        onClick={handleAreaClick}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`w-full h-64 border-2 border-dashed rounded-lg flex flex-col justify-center items-center text-center p-4 cursor-pointer transition-colors ${
          isDragging
            ? 'border-primary-500 bg-primary-50 border-solid'
            : 'border-gray-300 hover:border-primary-500 hover:bg-primary-50'
        }`}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="image/*"
          className="hidden"
        />
        {preview ? (
          <img src={preview} alt="上載預覽" className="max-h-full max-w-full object-contain rounded-md" />
        ) : (
          <div className="text-gray-500">
            <UploadIcon className="mx-auto h-12 w-12 text-gray-400" />
            <p className="mt-2 font-semibold">點擊此處上載圖片</p>
            <p className="text-sm">或將圖片拖放到這裡</p>
          </div>
        )}
      </div>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
       <button
          onClick={handleAreaClick}
          className="mt-4 w-full sm:w-auto bg-white text-primary-600 font-semibold py-2 px-6 border-2 border-primary-600 rounded-lg hover:bg-primary-50 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
        >
          {preview ? '更換圖片' : '選擇圖片'}
        </button>
        <div className="mt-4 w-full">
            <label htmlFor={`prompt-input-${title.replace(/\s/g, '-')}`} className="sr-only">提示詞</label>
            <input
                id={`prompt-input-${title.replace(/\s/g, '-')}`}
                type="text"
                value={prompt}
                onChange={(e) => onPromptChange(e.target.value)}
                placeholder="提示詞 (可選，用來描述人物特徵)"
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors ${prompt ? 'bg-primary-600 text-white border-primary-700 placeholder-primary-200' : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'}`}
            />
        </div>
    </div>
  );
};
