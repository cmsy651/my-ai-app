
import React from 'react';
import type { GeneratedImage } from '../types';
import { CheckCircleIcon, EyeIcon } from './icons';

interface GeneratedImageGridProps {
  images: GeneratedImage[];
  selectedIds: Set<string>;
  setSelectedIds: React.Dispatch<React.SetStateAction<Set<string>>>;
  onImageClick: (index: number) => void;
}

export const GeneratedImageGrid: React.FC<GeneratedImageGridProps> = ({ images, selectedIds, setSelectedIds, onImageClick }) => {
  const handleToggleSelection = (id: string) => {
    const newSelection = new Set(selectedIds);
    if (newSelection.has(id)) {
      newSelection.delete(id);
    } else {
      newSelection.add(id);
    }
    setSelectedIds(newSelection);
  };
  
  const handleSelectAll = () => {
    if (selectedIds.size === images.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(images.map(img => img.id)));
    }
  };

  return (
    <div className="space-y-4">
       <div className="flex items-center">
            <button 
                onClick={handleSelectAll}
                className="bg-gray-200 text-gray-700 text-sm font-semibold px-4 py-2 rounded-md hover:bg-gray-300 transition-colors"
            >
                {selectedIds.size === images.length ? '取消全選' : '全部選取'}
            </button>
        </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {images.map((image, index) => {
          const isSelected = selectedIds.has(image.id);
          return (
            <div
              key={image.id}
              className="relative aspect-square group rounded-lg overflow-hidden shadow-md"
            >
              <img
                src={image.src}
                alt={image.prompt}
                onClick={() => onImageClick(index)}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110 cursor-pointer"
              />
              <div 
                onClick={() => onImageClick(index)}
                className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center p-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 cursor-pointer"
              >
                <EyeIcon className="w-10 h-10 text-white" />
              </div>

              <div 
                onClick={() => handleToggleSelection(image.id)}
                className={`absolute top-2 right-2 rounded-full p-1 cursor-pointer transition-all duration-200 ${isSelected ? 'bg-primary-600 text-white' : 'bg-white/70 text-gray-600'}`}
                title={isSelected ? '取消選擇' : '選擇此圖片'}
              >
                  <CheckCircleIcon className="w-6 h-6" />
              </div>
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-2">
                 <p className="text-white text-xs font-bold truncate">{image.prompt.split('。')[0].replace('將相中人的表情變成', '')}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};