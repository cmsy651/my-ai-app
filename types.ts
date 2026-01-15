
export interface UploadedImage {
  file: File;
  base64: string;
  mimeType: string;
}

export interface GeneratedImage {
  id: string;
  src: string;
  prompt: string;
  filename: string;
  personCount: number;
  originalSrc?: string;
  originalPrompt?: string;
  originalFilename?: string;
  revertedFromSrc?: string;
  revertedFromPrompt?: string;
  revertedFromFilename?: string;
}

export interface PersonOption {
  expression: string;
  customExpression: string;
  useGesture: boolean;
}

export interface GenerationOptions {
  expressions: Set<string>;
  greeting: string;
  customGreeting: string;
  activity: string;
  customActivity: string;
  times: Set<string>;
  weathers: Set<string>;
  location: string;
  customLocation: string;
  useRandomLocation: boolean;
  backgroundColor: string;
  angles: Set<string>;
  useGesture: boolean; // For Person 1
  useSticker: boolean;
  useProp: boolean;
  peopleOptions: PersonOption[]; // For Person 2, 3, ...
  style: string;
  customStyle: string;
  additionalPrompt: string;
}

export interface Expression {
  id: string;
  label: string;
  isPreset: boolean;
}

export interface DialogState {
  open: 'greeting' | 'activity' | 'location' | 'personExpression';
  title: string;
  placeholder: string;
  // For global options
  key: 'customGreeting' | 'customActivity' | 'customLocation' | 'customStyle';
  selectKey: 'greeting' | 'activity' | 'location' | 'style';
  // For per-person options
  personIndex?: number; 
}
