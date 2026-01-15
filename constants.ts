
import type { GenerationOptions } from './types';

export const PRESET_EXPRESSIONS: string[] = [
  '默認', '開心', '興奮', '滿足', '喜悅', '驚豔', '得意', '傷心', '生氣', '驚訝', '單眼', '大笑', '思考', '哭泣', 
  '困惑', '厭惡', '害怕', '扮酷', '疲憊', '羞澀', '傲慢', '無聊', '無奈', '困倦', '失望', '懷疑', '尷尬', '鎮定', 
  '專注', '驚恐', '崇拜', '沮喪', '狡黠', '沉思', '期待', '決心', '憤怒', '蔑視', '嫉妒', '同情', '緊張', 
  '好奇', '絕望'
];

export const GREETINGS: string[] = [
  // 1 字
  '讚',
  // 2 字
  'NO', 'OK', '你好', '再見', '加油', '午安', '晚安', '早安', '慢走', '恭喜', '謝謝', '請問',
  // 3 字
  '不客氣', '辛苦了', '祝福您', '對不起', '麻煩了', '沒關係', '晚點聊',
  // 4 字
  '一路順風', '好久不見', '吃飽了嗎', '用餐愉快', '生日快樂', '歡迎光臨', '近來可好',
];

export const ACTIVITIES: string[] = [
  // 2 字
  '上學', '上班', '聊天', '游泳', '搭車', '開車', '看書', '散步', '購物', '運動', '睡覺', '寫字', '用餐', '逛街', '比讚', '慢跑', '再見',
  // 3 字
  '玩手機', '打電動', '彈吉他', '看電視', '寫功課', '看電影', '聽音樂',
  // 4 字
  '生日快樂(大生日蛋糕)', '騎腳踏車',
];

export const TIMES: string[] = ['清晨', '中午', '黃昏', '夜晚'];

export const WEATHERS: string[] = [
  '晴天', '多雲', '陰天', '細雨', '大雨', '雷雨', '起霧', '下雪', '冰雹', '強風'
];

export const LOCATIONS: string[] = [
    // 2 字
    '公園', '市場', '夜市', '臥房', '臥室', '客廳', '書房', '浴室', '教室', '郵局', 
    '超市', '陽台', '診所', '銀行', '廚房', '學校', '機場', '操場', '餐廳', '戲院', '醫院',
    // 3 字
    '公車站', '水族館', '火車站', '加油站', '早餐店', '咖啡店', '美術館', '消防局', '動物園', 
    '停車場', '健身房', '理髮廳', '博物館', '游泳池', '遊樂園', '電影院', '圖書館', '辦公室', 
    '警察局', '麵包店', '體育館',
    // 4 字
    '百貨公司', '便利商店',
];

export const BG_COLORS: { name: string, value: string }[] = [
    { name: '紅', value: '#ff0000' },
    { name: '橙', value: '#ff9600' },
    { name: '黃', value: '#ffff00' },
    { name: '綠', value: '#00ff66' },
    { name: '青', value: '#00d8ff' },
    { name: '紫', value: '#8400ff' }
];

export const ANGLES: string[] = ['正面', '45度右側面', '45度左側面'];

export const STYLES: string[] = ['皮克斯風格', '宮崎駿風格', '寫實風格', '水彩風格', '梵谷風格', '可動關節玩偶風格', '毛絨玩具風格', '3D渲染風格'];

export const INITIAL_GENERATION_OPTIONS: GenerationOptions = {
  expressions: new Set(),
  greeting: '',
  customGreeting: '',
  activity: '',
  customActivity: '',
  times: new Set(),
  weathers: new Set(),
  location: '',
  customLocation: '',
  useRandomLocation: true,
  backgroundColor: '',
  angles: new Set(),
  useGesture: false,
  useSticker: false,
  useProp: false,
  peopleOptions: [],
  style: '原圖風格',
  customStyle: '',
  additionalPrompt: '',
};
