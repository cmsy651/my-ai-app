
import React, { useState, useCallback } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { GenerationOptions } from './components/GenerationOptions';
import { GeneratedImageGrid } from './components/GeneratedImageGrid';
import { ImageViewer } from './components/ImageViewer';
import { Spinner } from './components/Spinner';
import { CustomInputDialog } from './components/CustomInputDialog';
import { DownloadIcon, ImageIcon, WarningIcon, AddIcon } from './components/icons';
import { generateExpressionImages, generateSingleImage } from './services/geminiService';
import type { UploadedImage, GeneratedImage, GenerationOptions as GenerationOptionsType, DialogState, PersonOption } from './types';
import { INITIAL_GENERATION_OPTIONS, BG_COLORS } from './constants';

interface Person {
  image: UploadedImage | null;
  prompt: string;
}

const App: React.FC = () => {
  // Gracefully handle missing API key instead of crashing to a blank page.
  if (!process.env.API_KEY) {
    return (
      <div className="min-h-screen bg-red-50 flex justify-center items-center p-4">
        <div className="text-center bg-white p-8 rounded-lg shadow-lg border-2 border-red-300 max-w-lg">
          <WarningIcon className="w-20 h-20 text-red-500 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-red-700">設定錯誤</h1>
          <p className="mt-2 text-gray-600">
            應用程式缺少必要的 API 金鑰設定，無法正常啟動。
            <br />
            請確保環境變數 <code className="bg-red-100 text-red-800 font-mono p-1 rounded">API_KEY</code> 已被正確配置。
          </p>
        </div>
      </div>
    );
  }

  const [people, setPeople] = useState<Person[]>([{ image: null, prompt: '' }]);
  const [generationOptions, setGenerationOptions] = useState<GenerationOptionsType>(INITIAL_GENERATION_OPTIONS);
  const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);
  const [selectedDownloadIds, setSelectedDownloadIds] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [viewerState, setViewerState] = useState<{ isOpen: boolean; index: number }>({ isOpen: false, index: 0 });
  const [dialogState, setDialogState] = useState<DialogState | null>(null);

  const resetStateAfterUpload = () => {
    setGeneratedImages([]);
    setSelectedDownloadIds(new Set());
    setError(null);
  };

  const handleImageUpload = (image: UploadedImage, index: number) => {
    setPeople(prev => prev.map((p, i) => i === index ? { ...p, image } : p));
    resetStateAfterUpload();
  };

  const handlePromptChange = (prompt: string, index: number) => {
    setPeople(prev => prev.map((p, i) => i === index ? { ...p, prompt } : p));
  };
  
  const handleAddPerson = () => {
    setPeople(prev => [...prev, { image: null, prompt: '' }]);
    setGenerationOptions(prev => ({
        ...prev,
        peopleOptions: [...prev.peopleOptions, { expression: '', customExpression: '', useGesture: false }]
    }));
  };

  const handleRemovePerson = (indexToRemove: number) => {
    if (people.length <= 1) return;
    setPeople(prev => prev.filter((_, index) => index !== indexToRemove));
    // peopleOptions corresponds to people[1], people[2], etc.
    setGenerationOptions(prev => ({
        ...prev,
        peopleOptions: prev.peopleOptions.filter((_, index) => index !== (indexToRemove - 1))
    }));
  };

  const buildPrompt = useCallback((expression: string, angle: string | null, options: GenerationOptionsType): string => {
    let modifications: string[] = [];
    const uploadedPeople = people.filter(p => p.image);

    if (uploadedPeople.length > 1) {
        modifications.push(`將 ${uploadedPeople.length} 張圖片的人物全部放在同一張圖片裡`);
    }

    if (options.additionalPrompt) {
        modifications.push(`關於圖片的額外提示：「${options.additionalPrompt}」`);
    }

    // Person 1 (index 0)
    if (uploadedPeople[0]?.prompt) {
        modifications.push(`關於第一張圖片人物的描述：「${uploadedPeople[0].prompt}」`);
    }
    if (expression === '默認') {
        modifications.push('第一張圖片人物維持原圖表情');
    } else {
        modifications.push(`第一張圖片人物表情為「${expression}」`);
    }
    if (options.useGesture) {
        modifications.push('第一張圖片人物要有生動的肢體動作');
    }

    // Other people (from index 1 onwards)
    options.peopleOptions.forEach((personOpt, index) => {
        const personIndexInPeopleArray = index + 1;
        if (uploadedPeople[personIndexInPeopleArray]) {
            const personNumber = personIndexInPeopleArray + 1;
            
            if (uploadedPeople[personIndexInPeopleArray].prompt) {
                modifications.push(`關於第 ${personNumber} 張圖片人物的描述：「${uploadedPeople[personIndexInPeopleArray].prompt}」`);
            }
            const pExpr = personOpt.expression === 'custom' ? personOpt.customExpression : personOpt.expression;
            if (pExpr) {
                modifications.push(`第 ${personNumber} 張圖片人物表情為「${pExpr}」`);
            }
            if (personOpt.useGesture) {
                modifications.push(`第 ${personNumber} 張圖片人物要有生動的肢體動作`);
            }
        }
    });

    // Angle
    if (angle && angle !== '正面') {
      modifications.push(`拍攝角度為「${angle}」`);
    }

    // Contextual elements
    const greeting = options.greeting === 'custom' ? options.customGreeting : options.greeting;
    if (greeting) {
      modifications.push(`加上「${greeting}」的問候語氣泡框`);
    }

    const activity = options.activity === 'custom' ? options.customActivity : options.activity;
    if (activity) {
      if (activity === '比讚') {
        modifications.push('人物正在「比讚」，同時旁邊要有一個大的手掌圖案也正在比讚');
      } else {
        modifications.push(`人物正在「${activity}」`);
      }
    }

    if (options.times.size > 0) {
      modifications.push(`時間在「${[...options.times].join('或')}」`);
    }
    if (options.weathers.size > 0) {
      modifications.push(`天氣是「${[...options.weathers].join('、')}」`);
    }

    // Location / Background
    const location = options.location === 'custom' ? options.customLocation : options.location;
    if (location) {
      modifications.push(`地點在「${location}」`);
    } else if (options.useRandomLocation) {
      modifications.push(`地點由 AI 隨機生成`);
    } else if (options.backgroundColor) {
      modifications.push(`背景為「${options.backgroundColor}」的單色`);
    }
    
    // Visual flair elements
    const visualFlair: string[] = [];
    if (options.useSticker) visualFlair.push('適合主題的可愛圖案或貼紙');
    if (options.useProp) visualFlair.push('有趣的道具或配件');
    
    // Final prompt assembly based on style
    const selectedStyle = options.style === 'custom' ? options.customStyle.trim() : options.style;

    if (selectedStyle && selectedStyle !== '原圖風格') {
        const allModifications = [...modifications];
        if (visualFlair.length > 0) {
            allModifications.push(`添加額外元素 (${visualFlair.join('、')})`);
        }
        const modificationList = allModifications.map(mod => `- ${mod}`).join('\n');
        
        return [
            '直接修改圖片，不要回覆任何文字。',
            `首要任務：將整張圖片的藝術風格完全轉換為「${selectedStyle}」。`,
            '次要任務：在風格轉換後，應用以下修改：',
            modificationList,
            '',
            '重要指示：',
            '- 必須保持人物主要特徵。',
            `- 所有新增元素都需符合「${selectedStyle}」風格。`,
            '- 確保人物與背景無縫銜接。'
        ].join('\n');

    } else {
        if (visualFlair.length > 0) {
          modifications.push(`添加有趣的表情包元素，例如：${visualFlair.join('、')}`);
        }
        
        const modificationList = modifications.map(mod => `- ${mod}`).join('\n');
        const originalStyleInstruction = '請嚴格維持原始圖片的整體藝術風格與畫風。所有新增的物件、圖案、配件等，都必須與原圖風格完全一致，不要擅自更改為寫實、動漫或其他風格。';
        
        return [
            '直接修改圖片，不要回覆文字。',
            '請進行以下修改：',
            modificationList,
            '',
            '重要指示：',
            `- ${originalStyleInstruction}`,
            '- 確保人物與背景無縫銜接，不要產生任何邊框或白邊。'
        ].join('\n');
    }
  }, [people]);

  const buildFilename = useCallback((expression: string, angle: string | null, options: GenerationOptionsType): string => {
    const parts: string[] = [expression];
    const uploadedPeople = people.filter(p => p.image);
    
    if (uploadedPeople.length > 1) {
        if(options.useGesture){
            parts[0] = `${expression}(P1動作)`;
        }
        
        options.peopleOptions.forEach((personOpt, index) => {
            const personNumber = index + 2;
            const pExpr = personOpt.expression === 'custom' ? personOpt.customExpression : personOpt.expression;
            const pGestureText = personOpt.useGesture ? "+動作" : "";
            
            if (pExpr || pGestureText) {
                parts.push(`P${personNumber}(${pExpr}${pGestureText})`);
            }
        });
    }

    if (angle && angle !== '正面') {
      parts.push(angle);
    }

    const greeting = options.greeting === 'custom' ? options.customGreeting : options.greeting;
    if (greeting) {
      parts.push(greeting);
    }

    const activity = options.activity === 'custom' ? options.customActivity : options.activity;
    if (activity) {
        if (activity === '比讚') {
            parts.push('比讚(大手掌)');
        } else {
            parts.push(activity);
        }
    }

    if (options.additionalPrompt) {
        parts.push(options.additionalPrompt.substring(0, 15).trim());
    }

    if (options.times.size > 0) {
      parts.push(...options.times);
    }
    if (options.weathers.size > 0) {
      parts.push(...options.weathers);
    }

    const location = options.location === 'custom' ? options.customLocation : options.location;
    if (location) {
      parts.push(location);
    } else if (options.useRandomLocation) {
      parts.push('隨機場所');
    } else if (options.backgroundColor) {
      const colorName = BG_COLORS.find(c => c.value === options.backgroundColor)?.name;
      if (colorName) {
        parts.push(`純色背景(${colorName})`);
      }
    }

    if (uploadedPeople.length === 1 && options.useGesture) parts.push('隨機肢體動作');
    if (options.useSticker) parts.push('表情包圖案');
    if (options.useProp) parts.push('隨機配件');

    const selectedStyle = options.style === 'custom' ? options.customStyle.trim() : options.style;
    if (selectedStyle && selectedStyle !== '原圖風格') {
      parts.push(selectedStyle);
    }
    
    return parts.join(' - ').replace(/[\\/:*?"<>|]/g, '_') + '.webp';
  }, [people]);
  
  const handleDialogSubmit = useCallback((value: string) => {
    if (!dialogState) return;

    const { key, selectKey, personIndex } = dialogState;
    const trimmedValue = value.trim();

    if (personIndex !== undefined) {
      // It's a person option
      setGenerationOptions(prev => {
        const newPeopleOptions = [...prev.peopleOptions];
        const currentPersonOptions = { ...newPeopleOptions[personIndex] };

        if (trimmedValue) {
          currentPersonOptions.expression = 'custom';
          currentPersonOptions.customExpression = trimmedValue;
        } else {
          currentPersonOptions.expression = '';
          currentPersonOptions.customExpression = '';
        }
        newPeopleOptions[personIndex] = currentPersonOptions;
        return { ...prev, peopleOptions: newPeopleOptions };
      });

    } else {
      // It's a global option
      setGenerationOptions(prev => {
          if (trimmedValue) {
              const updates: Partial<GenerationOptionsType> = { [selectKey]: 'custom', [key]: trimmedValue };
              if (selectKey === 'location') {
                updates.backgroundColor = '';
                updates.useRandomLocation = false;
              }
              return {...prev, ...updates};
          } else {
              const updates: Partial<GenerationOptionsType> = { [selectKey]: '', [key]: '' };
              return {...prev, ...updates};
          }
      });
    }

    setDialogState(null);
  }, [dialogState]);

  const handleDialogClose = useCallback(() => {
    setDialogState(null);
  }, []);

  const handleGenerate = useCallback(async () => {
    const uploadedPeople = people.filter(p => p.image);
    if (uploadedPeople.length === 0 || generationOptions.expressions.size === 0) {
      setError("請先上載主要人物圖片並選擇至少一個表情。");
      return;
    }
    
    setIsLoading(true);
    setError(null);
    setGeneratedImages([]);
    setSelectedDownloadIds(new Set());

    const promptsToGenerate: { prompt: string, filename: string }[] = [];
    generationOptions.expressions.forEach(expression => {
      if (generationOptions.angles.size > 0) {
        generationOptions.angles.forEach(angle => {
          promptsToGenerate.push({
            prompt: buildPrompt(expression, angle, generationOptions),
            filename: buildFilename(expression, angle, generationOptions)
          });
        });
      } else {
        promptsToGenerate.push({
          prompt: buildPrompt(expression, null, generationOptions),
          filename: buildFilename(expression, null, generationOptions)
        });
      }
    });

    try {
      const imagesToProcess = uploadedPeople.map(p => p.image!);
      await generateExpressionImages(
        imagesToProcess,
        promptsToGenerate,
        (newImage) => {
          setGeneratedImages(prev => [...prev, newImage]);
        }
      );
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "圖片生成失敗，請稍後再試。");
    } finally {
      setIsLoading(false);
    }
  }, [people, generationOptions, buildPrompt, buildFilename]);
  
  const handleRegenerate = async (imageId: string, modificationPrompt: string) => {
    const uploadedPeople = people.filter(p => p.image);
    const originalImage = generatedImages.find(img => img.id === imageId);

    if (!originalImage || uploadedPeople.length === 0 || !modificationPrompt) return;

    setIsLoading(true);
    setViewerState({ isOpen: false, index: 0 }); // Close viewer
    setError(null);

    try {
      const fullPrompt = `${originalImage.prompt.replace(/。$/, '')}，再加上「${modificationPrompt}」。`;
      const sanitizedModification = modificationPrompt.replace(/[\\/:*?"<>|]/g, '_');
      const newFilename = `${originalImage.filename.replace(/\.webp$/, '')} - ${sanitizedModification}.webp`;
      
      const imagesToProcess = uploadedPeople.map(p => p.image!);
      const result = await generateSingleImage(imagesToProcess, fullPrompt, newFilename);

      if (result) {
        setGeneratedImages(currentImages =>
          currentImages.map(img => {
            if (img.id === imageId) {
              return {
                ...result,
                id: imageId,
                originalSrc: img.originalSrc || img.src,
                originalPrompt: img.originalPrompt || img.prompt,
                originalFilename: img.originalFilename || img.filename,
                revertedFromSrc: undefined,
                revertedFromPrompt: undefined,
                revertedFromFilename: undefined,
              };
            }
            return img;
          })
        );
      } else {
        throw new Error("圖片修改失敗。");
      }
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "圖片修改失敗，請稍後再試。");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRevert = (imageId: string) => {
    setGeneratedImages(currentImages =>
      currentImages.map(img => {
        if (img.id === imageId && img.originalSrc) {
          return {
            ...img,
            revertedFromSrc: img.src,
            revertedFromPrompt: img.prompt,
            revertedFromFilename: img.filename,
            src: img.originalSrc,
            prompt: img.originalPrompt!,
            filename: img.originalFilename!,
            originalSrc: undefined,
            originalPrompt: undefined,
            originalFilename: undefined,
          };
        }
        return img;
      })
    );
  };

  const handleRedo = (imageId: string) => {
    setGeneratedImages(currentImages =>
      currentImages.map(img => {
        if (img.id === imageId && img.revertedFromSrc) {
          return {
            ...img,
            originalSrc: img.src,
            originalPrompt: img.prompt,
            originalFilename: img.filename,
            src: img.revertedFromSrc,
            prompt: img.revertedFromPrompt!,
            filename: img.revertedFromFilename!,
            revertedFromSrc: undefined,
            revertedFromPrompt: undefined,
            revertedFromFilename: undefined,
          };
        }
        return img;
      })
    );
  };


  const handleDownload = () => {
    const JSZip = (window as any).JSZip;
    if (!JSZip) {
      setError("下載工具載入失敗，請刷新頁面再試。");
      return;
    }
    const zip = new JSZip();
    const filenameCounts = new Map<string, number>();
    
    let downloadCount = 0;
    generatedImages
      .filter(img => selectedDownloadIds.has(img.id))
      .forEach((img) => {
        const base64Data = img.src.split(',')[1];
        if (base64Data) {
            let finalFilename = img.filename;
            const count = filenameCounts.get(img.filename) || 0;
            if (count > 0) {
                finalFilename = `${img.filename.replace(/\.webp$/, '')} (${count}).webp`;
            }
            filenameCounts.set(img.filename, count + 1);

            zip.file(finalFilename, base64Data, { base64: true });
            downloadCount++;
        }
      });
      
    if (downloadCount > 0) {
      zip.generateAsync({ type: "blob" })
        .then(function(content: Blob) {
          const link = document.createElement('a');
          link.href = URL.createObjectURL(content);
          link.download = "表情包.zip";
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        });
    } else {
        setError("沒有選擇任何圖片可供下載。");
    }
  };
  
  const openViewer = (index: number) => setViewerState({ isOpen: true, index });
  const closeViewer = () => setViewerState({ isOpen: false, index: 0 });
  const isApiAuthError = error?.includes('API 金鑰驗證失敗');
  const isApiQuotaError = error?.includes('API 使用量已達上限');
  const uploadedPeopleCount = people.filter(p => p.image).length;

  return (
    <div className="h-screen bg-gray-50 text-gray-800 font-sans flex flex-col">
       <div className="flex-grow flex flex-col lg:flex-row overflow-hidden">
         <aside className="w-full lg:w-3/5 xl:w-2/3 flex-shrink-0 h-full flex flex-col">
           <div className="p-4 sm:p-6 lg:p-8 overflow-y-auto space-y-6">
             <header className="text-center mb-4">
               <h1 className="text-3xl sm:text-4xl font-extrabold text-primary-600 tracking-tight">表情變變變</h1>
               <p className="mt-1 text-base text-gray-500">一鍵生成屬於您的人像表情包</p>
             </header>

             <div className="space-y-6 bg-white p-6 rounded-2xl shadow-lg border border-gray-200">
                <h2 className="text-xl font-bold text-gray-700 border-b pb-2">第一步：上載圖片</h2>
                 <div className="flex items-start gap-6 overflow-x-auto pb-4">
                     {people.map((person, index) => (
                         <div key={index} className="flex-shrink-0 w-64">
                            <ImageUploader 
                                onImageUpload={(img) => handleImageUpload(img, index)} 
                                title={`人物 ${index + 1}`} 
                                prompt={person.prompt} 
                                onPromptChange={(p) => handlePromptChange(p, index)}
                                onRemove={people.length > 1 ? () => handleRemovePerson(index) : undefined}
                                existingImage={person.image}
                            />
                         </div>
                     ))}
                     {people.every(p => p.image) && (
                        <div className="flex-shrink-0 w-64 flex flex-col items-center pt-8">
                             <button
                                onClick={handleAddPerson}
                                className="w-full h-64 border-2 border-dashed rounded-lg flex flex-col justify-center items-center text-center p-4 cursor-pointer transition-colors border-gray-300 hover:border-primary-500 hover:bg-primary-50 text-gray-400 hover:text-primary-600"
                                aria-label="新增人物"
                             >
                                <AddIcon className="w-16 h-16"/>
                                <span className="mt-2 font-semibold">新增人物</span>
                             </button>
                        </div>
                     )}
                 </div>
                 <div className="pt-4 border-t border-gray-200">
                    <label htmlFor="additional-prompt" className="block text-sm font-medium text-gray-700 mb-1">
                        額外提示詞 (可選)
                    </label>
                    <textarea
                        id="additional-prompt"
                        rows={2}
                        value={generationOptions.additionalPrompt}
                        onChange={(e) => setGenerationOptions(prev => ({...prev, additionalPrompt: e.target.value}))}
                        placeholder="輸入通用的額外指令，例如「所有人物都要戴上聖誕帽」、「圖片要有歡樂的節日氣氛」等。"
                        className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors bg-white border-gray-300 text-gray-900 placeholder-gray-400"
                    />
                 </div>
             </div>

             <div className={`space-y-6 bg-white p-6 rounded-2xl shadow-lg border border-gray-200 transition-opacity duration-500 ${uploadedPeopleCount === 0 ? 'opacity-50 pointer-events-none' : ''}`}>
               <h2 className="text-xl font-bold text-gray-700 border-b pb-2">第二步：設定生成選項</h2>
               <GenerationOptions options={generationOptions} setOptions={setGenerationOptions} setDialogState={setDialogState} peopleCount={people.length} />
               <button
                 onClick={handleGenerate}
                 disabled={isLoading || uploadedPeopleCount === 0 || generationOptions.expressions.size === 0}
                 className="w-full flex justify-center items-center gap-2 bg-primary-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-primary-700 transition-all duration-300 disabled:bg-gray-400 disabled:cursor-not-allowed transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
               >
                 {isLoading ? (
                   <>
                     <Spinner />
                     生成中...
                   </>
                 ) : `開始生成 (${generationOptions.expressions.size * (generationOptions.angles.size || 1)} 張)`}
               </button>
             </div>
             <footer className="text-center py-4 border-t">
               <p className="text-gray-500 text-sm">Powered by Gemini API</p>
             </footer>
           </div>
         </aside>

         <main className="flex-grow h-full bg-gray-100 p-4 sm:p-6 lg:p-8 overflow-y-auto">
            {error && !isApiAuthError && !isApiQuotaError && <div className="mb-4 text-center bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg" role="alert" onClick={() => setError(null)}>{error}</div>}
            
            {isApiAuthError ? (
                <div className="flex flex-col items-center justify-center h-full text-center text-gray-500 bg-white rounded-2xl border-2 border-dashed border-red-300 p-4">
                    <WarningIcon className="w-24 h-24 text-red-400" />
                    <h3 className="text-2xl font-bold mt-4 text-red-700">哎呀！API 金鑰驗證失敗</h3>
                    <p className="mt-4 text-5xl">😫</p>
                    <p className="mt-4 max-w-md text-gray-600">
                        看起來我們的 API 金鑰鬧脾氣了。這可能是因為金鑰不正確、已過期、或相關的 Google AI 服務尚未啟用。
                    </p>
                    <p className="mt-2 max-w-md text-gray-600">
                        請檢查應用程式的環境設定，並確認 <code className="bg-red-100 text-red-800 font-mono p-1 rounded">API_KEY</code> 已正確配置。
                    </p>
                    <button
                        onClick={() => setError(null)}
                        className="mt-6 bg-red-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-red-700 transition-all duration-300"
                    >
                        我知道了
                    </button>
                </div>
            ) : isApiQuotaError ? (
                <div className="flex flex-col items-center justify-center h-full text-center text-gray-500 bg-white rounded-2xl border-2 border-dashed border-yellow-400 p-4">
                    <WarningIcon className="w-24 h-24 text-yellow-500" />
                    <h3 className="text-2xl font-bold mt-4 text-yellow-800">哎呀！API 用量超額了</h3>
                    <p className="mt-4 text-5xl">😟</p>
                    <p className="mt-4 max-w-md text-gray-600">
                        您目前的 API 金鑰已達到使用量限制。這可能是因為免費額度已用盡，或是請求頻率過高。
                    </p>
                    <p className="mt-2 max-w-md text-gray-600">
                       請前往您的 Google AI Studio 帳戶，檢查您的方案與帳單資訊，或稍後再試。
                    </p>
                    <button
                        onClick={() => setError(null)}
                        className="mt-6 bg-yellow-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-yellow-700 transition-all duration-300"
                    >
                        我知道了
                    </button>
                </div>
            ) : (
            <>
                {!isLoading && generatedImages.length === 0 && !error && (
                    <div className="flex flex-col items-center justify-center h-full text-center text-gray-500 bg-white rounded-2xl border-2 border-dashed">
                        <ImageIcon className="w-24 h-24 text-gray-300" />
                        <h3 className="text-2xl font-bold mt-4 text-gray-600">圖片生成區</h3>
                        <p className="mt-2 max-w-sm">在左方完成設定後，您生成的圖片將會在這裡顯示。</p>
                    </div>
                )}
                
                {isLoading && (
                  <div className="flex flex-col items-center justify-center h-full text-center text-gray-500 bg-white rounded-2xl">
                    <Spinner className="w-12 h-12 mx-auto text-primary-600" />
                    <p className="mt-4 text-lg font-semibold text-gray-600 animate-pulse">AI 正在努力創作中，請稍候...</p>
                    <p className="mt-2 text-sm text-gray-500">這可能需要幾分鐘時間</p>
                  </div>
                )}
                
                {generatedImages.length > 0 && !isLoading && (
                  <div className="space-y-6 bg-white p-6 rounded-2xl shadow-lg border border-gray-200 h-full flex flex-col">
                    <div className="flex flex-col sm:flex-row justify-between items-center gap-4 border-b pb-2 flex-shrink-0">
                      <h2 className="text-xl font-bold text-gray-700">第三步：預覽及下載</h2>
                      <div className="flex items-center gap-2">
                          <button onClick={() => setSelectedDownloadIds(new Set())} className="bg-gray-200 text-gray-700 font-semibold py-2 px-4 rounded-lg hover:bg-gray-300 transition-all duration-300 disabled:bg-gray-400" disabled={selectedDownloadIds.size === 0}>取消全選</button>
                          <button
                              onClick={handleDownload}
                              disabled={selectedDownloadIds.size === 0}
                              className="flex justify-center items-center gap-2 bg-green-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-green-700 transition-all duration-300 disabled:bg-gray-400 disabled:cursor-not-allowed"
                          >
                              <DownloadIcon />
                              打包下載已選 ({selectedDownloadIds.size})
                          </button>
                      </div>
                    </div>
                    <div className="flex-grow overflow-y-auto">
                      <GeneratedImageGrid
                        images={generatedImages}
                        selectedIds={selectedDownloadIds}
                        setSelectedIds={setSelectedDownloadIds}
                        onImageClick={openViewer}
                      />
                    </div>
                  </div>
                )}
            </>
            )}
         </main>
       </div>
      
       {viewerState.isOpen && (
         <ImageViewer 
             images={generatedImages}
             currentIndex={viewerState.index}
             onClose={closeViewer}
             onRegenerate={handleRegenerate}
             onRevert={handleRevert}
             onRedo={handleRedo}
         />
       )}
       {dialogState && (
         <CustomInputDialog
             key={dialogState.key + (dialogState.personIndex ?? '')}
             isOpen={!!dialogState}
             onClose={handleDialogClose}
             onSubmit={handleDialogSubmit}
             title={dialogState.title}
             placeholder={dialogState.placeholder}
             initialValue={
                 dialogState.personIndex !== undefined 
                     ? generationOptions.peopleOptions[dialogState.personIndex]?.customExpression 
                     : (generationOptions[dialogState.key as keyof GenerationOptionsType] as string)
             }
         />
       )}
    </div>
  );
};

export default App;
