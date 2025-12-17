export interface UserProfile {
  displayName: string;
  age: number;
  gender: "male" | "female" | "other";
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

const defaultProfile: UserProfile = {
  displayName: "",
  age: 30,
  gender: "male",
};

let userProfile: UserProfile = { ...defaultProfile };
let scanHistory: ScanResult[] = [];
let currentScan: ScanResult | null = null;

export const store = {
  getProfile: (): UserProfile => ({ ...userProfile }),
  
  setProfile: (profile: Partial<UserProfile>): void => {
    userProfile = { ...userProfile, ...profile };
  },
  
  getHistory: (): ScanResult[] => [...scanHistory],
  
  addScan: (scan: ScanResult): void => {
    scanHistory = [scan, ...scanHistory];
    currentScan = scan;
  },
  
  getScan: (id: string): ScanResult | undefined => {
    return scanHistory.find(s => s.id === id);
  },
  
  deleteScan: (id: string): void => {
    scanHistory = scanHistory.filter(s => s.id !== id);
    if (currentScan?.id === id) {
      currentScan = null;
    }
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
};

export const RDA_DATA: Record<string, Record<string, { male: number; female: number; ul?: number }>> = {
  "Vitamin A": {
    "19-50": { male: 900, female: 700, ul: 3000 },
    "51+": { male: 900, female: 700, ul: 3000 },
    default: { male: 900, female: 700, ul: 3000 },
  },
  "Vitamin C": {
    "19-50": { male: 90, female: 75, ul: 2000 },
    "51+": { male: 90, female: 75, ul: 2000 },
    default: { male: 90, female: 75, ul: 2000 },
  },
  "Vitamin D": {
    "19-50": { male: 15, female: 15, ul: 100 },
    "51-70": { male: 15, female: 15, ul: 100 },
    "71+": { male: 20, female: 20, ul: 100 },
    default: { male: 15, female: 15, ul: 100 },
  },
  "Vitamin E": {
    default: { male: 15, female: 15, ul: 1000 },
  },
  "Vitamin K": {
    default: { male: 120, female: 90 },
  },
  "Vitamin B1": {
    default: { male: 1.2, female: 1.1 },
  },
  "Vitamin B2": {
    default: { male: 1.3, female: 1.1 },
  },
  "Vitamin B3": {
    default: { male: 16, female: 14, ul: 35 },
  },
  "Vitamin B5": {
    default: { male: 5, female: 5 },
  },
  "Vitamin B6": {
    "19-50": { male: 1.3, female: 1.3, ul: 100 },
    "51+": { male: 1.7, female: 1.5, ul: 100 },
    default: { male: 1.3, female: 1.3, ul: 100 },
  },
  "Vitamin B7": {
    default: { male: 30, female: 30 },
  },
  "Vitamin B9": {
    default: { male: 400, female: 400, ul: 1000 },
  },
  "Vitamin B12": {
    default: { male: 2.4, female: 2.4 },
  },
  "Calcium": {
    "19-50": { male: 1000, female: 1000, ul: 2500 },
    "51-70": { male: 1000, female: 1200, ul: 2000 },
    "71+": { male: 1200, female: 1200, ul: 2000 },
    default: { male: 1000, female: 1000, ul: 2500 },
  },
  "Iron": {
    "19-50": { male: 8, female: 18, ul: 45 },
    "51+": { male: 8, female: 8, ul: 45 },
    default: { male: 8, female: 18, ul: 45 },
  },
  "Magnesium": {
    "19-30": { male: 400, female: 310, ul: 350 },
    "31+": { male: 420, female: 320, ul: 350 },
    default: { male: 420, female: 320, ul: 350 },
  },
  "Zinc": {
    default: { male: 11, female: 8, ul: 40 },
  },
  "Selenium": {
    default: { male: 55, female: 55, ul: 400 },
  },
  "Copper": {
    default: { male: 800, female: 800, ul: 10000 },
  },
  "Manganese": {
    default: { male: 2.3, female: 1.8, ul: 11 },
  },
  "Chromium": {
    "19-50": { male: 35, female: 25 },
    "51+": { male: 30, female: 20 },
    default: { male: 35, female: 25 },
  },
  "Molybdenum": {
    default: { male: 45, female: 45, ul: 2000 },
  },
  "Iodine": {
    default: { male: 150, female: 150, ul: 1100 },
  },
  "Potassium": {
    default: { male: 3400, female: 2600 },
  },
  "Phosphorus": {
    default: { male: 700, female: 700, ul: 4000 },
  },
};

export function getAgeGroup(age: number): string {
  if (age >= 19 && age <= 30) return "19-30";
  if (age >= 31 && age <= 50) return "31+" in RDA_DATA["Magnesium"] ? "31+" : "19-50";
  if (age >= 51 && age <= 70) return "51-70";
  if (age > 70) return "71+";
  return "default";
}

export function getRDA(nutrientName: string, age: number, gender: "male" | "female" | "other"): { rda: number; ul: number | null } {
  const nutrientData = RDA_DATA[nutrientName];
  if (!nutrientData) {
    return { rda: 100, ul: null };
  }
  
  const genderKey = gender === "other" ? "male" : gender;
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
