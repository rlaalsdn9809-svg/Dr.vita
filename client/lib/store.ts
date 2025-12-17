import AsyncStorage from "@react-native-async-storage/async-storage";

export interface UserProfile {
  displayName: string;
  age: number;
  gender: "male" | "female";
}

export const NUTRIENT_NAMES_KO: Record<string, string> = {
  "Vitamin A": "비타민 A",
  "Vitamin C": "비타민 C",
  "Vitamin D": "비타민 D",
  "Vitamin D3": "비타민 D3",
  "Vitamin E": "비타민 E",
  "Vitamin K": "비타민 K",
  "Vitamin K1": "비타민 K1",
  "Vitamin K2": "비타민 K2",
  "Vitamin B1": "비타민 B1 (티아민)",
  "Vitamin B2": "비타민 B2 (리보플라빈)",
  "Vitamin B3": "비타민 B3 (나이아신)",
  "Vitamin B5": "비타민 B5 (판토텐산)",
  "Vitamin B6": "비타민 B6",
  "Vitamin B7": "비타민 B7 (비오틴)",
  "Vitamin B9": "비타민 B9 (엽산)",
  "Vitamin B12": "비타민 B12",
  "Biotin": "비오틴",
  "Thiamin": "티아민 (비타민 B1)",
  "Thiamine": "티아민 (비타민 B1)",
  "Riboflavin": "리보플라빈 (비타민 B2)",
  "Niacin": "나이아신 (비타민 B3)",
  "Niacinamide": "나이아신아마이드",
  "Pantothenic Acid": "판토텐산 (비타민 B5)",
  "Folate": "엽산",
  "Folic Acid": "엽산",
  "Cobalamin": "코발라민 (비타민 B12)",
  "Ascorbic Acid": "아스코르브산 (비타민 C)",
  "d-Gamma Tocopherol": "감마 토코페롤 (비타민 E)",
  "d-Alpha Tocopherol": "알파 토코페롤 (비타민 E)",
  "Tocopherol": "토코페롤 (비타민 E)",
  "Beta Carotene": "베타카로틴",
  "Calcium": "칼슘",
  "Iron": "철분",
  "Magnesium": "마그네슘",
  "Zinc": "아연",
  "Selenium": "셀레늄",
  "Copper": "구리",
  "Manganese": "망간",
  "Chromium": "크롬",
  "Molybdenum": "몰리브덴",
  "Iodine": "요오드",
  "Potassium": "칼륨",
  "Phosphorus": "인",
  "Sodium": "나트륨",
  "Chloride": "염소",
  "Boron": "붕소",
  "Lutein": "루테인",
  "Lycopene": "리코펜",
  "Omega-3": "오메가-3",
  "Omega-6": "오메가-6",
  "Coenzyme Q10": "코엔자임 Q10",
  "Choline": "콜린",
  "Inositol": "이노시톨",
  "PABA": "파바",
};

export function getNutrientNameKo(englishName: string): string {
  return NUTRIENT_NAMES_KO[englishName] || englishName;
}

const RDA_UNITS: Record<string, string> = {
  "Vitamin A": "mcg",
  "Vitamin C": "mg",
  "Vitamin D": "mcg",
  "Vitamin E": "mg",
  "Vitamin K": "mcg",
  "Vitamin B1": "mg",
  "Vitamin B2": "mg",
  "Vitamin B3": "mg",
  "Vitamin B5": "mg",
  "Vitamin B6": "mg",
  "Vitamin B7": "mcg",
  "Vitamin B9": "mcg",
  "Vitamin B12": "mcg",
  "Calcium": "mg",
  "Iron": "mg",
  "Magnesium": "mg",
  "Zinc": "mg",
  "Selenium": "mcg",
  "Copper": "mcg",
  "Manganese": "mg",
  "Chromium": "mcg",
  "Molybdenum": "mcg",
  "Iodine": "mcg",
  "Potassium": "mg",
  "Phosphorus": "mg",
};

