
import React, { useState, useCallback } from 'react';
import type { GenerationOptions as GenerationOptionsType, DialogState } from '../types';
import { ToggleSwitch } from './ToggleSwitch';
import { AddIcon, TrashIcon } from './icons';
import { 
    PRESET_EXPRESSIONS, GREETINGS, ACTIVITIES, TIMES, WEATHERS, LOCATIONS, BG_COLORS, ANGLES, STYLES 
} from '../constants';

interface GenerationOptionsProps {
    options: GenerationOptionsType;
    setOptions: React.Dispatch<React.SetStateAction<GenerationOptionsType>>;
    setDialogState: React.Dispatch<React.SetStateAction<DialogState | null>>;
    peopleCount: number;
}

export const GenerationOptions: React.FC<GenerationOptionsProps> = ({ options, setOptions, setDialogState, peopleCount }) => {
    const [customExpression, setCustomExpression] = useState('');
    
    const handleSet = (key: keyof GenerationOptionsType, value: any) => {
        setOptions(prev => ({ ...prev, [key]: value }));
    };
    
    const handleSetToggle = (key: keyof GenerationOptionsType) => {
        setOptions(prev => ({ ...prev, [key]: !prev[key] }));
    };

    const handleSetUpdate = (update: Partial<GenerationOptionsType>) => {
        setOptions(prev => ({ ...prev, ...update }));
    };

    const handleMultiSelect = (key: 'expressions' | 'weathers' | 'angles', value: string) => {
        const newSet = new Set(options[key]);
        if (newSet.has(value)) {
            newSet.delete(value);
        } else {
            newSet.add(value);
        }
        handleSet(key, newSet);
    };

    const handleSingleSelect = (key: 'times', value: string) => {
        setOptions(prev => {
            const currentSet = prev[key];
            const newSet = new Set<string>();
            if (!currentSet.has(value)) {
                newSet.add(value);
            }
            return { ...prev, [key]: newSet };
        });
    };

    const handleAddCustomExpression = useCallback(() => {
        const trimmed = customExpression.trim();
        if (trimmed && ![...PRESET_EXPRESSIONS, ...options.expressions].includes(trimmed)) {
            const newSet = new Set(options.expressions);
            newSet.add(trimmed);
            setOptions(prev => ({ ...prev, expressions: newSet }));
            setCustomExpression('');
        }
    }, [customExpression, options.expressions, setOptions]);

    const handleRemoveCustomExpression = useCallback((expToRemove: string) => {
        setOptions(prev => {
            const newSet = new Set(prev.expressions);
            newSet.delete(expToRemove);
            return { ...prev, expressions: newSet };
        });
    }, [setOptions]);
    
    const handleOpenDialog = useCallback((
      dialogType: 'greeting' | 'activity' | 'location' | 'personExpression',
      config: { 
        customKey: 'customGreeting' | 'customActivity' | 'customLocation' | 'customStyle', 
        selectKey: 'greeting' | 'activity' | 'location' | 'style',
        personIndex?: number 
      }
    ) => {
        if (dialogType === 'location') {
            setOptions(prev => ({ ...prev, useRandomLocation: false, backgroundColor: '' }));
        }

        const titles = {
            greeting: '自訂問候語',
            activity: '自訂日常行為',
            location: '自訂日常場所',
            personExpression: `自訂人物 ${config.personIndex! + 2} 表情`
        };
        const placeholders = {
            greeting: '輸入自訂問候語，例如：你好嗎？',
            activity: '輸入自訂行為，例如：正在畫畫',
            location: '輸入自訂場所，例如：在海灘上',
            personExpression: `輸入人物 ${config.personIndex! + 2} 的自訂表情`
        };

        setDialogState({
            open: dialogType,
            title: titles[dialogType],
            placeholder: placeholders[dialogType],
            key: config.customKey,
            selectKey: config.selectKey,
            personIndex: config.personIndex,
        });
    }, [setDialogState, setOptions]);

    const handleSelectChange = useCallback((
      e: React.ChangeEvent<HTMLSelectElement>,
      config: {
        selectKey: 'greeting' | 'activity' | 'location' | 'style', 
        customKey: 'customGreeting' | 'customActivity' | 'customLocation' | 'customStyle',
      }
    ) => {
        const val = e.target.value;
        const updates: Partial<GenerationOptionsType> = { [config.selectKey]: val, [config.customKey]: '' };
        if (config.selectKey === 'location') {
            updates.backgroundColor = '';
            updates.useRandomLocation = !val;
        }
        setOptions(prev => ({ ...prev, ...updates }));
    }, [setOptions]);

    const handlePersonExpressionChange = (e: React.ChangeEvent<HTMLSelectElement>, personIndex: number) => {
      const value = e.target.value;
      setOptions(prev => {
        const newPeopleOptions = [...prev.peopleOptions];
        newPeopleOptions[personIndex] = {
          ...newPeopleOptions[personIndex],
          expression: value,
          customExpression: ''
        };
        return { ...prev, peopleOptions: newPeopleOptions };
      });
    };

    const handlePersonGestureChange = (personIndex: number) => {
        setOptions(prev => {
            const newPeopleOptions = [...prev.peopleOptions];
            newPeopleOptions[personIndex] = {
                ...newPeopleOptions[personIndex],
                useGesture: !newPeopleOptions[personIndex].useGesture
            };
            return { ...prev, peopleOptions: newPeopleOptions };
        });
    };

    const getSelectClasses = (isSelected: boolean) => 
        `block w-full pl-3 pr-10 py-2 sm:text-sm rounded-md border focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-primary-500 transition-colors ${
            isSelected ? 'bg-primary-600 text-white border-primary-700' : 'bg-white text-gray-900 border-gray-300'
        }`;

    const getCustomButtonClasses = (isCustom: boolean) =>
        `flex-shrink-0 font-semibold py-2 px-4 rounded-lg transition-colors ${
            isCustom ? 'bg-primary-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
        }`;


    const customExpressions = [...options.expressions].filter(exp => !PRESET_EXPRESSIONS.includes(exp));
    const allExpressionsToDisplay = [...PRESET_EXPRESSIONS, ...customExpressions];


    return (
        <div className="flex flex-col space-y-6">
            <details open key="style-section">
                <summary className="font-bold text-lg cursor-pointer">藝術風格</summary>
                <div className="mt-2">
                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={() => handleSetUpdate({ style: '原圖風格', customStyle: '' })}
                            className={`px-3 py-1.5 text-sm font-semibold rounded-lg cursor-pointer transition-all duration-200 ${
                                options.style === '原圖風格' 
                                    ? 'bg-primary-600 text-white ring-2 ring-offset-1 ring-primary-500' 
                                    : 'bg-gray-100 text-gray-700 hover:bg-primary-100 hover:text-primary-800'
                            }`}
                        >
                            原圖風格 (預設)
                        </button>
                        {STYLES.map(s => (
                            <button
                                key={s}
                                type="button"
                                onClick={() => handleSetUpdate({ style: s, customStyle: '' })}
                                className={`px-3 py-1.5 text-sm font-semibold rounded-lg cursor-pointer transition-all duration-200 ${
                                    options.style === s 
                                        ? 'bg-primary-600 text-white ring-2 ring-offset-1 ring-primary-500' 
                                        : 'bg-gray-100 text-gray-700 hover:bg-primary-100 hover:text-primary-800'
                                }`}
                            >
                                {s}
                            </button>
                        ))}
                    </div>
                    <div className="relative mt-3">
                        <input
                            type="text"
                            value={options.customStyle}
                            onChange={(e) => handleSetUpdate({ customStyle: e.target.value, style: 'custom' })}
                            placeholder="或輸入自訂風格，例如：普普藝術"
                            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 bg-white transition-all ${
                                options.style === 'custom' 
                                    ? 'border-primary-500 ring-primary-300' 
                                    : 'border-gray-300 focus:ring-primary-500'
                            }`}
                        />
                         {options.style === 'custom' && options.customStyle && (
                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-primary-600 bg-primary-100 px-2 py-0.5 rounded-full">
                                自訂中
                            </span>
                         )}
                    </div>
                </div>
            </details>

            <details open key="expressions-section">
                <summary className="font-bold text-lg cursor-pointer">人物 1 表情</summary>
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2 mt-2">
                    {allExpressionsToDisplay.map(exp => {
                        const isCustom = !PRESET_EXPRESSIONS.includes(exp);
                        return (
                           <div key={exp} className="relative">
                               <label className={`flex items-center justify-center p-2 text-center text-sm font-medium rounded-md cursor-pointer transition-all duration-200 border-2 h-full ${options.expressions.has(exp) ? 'bg-primary-600 text-white border-primary-600' : 'bg-gray-100 text-gray-700 border-gray-200 hover:border-primary-400'}`}>
                                   <input type="checkbox" checked={options.expressions.has(exp)} onChange={() => handleMultiSelect('expressions', exp)} className="sr-only" />
                                   {exp}
                               </label>
                               {isCustom && (
                                   <button 
                                     onClick={() => handleRemoveCustomExpression(exp)} 
                                     className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-0.5 hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500"
                                     aria-label={`移除自訂表情 ${exp}`}
                                   >
                                      <TrashIcon className="w-3 h-3"/>
                                   </button>
                               )}
                           </div>
                        )
                    })}
                </div>
                <div className="flex gap-2 pt-4 border-t mt-4">
                    <input
                        type="text"
                        value={customExpression}
                        onChange={(e) => setCustomExpression(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                e.preventDefault();
                                handleAddCustomExpression();
                            }
                        }}
                        placeholder="新增自訂表情，例如：尷尬地笑"
                        className="flex-grow w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
                    />
                    <button
                        onClick={handleAddCustomExpression}
                        disabled={!customExpression.trim()}
                        className="flex-shrink-0 flex items-center gap-1 bg-gray-600 text-white font-semibold px-4 py-2 rounded-md hover:bg-gray-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                    >
                        <AddIcon />
                        新增
                    </button>
                </div>
            </details>
            
            {peopleCount > 1 && (
              <details open key="people-section">
                  <summary className="font-bold text-lg cursor-pointer">多人設定</summary>
                  <div className="space-y-4">
                    <div key="person1-gesture-option" className="flex items-center justify-between p-2 bg-gray-50 rounded-lg border">
                      <label className="text-sm font-medium text-gray-900">人物 1：隨機生成肢體動作</label>
                      <ToggleSwitch checked={options.useGesture} onChange={() => handleSetToggle('useGesture')}/>
                    </div>
                    {options.peopleOptions.map((personOpt, index) => {
                       const personNumber = index + 2;
                       return (
                           <div key={index} className="mt-2 p-3 bg-gray-50 rounded-md border space-y-4">
                              <h4 className="font-semibold text-md text-gray-800">人物 {personNumber} 設定</h4>
                              
                              <div>
                                  <label className="block text-sm font-medium text-gray-700">表情</label>
                                  <div className="flex items-center gap-2 mt-1">
                                      <select 
                                          value={personOpt.expression} 
                                          onChange={(e) => handlePersonExpressionChange(e, index)}
                                          className={getSelectClasses(!!personOpt.expression)}
                                      >
                                          <option value="" className="text-gray-900 bg-white">不選擇表情</option>
                                          {PRESET_EXPRESSIONS.map(o => <option key={o} value={o} className="text-gray-900 bg-white">{o}</option>)}
                                      </select>
                                      <button 
                                        type="button" 
                                        onClick={() => handleOpenDialog('personExpression', { customKey: 'customStyle', selectKey: 'style', personIndex: index })}
                                        className={getCustomButtonClasses(personOpt.expression === 'custom')}
                                      >
                                          自訂...
                                      </button>
                                  </div>
                                  {personOpt.expression === 'custom' && personOpt.customExpression && (
                                      <p className="mt-1 text-sm text-white bg-primary-600 p-2 rounded-md">目前設定：「{personOpt.customExpression}」</p>
                                  )}
                              </div>

                              <div className="flex items-center justify-between p-2 bg-white rounded-lg border">
                                <label className="text-sm font-medium text-gray-900">隨機生成肢體動作</label>
                                <ToggleSwitch checked={personOpt.useGesture} onChange={() => handlePersonGestureChange(index)}/>
                              </div>
                           </div>
                       )
                    })}
                  </div>
              </details>
            )}

            <details open key="context-section">
                <summary className="font-bold text-lg cursor-pointer">情境設定</summary>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                    <div key="greeting-option">
                        <label className="block text-sm font-medium text-gray-700">問候語</label>
                        <div className="flex items-center gap-2 mt-1">
                            <select 
                                value={options.greeting} 
                                onChange={(e) => handleSelectChange(e, { selectKey: 'greeting', customKey: 'customGreeting' })} 
                                className={getSelectClasses(!!options.greeting)}
                            >
                                <option value="" className="text-gray-900 bg-white">不選擇問候語</option>
                                {GREETINGS.map(o => <option key={o} value={o} className="text-gray-900 bg-white">{o}</option>)}
                            </select>
                            <button 
                                type="button" 
                                onClick={() => handleOpenDialog('greeting', { selectKey: 'greeting', customKey: 'customGreeting' })} 
                                className={getCustomButtonClasses(options.greeting === 'custom')}
                            >
                                自訂...
                            </button>
                        </div>
                        {options.greeting === 'custom' && options.customGreeting && (
                            <p className="mt-1 text-sm text-white bg-primary-600 p-2 rounded-md">目前設定：「{options.customGreeting}」</p>
                        )}
                    </div>
                    <div key="activity-option">
                        <label className="block text-sm font-medium text-gray-700">日常行為</label>
                         <div className="flex items-center gap-2 mt-1">
                            <select 
                                value={options.activity} 
                                onChange={(e) => handleSelectChange(e, { selectKey: 'activity', customKey: 'customActivity' })}
                                className={getSelectClasses(!!options.activity)}
                            >
                                <option value="" className="text-gray-900 bg-white">不選擇日常行為</option>
                                {ACTIVITIES.map(o => <option key={o} value={o} className="text-gray-900 bg-white">{o}</option>)}
                            </select>
                             <button 
                                type="button" 
                                onClick={() => handleOpenDialog('activity', { selectKey: 'activity', customKey: 'customActivity' })} 
                                className={getCustomButtonClasses(options.activity === 'custom')}
                            >
                                自訂...
                            </button>
                        </div>
                        {options.activity === 'custom' && options.customActivity && (
                            <p className="mt-1 text-sm text-white bg-primary-600 p-2 rounded-md">目前設定：「{options.customActivity}」</p>
                        )}
                    </div>
                    <div key="location-option">
                        <div className="flex justify-between items-center mb-1">
                            <label className="block text-sm font-medium text-gray-700">日常場所</label>
                            <div className="flex items-center gap-2">
                                <label className="text-sm font-medium text-gray-900">隨機生成</label>
                                <ToggleSwitch
                                    checked={options.useRandomLocation}
                                    onChange={(checked) => {
                                        if (checked) {
                                            handleSetUpdate({ useRandomLocation: true, location: '', customLocation: '', backgroundColor: '' });
                                        } else {
                                            handleSetUpdate({ useRandomLocation: false });
                                        }
                                    }}
                                />
                            </div>
                        </div>
                        <div className={`flex items-center gap-2 ${options.useRandomLocation ? 'opacity-50 pointer-events-none' : ''}`}>
                            <select 
                                value={options.location} 
                                onChange={(e) => handleSelectChange(e, { selectKey: 'location', customKey: 'customLocation' })}
                                className={getSelectClasses(!!options.location)}
                                disabled={options.useRandomLocation}
                            >
                                <option value="" className="text-gray-900 bg-white">不選擇日常場所</option>
                                {LOCATIONS.map(o => <option key={o} value={o} className="text-gray-900 bg-white">{o}</option>)}
                            </select>
                            <button 
                                type="button" 
                                onClick={() => handleOpenDialog('location', { selectKey: 'location', customKey: 'customLocation' })} 
                                className={getCustomButtonClasses(options.location === 'custom')}
                                disabled={options.useRandomLocation}
                            >
                                自訂...
                            </button>
                        </div>
                        {options.location === 'custom' && options.customLocation && !options.useRandomLocation && (
                            <p className="mt-1 text-sm text-white bg-primary-600 p-2 rounded-md">目前設定：「{options.customLocation}」</p>
                        )}
                    </div>
                    <div key="time-option">
                        <span id="time-label" className="block text-sm font-medium text-gray-700">時間</span>
                        <div className="flex flex-wrap gap-2 mt-1" role="radiogroup" aria-labelledby="time-label">
                            {TIMES.map(t => (
                                <button
                                    key={t}
                                    type="button"
                                    role="radio"
                                    aria-checked={options.times.has(t)}
                                    onClick={() => handleSingleSelect('times', t)}
                                    className={`px-3 py-1 text-sm rounded-full cursor-pointer transition-colors ${options.times.has(t) ? 'bg-primary-500 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
                                >
                                    {t}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div key="weather-option" className="md:col-span-2">
                        <span id="weather-label" className="block text-sm font-medium text-gray-700">氣候</span>
                        <div className="flex flex-wrap gap-2 mt-1" role="group" aria-labelledby="weather-label">
                            {WEATHERS.map(w => (
                                <button
                                    key={w}
                                    type="button"
                                    role="checkbox"
                                    aria-checked={options.weathers.has(w)}
                                    onClick={() => handleMultiSelect('weathers', w)}
                                    className={`px-3 py-1 text-sm rounded-full cursor-pointer transition-colors ${options.weathers.has(w) ? 'bg-primary-500 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
                                >
                                    {w}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </details>

            <details open key="visuals-section">
                <summary className="font-bold text-lg cursor-pointer">視覺設定</summary>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                    <div key="bg-color-option">
                        <label className="block text-sm font-medium text-gray-700">背景顏色 (與場所互斥)</label>
                         <div className={`mt-2 flex flex-wrap items-center gap-3 ${!!options.location || options.useRandomLocation ? 'opacity-50' : ''}`} role="radiogroup">
                            {BG_COLORS.map(color => (
                                <button
                                    key={color.value}
                                    type="button"
                                    title={color.name}
                                    onClick={() => handleSetUpdate({ backgroundColor: color.value, location: '', customLocation: '', useRandomLocation: false })}
                                    className={`w-8 h-8 rounded-full border-2 transition-all ${
                                        options.backgroundColor === color.value 
                                            ? 'ring-2 ring-offset-2 ring-primary-500 border-primary-600' 
                                            : 'border-gray-300 hover:border-primary-400'
                                    }`}
                                    style={{ backgroundColor: color.value }}
                                    aria-label={`選擇顏色 ${color.name}`}
                                    aria-pressed={options.backgroundColor === color.value}
                                    disabled={!!options.location || options.useRandomLocation}
                                />
                            ))}
                            <button
                                type="button"
                                onClick={() => handleSetUpdate({ backgroundColor: '' })}
                                className="text-sm text-gray-600 hover:text-primary-600 underline disabled:text-gray-400 disabled:no-underline"
                                disabled={!options.backgroundColor || !!options.location || options.useRandomLocation}
                            >
                                清除
                            </button>
                        </div>
                        {(!!options.location || options.useRandomLocation) && (
                          <p className="text-xs text-gray-500 mt-1">
                              {options.useRandomLocation ? '已選擇隨機場所' : '已選擇場所'}，無法使用背景顏色。
                          </p>
                        )}
                    </div>
                     <div key="angle-option">
                        <span id="angle-label" className="block text-sm font-medium text-gray-700">拍攝角度</span>
                        <div className="flex flex-wrap gap-2 mt-1" role="group" aria-labelledby="angle-label">
                            {ANGLES.map(a => (
                                <button
                                    key={a}
                                    type="button"
                                    role="checkbox"
                                    aria-checked={options.angles.has(a)}
                                    onClick={() => handleMultiSelect('angles', a)}
                                    className={`px-3 py-1 text-sm rounded-full cursor-pointer transition-colors ${options.angles.has(a) ? 'bg-primary-500 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
                                >
                                    {a}
                                </button>
                            ))}
                        </div>
                    </div>
                    {peopleCount === 1 &&
                      <div key="gesture-option" className="flex items-center justify-between p-2 bg-gray-50 rounded-lg"><label className="text-sm font-medium text-gray-900">隨機生成肢體動作</label><ToggleSwitch checked={options.useGesture} onChange={() => handleSetToggle('useGesture')}/></div>
                    }
                    <div key="sticker-option" className="flex items-center justify-between p-2 bg-gray-50 rounded-lg"><label className="text-sm font-medium text-gray-900">添加表情包圖案</label><ToggleSwitch checked={options.useSticker} onChange={() => handleSetToggle('useSticker')}/></div>
                    <div key="prop-option" className="flex items-center justify-between p-2 bg-gray-50 rounded-lg"><label className="text-sm font-medium text-gray-900">添加道具或配件</label><ToggleSwitch checked={options.useProp} onChange={() => handleSetToggle('useProp')}/></div>
                </div>
            </details>
        </div>
    );
};
