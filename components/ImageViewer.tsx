
import React, { useState, useEffect, useCallback } from 'react';
import type { GeneratedImage } from '../types';
import { ChevronLeftIcon, ChevronRightIcon, XIcon, DownloadIcon, UndoIcon, RedoIcon } from './icons';

interface ImageViewerProps {
  images: GeneratedImage[];
  currentIndex: number;
  onClose: () => void;
  onRegenerate: (imageId: string, modificationPrompt: string) => void;
  onRevert: (imageId: string) => void;
  onRedo: (imageId: string) => void;
}

const MODIFICATION_SUGGESTIONS = [
  '戴上太陽眼鏡',
  '換個髮型',
  '變成卡通風格',
  '黑白照片效果',
  '背景換成海灘',
  '加上「你好！」對話框',
  '看起來更年輕',
  '戴上耳機',
];

export const ImageViewer: React.FC<ImageViewerProps> = ({ images, currentIndex, onClose, onRegenerate, onRevert, onRedo }) => {
  const [internalIndex, setInternalIndex] = useState(currentIndex);
  const [modificationPrompt, setModificationPrompt] = useState('');

  const currentImage = images[internalIndex];

  const goToPrevious = useCallback(() => {
    setInternalIndex((prevIndex) => Math.max(0, prevIndex - 1));
  }, []);

  const goToNext = useCallback(() => {
    setInternalIndex((prevIndex) => Math.min(images.length - 1, prevIndex + 1));
  }, [images.length]);
  
  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = currentImage.src;
    link.download = currentImage.filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleRegenerateClick = () => {
    if (modificationPrompt.trim()) {
      onRegenerate(currentImage.id, modificationPrompt.trim());
      setModificationPrompt('');
    }
  };
  
  const handleRevertClick = () => {
    onRevert(currentImage.id);
  };
  
  const handleRedoClick = () => {
    onRedo(currentImage.id);
  };

  const handleSuggestionClick = (suggestion: string) => {
    setModificationPrompt(prev => prev ? `${prev}，${suggestion}` : suggestion);
  };
  
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;

      // When an input is focused, only handle 'Escape'. Let other keys function normally.
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
          if (e.key === 'Escape') {
              onClose();
          }
          return;
      }
      
      // Global keydowns for when not typing
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') goToPrevious();
      if (e.key === 'ArrowRight') goToNext();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose, goToPrevious, goToNext]);

  if (!currentImage) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-80 flex justify-center items-center z-50" onClick={onClose}>
      <div className="relative w-full h-full max-w-4xl max-h-[90vh] flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute -top-8 right-0 text-white hover:text-gray-300">
          <XIcon className="w-8 h-8" />
        </button>

        <div className="relative w-full flex-grow flex items-center justify-center min-h-0">
            <img src={currentImage.src} alt={currentImage.prompt} className="max-h-full max-w-full object-contain rounded-lg" />
        </div>

        {images.length > 1 && (
            <>
                <button 
                    onClick={goToPrevious} 
                    disabled={internalIndex === 0}
                    className="absolute left-0 top-1/2 -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-75 transform -translate-x-12 disabled:opacity-20 disabled:cursor-not-allowed">
                    <ChevronLeftIcon className="w-6 h-6" />
                </button>
                <button 
                    onClick={goToNext} 
                    disabled={internalIndex === images.length - 1}
                    className="absolute right-0 top-1/2 -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-75 transform translate-x-12 disabled:opacity-20 disabled:cursor-not-allowed">
                    <ChevronRightIcon className="w-6 h-6" />
                </button>
            </>
        )}
        
        <div className="bg-white rounded-lg p-4 mt-4 w-full max-w-2xl text-center space-y-3 shadow-xl flex-shrink-0">
           <p className="text-sm text-gray-600 truncate">{internalIndex + 1} / {images.length}: {currentImage.prompt}</p>
           <div className="flex gap-2 justify-center">
             <input
                type="text"
                value={modificationPrompt}
                onChange={(e) => setModificationPrompt(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleRegenerateClick()}
                placeholder="輸入修改指令，例如：加上一副眼鏡"
                className="flex-grow w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 bg-gray-50"
                autoFocus
            />
             <button onClick={handleRegenerateClick} disabled={!modificationPrompt.trim()} className="bg-primary-600 text-white font-semibold px-4 py-2 rounded-md hover:bg-primary-700 transition-colors disabled:bg-gray-300">修改</button>
             {currentImage.originalSrc && (
                <button 
                  onClick={handleRevertClick} 
                  className="flex items-center gap-2 bg-yellow-500 text-white font-semibold px-4 py-2 rounded-md hover:bg-yellow-600 transition-colors"
                  title="還原至上次未改圖時的狀態"
                >
                    <UndoIcon />
                    還原
                </button>
             )}
             {currentImage.revertedFromSrc && (
                <button
                  onClick={handleRedoClick}
                  className="flex items-center gap-2 bg-blue-500 text-white font-semibold px-4 py-2 rounded-md hover:bg-blue-600 transition-colors"
                  title="回復至修改後的狀態"
                >
                  <RedoIcon />
                  重做
                </button>
             )}
             <button onClick={handleDownload} className="flex items-center gap-2 bg-green-600 text-white font-semibold px-4 py-2 rounded-md hover:bg-green-700 transition-colors">
                <DownloadIcon />
                下載
             </button>
           </div>
           <div>
              <p className="text-xs text-gray-500 mb-2 text-left">試試這些修改建議：</p>
              <div className="flex flex-wrap gap-2 justify-start">
                  {MODIFICATION_SUGGESTIONS.map(suggestion => (
                      <button 
                          key={suggestion}
                          onClick={() => handleSuggestionClick(suggestion)}
                          className="bg-gray-100 text-gray-700 text-xs font-medium px-3 py-1 rounded-full hover:bg-primary-100 hover:text-primary-700 border border-gray-200 hover:border-primary-300 transition-colors"
                      >
                          {suggestion}
                      </button>
                  ))}
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};