function convertToRDAUnit(amount: number, fromUnit: string, nutrientName: string): number {
  const targetUnit = RDA_UNITS[nutrientName];
  if (!targetUnit) return amount;
  
  const normalizedFrom = fromUnit.toLowerCase().replace("μg", "mcg");
  
  if (normalizedFrom === targetUnit) return amount;
  
  if (normalizedFrom === "mg" && targetUnit === "mcg") {
    return amount * 1000;
  }
  if (normalizedFrom === "mcg" && targetUnit === "mg") {
    return amount / 1000;
  }
  if (normalizedFrom === "g" && targetUnit === "mg") {
    return amount * 1000;
  }
  if (normalizedFrom === "g" && targetUnit === "mcg") {
    return amount * 1000000;
  }
  
  return amount;
}

export interface NutrientResult {
  name: string;
  amount: number;
  unit: string;
  dailyValue: number;
  rdaValue: number;
  ulValue: number | null;
  status: "adequate" | "deficient" | "excessive";
}

export interface ScanResult {
  id: string;
  createdAt: Date;
  productName: string;
  servingSize: string;
  servingsPerContainer: string;
  nutrients: NutrientResult[];
  imageUri: string;
}

export interface AnalysisSummary {
  adequate: number;
  deficient: number;
  excessive: number;
}

const STORAGE_KEYS = {
  PROFILE: "dr_vita_profile",
  HISTORY: "dr_vita_history",
  ONBOARDING: "dr_vita_onboarding",
};

const defaultProfile: UserProfile = {
  displayName: "",
  age: 30,
  gender: "male",
};

let userProfile: UserProfile = { ...defaultProfile };
let scanHistory: ScanResult[] = [];
let currentScan: ScanResult | null = null;
let onboardingComplete: boolean = false;
let isLoaded: boolean = false;

const saveToStorage = async () => {
  try {
    await Promise.all([
      AsyncStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(userProfile)),
      AsyncStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(scanHistory)),
      AsyncStorage.setItem(STORAGE_KEYS.ONBOARDING, JSON.stringify(onboardingComplete)),
    ]);
  } catch (error) {
    console.error("Failed to save to storage:", error);
  }
};

export const loadFromStorage = async (): Promise<void> => {
  if (isLoaded) return;
  
  try {
    const [profileData, historyData, onboardingData] = await Promise.all([
      AsyncStorage.getItem(STORAGE_KEYS.PROFILE),
      AsyncStorage.getItem(STORAGE_KEYS.HISTORY),
      AsyncStorage.getItem(STORAGE_KEYS.ONBOARDING),
    ]);
    
    if (profileData) {
      userProfile = JSON.parse(profileData);
    }
    if (historyData) {
      const parsed = JSON.parse(historyData);
      scanHistory = parsed.map((item: any) => ({
        ...item,
        createdAt: new Date(item.createdAt),
      }));
    }
    if (onboardingData) {
      onboardingComplete = JSON.parse(onboardingData);
    }
    
    isLoaded = true;
  } catch (error) {
    console.error("Failed to load from storage:", error);
  }
};

export const store = {
  getProfile: (): UserProfile => ({ ...userProfile }),
  
  setProfile: (profile: Partial<UserProfile>): void => {
    userProfile = { ...userProfile, ...profile };
    saveToStorage();
  },
  
  isOnboardingComplete: (): boolean => onboardingComplete,
  
  completeOnboarding: (): void => {
    onboardingComplete = true;
    saveToStorage();
  },
  
  getHistory: (): ScanResult[] => [...scanHistory],
  
  addScan: (scan: ScanResult): void => {
    scanHistory = [scan, ...scanHistory];
    currentScan = scan;
    saveToStorage();
  },
  
  getScan: (id: string): ScanResult | undefined => {
    return scanHistory.find(s => s.id === id);
  },
  
  deleteScan: (id: string): void => {
    scanHistory = scanHistory.filter(s => s.id !== id);
    if (currentScan?.id === id) {
      currentScan = null;
    }
    saveToStorage();
  },
  
  getCurrentScan: (): ScanResult | null => currentScan,
  
  setCurrentScan: (scan: ScanResult | null): void => {
    currentScan = scan;
  },
  
  getSummary: (nutrients: NutrientResult[]): AnalysisSummary => {
    return nutrients.reduce(
      (acc, n) => {
        acc[n.status]++;
        return acc;
      },
      { adequate: 0, deficient: 0, excessive: 0 }
    );
  },
  
  isLoaded: (): boolean => isLoaded,
};

