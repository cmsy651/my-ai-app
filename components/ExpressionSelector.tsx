
import React, { useState } from 'react';
import type { Expression } from '../types';
import { AddIcon, TrashIcon } from './icons';

interface ExpressionSelectorProps {
  expressions: Expression[];
  setExpressions: React.Dispatch<React.SetStateAction<Expression[]>>;
  selectedExpressionIds: Set<string>;
  setSelectedExpressionIds: React.Dispatch<React.SetStateAction<Set<string>>>;
}

export const ExpressionSelector: React.FC<ExpressionSelectorProps> = ({
  expressions,
  setExpressions,
  selectedExpressionIds,
  setSelectedExpressionIds,
}) => {
  const [customExpression, setCustomExpression] = useState('');

  const handleToggleSelection = (id: string) => {
    const newSelection = new Set(selectedExpressionIds);
    if (newSelection.has(id)) {
      newSelection.delete(id);
    } else {
      newSelection.add(id);
    }
    setSelectedExpressionIds(newSelection);
  };

  const handleAddCustom = () => {
    const trimmedLabel = customExpression.trim();
    if (trimmedLabel && !expressions.some(e => e.label === trimmedLabel)) {
      const newExpression: Expression = {
        id: self.crypto.randomUUID(),
        label: trimmedLabel,
        isPreset: false,
      };
      setExpressions([...expressions, newExpression]);
      
      const newSelection = new Set(selectedExpressionIds);
      newSelection.add(newExpression.id);
      setSelectedExpressionIds(newSelection);

      setCustomExpression('');
    }
  };
  
  const handleKeyPress = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      handleAddCustom();
    }
  };

  const handleRemoveCustom = (idToRemove: string) => {
    setExpressions(expressions.filter(e => e.id !== idToRemove));
    const newSelection = new Set(selectedExpressionIds);
    newSelection.delete(idToRemove);
    setSelectedExpressionIds(newSelection);
  };

  return (
    <div className="space-y-4">
        <p className="text-sm text-gray-600">選擇預設表情或新增自訂描述：</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
            {expressions.map((expression) => (
                <div key={expression.id} className="relative">
                    <label
                        className={`flex items-center justify-center p-2 text-center text-sm font-medium rounded-md cursor-pointer transition-all duration-200 border-2 ${
                            selectedExpressionIds.has(expression.id)
                            ? 'bg-primary-600 text-white border-primary-600 ring-2 ring-primary-300'
                            : 'bg-gray-100 text-gray-700 border-gray-200 hover:border-primary-400 hover:bg-primary-50'
                        }`}
                    >
                        <input
                            type="checkbox"
                            checked={selectedExpressionIds.has(expression.id)}
                            onChange={() => handleToggleSelection(expression.id)}
                            className="sr-only"
                        />
                        {expression.label}
                    </label>
                    {!expression.isPreset && (
                        <button onClick={() => handleRemoveCustom(expression.id)} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-0.5 hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500">
                           <TrashIcon className="w-3 h-3"/>
                        </button>
                    )}
                </div>
            ))}
        </div>
        
        <div className="flex gap-2 pt-4 border-t">
            <input
                type="text"
                value={customExpression}
                onChange={(e) => setCustomExpression(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="新增自訂表情，例如：尷尬地笑"
                className="flex-grow w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
            <button
                onClick={handleAddCustom}
                disabled={!customExpression.trim()}
                className="flex-shrink-0 flex items-center gap-1 bg-gray-600 text-white font-semibold px-4 py-2 rounded-md hover:bg-gray-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
                <AddIcon />
                新增
            </button>
        </div>
    </div>
  );
};
