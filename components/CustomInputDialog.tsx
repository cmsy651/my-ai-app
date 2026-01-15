
import React, { useState, useEffect } from 'react';
import { XIcon } from './icons';

interface CustomInputDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (value: string) => void;
  title: string;
  placeholder: string;
  initialValue: string;
}

export const CustomInputDialog: React.FC<CustomInputDialogProps> = ({ 
  isOpen, 
  onClose, 
  onSubmit, 
  title, 
  placeholder, 
  initialValue 
}) => {
  const [value, setValue] = useState(initialValue);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    if (isOpen) {
        window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);


  if (!isOpen) return null;

  const handleSubmit = () => {
    onSubmit(value);
    onClose();
  };

  return (
    <div 
        className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50 transition-opacity" 
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
    >
      <div 
        className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md transform transition-all" 
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4">
            <h3 id="dialog-title" className="text-xl font-bold text-gray-800">{title}</h3>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                <XIcon className="w-6 h-6" />
            </button>
        </div>
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
          className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors ${
            value 
              ? 'bg-primary-600 text-white border-primary-700 placeholder-primary-200' 
              : 'bg-gray-50 border-gray-300 text-gray-800'
          }`}
          autoFocus
        />
        <div className="flex justify-end gap-3 mt-6">
          <button 
            onClick={onClose} 
            className="bg-gray-200 text-gray-800 font-semibold py-2 px-4 rounded-lg hover:bg-gray-300 transition-colors"
          >
            取消
          </button>
          <button 
            onClick={handleSubmit} 
            className="bg-primary-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-primary-700 transition-colors"
          >
            確定
          </button>
        </div>
      </div>
    </div>
  );
};