// 한국인 영양소 섭취기준 (KDRIs 2020) 기반 RDA 데이터
// 연령 그룹: 1-2, 3-5, 6-8, 9-11, 12-14, 15-18, 19-29, 30-49, 50-64, 65-74, 75+
export const RDA_DATA: Record<string, Record<string, { male: number; female: number; ul?: number }>> = {
  "Vitamin A": { // mcg RAE
    "1-2": { male: 250, female: 250, ul: 600 },
    "3-5": { male: 300, female: 300, ul: 750 },
    "6-8": { male: 450, female: 400, ul: 1100 },
    "9-11": { male: 600, female: 550, ul: 1600 },
    "12-14": { male: 750, female: 650, ul: 2300 },
    "15-18": { male: 850, female: 650, ul: 3000 },
    "19-29": { male: 800, female: 650, ul: 3000 },
    "30-49": { male: 800, female: 650, ul: 3000 },
    "50-64": { male: 750, female: 600, ul: 3000 },
    "65-74": { male: 700, female: 600, ul: 3000 },
    "75+": { male: 700, female: 600, ul: 3000 },
    default: { male: 800, female: 650, ul: 3000 },
  },
  "Vitamin C": { // mg
    "1-2": { male: 35, female: 35, ul: 380 },
    "3-5": { male: 40, female: 40, ul: 500 },
    "6-8": { male: 55, female: 55, ul: 700 },
    "9-11": { male: 70, female: 70, ul: 1000 },
    "12-14": { male: 90, female: 90, ul: 1500 },
    "15-18": { male: 100, female: 100, ul: 1800 },
    "19-29": { male: 100, female: 100, ul: 2000 },
    "30-49": { male: 100, female: 100, ul: 2000 },
    "50-64": { male: 100, female: 100, ul: 2000 },
    "65-74": { male: 100, female: 100, ul: 2000 },
    "75+": { male: 100, female: 100, ul: 2000 },
    default: { male: 100, female: 100, ul: 2000 },
  },
  "Vitamin D": { // mcg
    "1-2": { male: 10, female: 10, ul: 35 },
    "3-5": { male: 10, female: 10, ul: 45 },
    "6-8": { male: 10, female: 10, ul: 60 },
    "9-11": { male: 10, female: 10, ul: 75 },
    "12-14": { male: 10, female: 10, ul: 100 },
    "15-18": { male: 10, female: 10, ul: 100 },
    "19-29": { male: 10, female: 10, ul: 100 },
    "30-49": { male: 10, female: 10, ul: 100 },
    "50-64": { male: 10, female: 10, ul: 100 },
    "65-74": { male: 15, female: 15, ul: 100 },
    "75+": { male: 15, female: 15, ul: 100 },
    default: { male: 10, female: 10, ul: 100 },
  },
  "Vitamin E": { // mg α-TE
    "1-2": { male: 5, female: 5, ul: 150 },
    "3-5": { male: 6, female: 6, ul: 200 },
    "6-8": { male: 8, female: 8, ul: 300 },
    "9-11": { male: 10, female: 9, ul: 400 },
    "12-14": { male: 11, female: 10, ul: 600 },
    "15-18": { male: 12, female: 11, ul: 800 },
    "19-29": { male: 12, female: 12, ul: 540 },
    "30-49": { male: 12, female: 12, ul: 540 },
    "50-64": { male: 12, female: 12, ul: 540 },
    "65-74": { male: 12, female: 12, ul: 540 },
    "75+": { male: 12, female: 12, ul: 540 },
    default: { male: 12, female: 12, ul: 540 },
  },
  "Vitamin K": { // mcg
    "1-2": { male: 25, female: 25 },
    "3-5": { male: 30, female: 30 },
    "6-8": { male: 45, female: 45 },
    "9-11": { male: 55, female: 55 },
    "12-14": { male: 70, female: 65 },
    "15-18": { male: 80, female: 65 },
    "19-29": { male: 75, female: 65 },
    "30-49": { male: 75, female: 65 },
    "50-64": { male: 75, female: 65 },
    "65-74": { male: 75, female: 65 },
    "75+": { male: 75, female: 65 },
    default: { male: 75, female: 65 },
  },
  "Vitamin B1": { // mg (티아민)
    "1-2": { male: 0.5, female: 0.5 },
    "3-5": { male: 0.5, female: 0.5 },
    "6-8": { male: 0.7, female: 0.7 },
    "9-11": { male: 0.9, female: 0.8 },
    "12-14": { male: 1.1, female: 0.9 },
    "15-18": { male: 1.2, female: 1.0 },
    "19-29": { male: 1.2, female: 1.1 },
    "30-49": { male: 1.2, female: 1.1 },
    "50-64": { male: 1.2, female: 1.1 },
    "65-74": { male: 1.2, female: 1.1 },
    "75+": { male: 1.2, female: 1.1 },
    default: { male: 1.2, female: 1.1 },
  },
  "Vitamin B2": { // mg (리보플라빈)
    "1-2": { male: 0.5, female: 0.5 },
    "3-5": { male: 0.6, female: 0.6 },
    "6-8": { male: 0.9, female: 0.8 },
    "9-11": { male: 1.1, female: 1.0 },
    "12-14": { male: 1.4, female: 1.1 },
    "15-18": { male: 1.5, female: 1.2 },
    "19-29": { male: 1.5, female: 1.2 },
    "30-49": { male: 1.5, female: 1.2 },
    "50-64": { male: 1.5, female: 1.2 },
    "65-74": { male: 1.5, female: 1.2 },
    "75+": { male: 1.5, female: 1.2 },
    default: { male: 1.5, female: 1.2 },
  },
  "Vitamin B3": { // mg NE (나이아신)
    "1-2": { male: 6, female: 6, ul: 10 },
    "3-5": { male: 7, female: 7, ul: 15 },
    "6-8": { male: 9, female: 9, ul: 20 },
    "9-11": { male: 12, female: 11, ul: 25 },
    "12-14": { male: 14, female: 13, ul: 30 },
    "15-18": { male: 16, female: 14, ul: 35 },
    "19-29": { male: 16, female: 14, ul: 35 },
    "30-49": { male: 16, female: 14, ul: 35 },
    "50-64": { male: 16, female: 14, ul: 35 },
    "65-74": { male: 15, female: 13, ul: 35 },
    "75+": { male: 15, female: 13, ul: 35 },
    default: { male: 16, female: 14, ul: 35 },
  },
  "Vitamin B5": { // mg (판토텐산)
    "1-2": { male: 2, female: 2 },
    "3-5": { male: 3, female: 3 },
    "6-8": { male: 4, female: 4 },
    "9-11": { male: 4, female: 4 },
    "12-14": { male: 5, female: 5 },
    "15-18": { male: 5, female: 5 },
    "19-29": { male: 5, female: 5 },
    "30-49": { male: 5, female: 5 },
    "50-64": { male: 5, female: 5 },
    "65-74": { male: 5, female: 5 },
    "75+": { male: 5, female: 5 },
    default: { male: 5, female: 5 },
  },
  "Vitamin B6": { // mg
    "1-2": { male: 0.5, female: 0.5, ul: 15 },
    "3-5": { male: 0.6, female: 0.6, ul: 20 },
    "6-8": { male: 0.9, female: 0.9, ul: 35 },
    "9-11": { male: 1.1, female: 1.1, ul: 45 },
    "12-14": { male: 1.4, female: 1.3, ul: 60 },
    "15-18": { male: 1.5, female: 1.4, ul: 80 },
    "19-29": { male: 1.5, female: 1.4, ul: 100 },
    "30-49": { male: 1.5, female: 1.4, ul: 100 },
    "50-64": { male: 1.5, female: 1.4, ul: 100 },
    "65-74": { male: 1.5, female: 1.4, ul: 100 },
    "75+": { male: 1.5, female: 1.4, ul: 100 },
    default: { male: 1.5, female: 1.4, ul: 100 },
  },
  "Vitamin B7": { // mcg (비오틴)
    "1-2": { male: 9, female: 9 },
    "3-5": { male: 12, female: 12 },
    "6-8": { male: 18, female: 18 },
    "9-11": { male: 22, female: 22 },
    "12-14": { male: 25, female: 25 },
    "15-18": { male: 30, female: 30 },
    "19-29": { male: 30, female: 30 },
    "30-49": { male: 30, female: 30 },
    "50-64": { male: 30, female: 30 },
    "65-74": { male: 30, female: 30 },
    "75+": { male: 30, female: 30 },
    default: { male: 30, female: 30 },
  },
  "Vitamin B9": { // mcg DFE (엽산)
    "1-2": { male: 150, female: 150, ul: 300 },
    "3-5": { male: 180, female: 180, ul: 400 },
    "6-8": { male: 250, female: 250, ul: 500 },
    "9-11": { male: 320, female: 320, ul: 700 },
    "12-14": { male: 400, female: 400, ul: 900 },
    "15-18": { male: 400, female: 400, ul: 1000 },
    "19-29": { male: 400, female: 400, ul: 1000 },
    "30-49": { male: 400, female: 400, ul: 1000 },
    "50-64": { male: 400, female: 400, ul: 1000 },
    "65-74": { male: 400, female: 400, ul: 1000 },
    "75+": { male: 400, female: 400, ul: 1000 },
    default: { male: 400, female: 400, ul: 1000 },
  },
  "Vitamin B12": { // mcg
    "1-2": { male: 0.9, female: 0.9 },
    "3-5": { male: 1.1, female: 1.1 },
    "6-8": { male: 1.5, female: 1.5 },
    "9-11": { male: 2.0, female: 2.0 },
    "12-14": { male: 2.3, female: 2.3 },
    "15-18": { male: 2.4, female: 2.4 },
    "19-29": { male: 2.4, female: 2.4 },
    "30-49": { male: 2.4, female: 2.4 },
    "50-64": { male: 2.4, female: 2.4 },
    "65-74": { male: 2.4, female: 2.4 },
    "75+": { male: 2.4, female: 2.4 },
    default: { male: 2.4, female: 2.4 },
  },
  "Calcium": { // mg
    "1-2": { male: 500, female: 500, ul: 2500 },
    "3-5": { male: 600, female: 600, ul: 2500 },
    "6-8": { male: 700, female: 700, ul: 2500 },
    "9-11": { male: 800, female: 800, ul: 3000 },
    "12-14": { male: 1000, female: 900, ul: 3000 },
    "15-18": { male: 900, female: 800, ul: 3000 },
    "19-29": { male: 800, female: 700, ul: 2500 },
    "30-49": { male: 800, female: 700, ul: 2500 },
    "50-64": { male: 750, female: 800, ul: 2500 },
    "65-74": { male: 700, female: 800, ul: 2000 },
    "75+": { male: 700, female: 800, ul: 2000 },
    default: { male: 800, female: 700, ul: 2500 },
  },
  "Iron": { // mg
    "1-2": { male: 6, female: 6, ul: 40 },
    "3-5": { male: 6, female: 6, ul: 40 },
    "6-8": { male: 9, female: 9, ul: 40 },
    "9-11": { male: 11, female: 10, ul: 40 },
    "12-14": { male: 14, female: 16, ul: 45 },
    "15-18": { male: 14, female: 14, ul: 45 },
    "19-29": { male: 10, female: 14, ul: 45 },
    "30-49": { male: 10, female: 14, ul: 45 },
    "50-64": { male: 9, female: 8, ul: 45 },
    "65-74": { male: 9, female: 8, ul: 45 },
    "75+": { male: 9, female: 8, ul: 45 },
    default: { male: 10, female: 14, ul: 45 },
  },
  "Magnesium": { // mg
    "1-2": { male: 70, female: 70, ul: 65 },
    "3-5": { male: 100, female: 100, ul: 110 },
    "6-8": { male: 160, female: 150, ul: 180 },
    "9-11": { male: 220, female: 200, ul: 250 },
    "12-14": { male: 290, female: 260, ul: 350 },
    "15-18": { male: 360, female: 290, ul: 350 },
    "19-29": { male: 360, female: 280, ul: 350 },
    "30-49": { male: 370, female: 280, ul: 350 },
    "50-64": { male: 370, female: 280, ul: 350 },
    "65-74": { male: 370, female: 280, ul: 350 },
    "75+": { male: 370, female: 280, ul: 350 },
    default: { male: 370, female: 280, ul: 350 },
  },
  "Zinc": { // mg
    "1-2": { male: 3, female: 3, ul: 6 },
    "3-5": { male: 4, female: 4, ul: 9 },
    "6-8": { male: 6, female: 5, ul: 15 },
    "9-11": { male: 8, female: 7, ul: 22 },
    "12-14": { male: 10, female: 8, ul: 30 },
    "15-18": { male: 10, female: 8, ul: 35 },
    "19-29": { male: 10, female: 8, ul: 35 },
    "30-49": { male: 10, female: 8, ul: 35 },
    "50-64": { male: 9, female: 7, ul: 35 },
    "65-74": { male: 9, female: 7, ul: 35 },
    "75+": { male: 9, female: 7, ul: 35 },
    default: { male: 10, female: 8, ul: 35 },
  },
  "Selenium": { // mcg
    "1-2": { male: 15, female: 15, ul: 90 },
    "3-5": { male: 20, female: 20, ul: 130 },
    "6-8": { male: 35, female: 35, ul: 200 },
    "9-11": { male: 45, female: 45, ul: 280 },
    "12-14": { male: 55, female: 50, ul: 360 },
    "15-18": { male: 60, female: 55, ul: 400 },
    "19-29": { male: 60, female: 55, ul: 400 },
    "30-49": { male: 60, female: 55, ul: 400 },
    "50-64": { male: 60, female: 55, ul: 400 },
    "65-74": { male: 60, female: 55, ul: 400 },
    "75+": { male: 60, female: 55, ul: 400 },
    default: { male: 60, female: 55, ul: 400 },
  },
  "Copper": { // mcg
    "1-2": { male: 270, female: 270, ul: 1300 },
    "3-5": { male: 340, female: 340, ul: 2100 },
    "6-8": { male: 500, female: 500, ul: 3400 },
    "9-11": { male: 650, female: 650, ul: 5200 },
    "12-14": { male: 800, female: 800, ul: 7200 },
    "15-18": { male: 850, female: 800, ul: 8400 },
    "19-29": { male: 800, female: 800, ul: 10000 },
    "30-49": { male: 800, female: 800, ul: 10000 },
    "50-64": { male: 800, female: 800, ul: 10000 },
    "65-74": { male: 800, female: 800, ul: 10000 },
    "75+": { male: 800, female: 800, ul: 10000 },
    default: { male: 800, female: 800, ul: 10000 },
  },
  "Manganese": { // mg
    "1-2": { male: 1.5, female: 1.5 },
    "3-5": { male: 2.0, female: 2.0 },
    "6-8": { male: 2.5, female: 2.5 },
    "9-11": { male: 3.0, female: 3.0 },
    "12-14": { male: 4.0, female: 3.5 },
    "15-18": { male: 4.5, female: 3.5 },
    "19-29": { male: 4.0, female: 3.5, ul: 11 },
    "30-49": { male: 4.0, female: 3.5, ul: 11 },
    "50-64": { male: 4.0, female: 3.5, ul: 11 },
    "65-74": { male: 4.0, female: 3.5, ul: 11 },
    "75+": { male: 4.0, female: 3.5, ul: 11 },
    default: { male: 4.0, female: 3.5, ul: 11 },
  },
  "Chromium": { // mcg
    "1-2": { male: 12, female: 12 },
    "3-5": { male: 16, female: 16 },
    "6-8": { male: 22, female: 22 },
    "9-11": { male: 28, female: 28 },
    "12-14": { male: 34, female: 30 },
    "15-18": { male: 35, female: 25 },
    "19-29": { male: 35, female: 25 },
    "30-49": { male: 35, female: 25 },
    "50-64": { male: 30, female: 20 },
    "65-74": { male: 30, female: 20 },
    "75+": { male: 30, female: 20 },
    default: { male: 35, female: 25 },
  },
  "Molybdenum": { // mcg
    "1-2": { male: 15, female: 15, ul: 200 },
    "3-5": { male: 18, female: 18, ul: 280 },
    "6-8": { male: 25, female: 25, ul: 400 },
    "9-11": { male: 35, female: 35, ul: 700 },
    "12-14": { male: 45, female: 40, ul: 1100 },
    "15-18": { male: 50, female: 45, ul: 1400 },
    "19-29": { male: 45, female: 45, ul: 2000 },
    "30-49": { male: 45, female: 45, ul: 2000 },
    "50-64": { male: 45, female: 45, ul: 2000 },
    "65-74": { male: 45, female: 45, ul: 2000 },
    "75+": { male: 45, female: 45, ul: 2000 },
    default: { male: 45, female: 45, ul: 2000 },
  },
  "Iodine": { // mcg
    "1-2": { male: 60, female: 60, ul: 200 },
    "3-5": { male: 75, female: 75, ul: 300 },
    "6-8": { male: 95, female: 95, ul: 400 },
    "9-11": { male: 115, female: 115, ul: 600 },
    "12-14": { male: 130, female: 130, ul: 900 },
    "15-18": { male: 150, female: 150, ul: 1100 },
    "19-29": { male: 150, female: 150, ul: 1100 },
    "30-49": { male: 150, female: 150, ul: 1100 },
    "50-64": { male: 150, female: 150, ul: 1100 },
    "65-74": { male: 150, female: 150, ul: 1100 },
    "75+": { male: 150, female: 150, ul: 1100 },
    default: { male: 150, female: 150, ul: 1100 },
  },
  "Potassium": { // mg
    "1-2": { male: 2000, female: 2000 },
    "3-5": { male: 2300, female: 2300 },
    "6-8": { male: 2600, female: 2600 },
    "9-11": { male: 3000, female: 2900 },
    "12-14": { male: 3500, female: 3200 },
    "15-18": { male: 3600, female: 3200 },
    "19-29": { male: 3500, female: 2600 },
    "30-49": { male: 3500, female: 2600 },
    "50-64": { male: 3500, female: 2600 },
    "65-74": { male: 3500, female: 2600 },
    "75+": { male: 3500, female: 2600 },
    default: { male: 3500, female: 2600 },
  },
  "Phosphorus": { // mg
    "1-2": { male: 450, female: 450, ul: 3000 },
    "3-5": { male: 500, female: 500, ul: 3000 },
    "6-8": { male: 600, female: 600, ul: 3000 },
    "9-11": { male: 900, female: 900, ul: 3500 },
    "12-14": { male: 1200, female: 1200, ul: 3500 },
    "15-18": { male: 1200, female: 1000, ul: 3500 },
    "19-29": { male: 700, female: 700, ul: 3500 },
    "30-49": { male: 700, female: 700, ul: 3500 },
    "50-64": { male: 700, female: 700, ul: 3500 },
    "65-74": { male: 700, female: 700, ul: 3000 },
    "75+": { male: 700, female: 700, ul: 3000 },
    default: { male: 700, female: 700, ul: 3500 },
  },
};

// 한국인 영양소 섭취기준 연령 그룹
export function getAgeGroup(age: number): string {
  if (age >= 1 && age <= 2) return "1-2";
  if (age >= 3 && age <= 5) return "3-5";
  if (age >= 6 && age <= 8) return "6-8";
  if (age >= 9 && age <= 11) return "9-11";
  if (age >= 12 && age <= 14) return "12-14";
  if (age >= 15 && age <= 18) return "15-18";
  if (age >= 19 && age <= 29) return "19-29";
  if (age >= 30 && age <= 49) return "30-49";
  if (age >= 50 && age <= 64) return "50-64";
  if (age >= 65 && age <= 74) return "65-74";
  if (age >= 75) return "75+";
  return "default";
}

export function getRDA(nutrientName: string, age: number, gender: "male" | "female"): { rda: number; ul: number | null } {
  const nutrientData = RDA_DATA[nutrientName];
  if (!nutrientData) {
    return { rda: 100, ul: null };
  }
  
  const genderKey = gender;
  const ageGroup = getAgeGroup(age);
  
  const ageData = nutrientData[ageGroup] || nutrientData["default"];
  if (!ageData) {
    return { rda: 100, ul: null };
  }
  
  return {
    rda: ageData[genderKey],
    ul: ageData.ul || null,
  };
}

export function analyzeNutrient(
  name: string,
  amount: number,
  unit: string,
  profile: UserProfile
): { status: "adequate" | "deficient" | "excessive"; rdaValue: number; ulValue: number | null; dailyValue: number } {
  const { rda, ul } = getRDA(name, profile.age, profile.gender);
  const convertedAmount = convertToRDAUnit(amount, unit, name);
  const dailyValue = Math.round((convertedAmount / rda) * 100);
  
  let status: "adequate" | "deficient" | "excessive" = "adequate";
  
  if (dailyValue < 80) {
    status = "deficient";
  } else if (ul && convertedAmount > ul) {
    status = "excessive";
  } else if (dailyValue > 150 && !ul) {
    status = "excessive";
  }
  
  return { status, rdaValue: rda, ulValue: ul, dailyValue };
}
