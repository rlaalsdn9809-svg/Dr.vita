export interface NutrientHealthInfo {
  deficiencySymptoms: string[];
  excessSymptoms: string[];
  recommendations: string[];
}

export const NUTRIENT_HEALTH_INFO: Record<string, NutrientHealthInfo> = {
  "Vitamin A": {
    deficiencySymptoms: [
      "야맹증 및 시력 저하",
      "피부 건조 및 각질화",
      "면역력 저하로 감염 위험 증가",
      "성장 발달 지연 (어린이)",
    ],
    excessSymptoms: [
      "두통, 메스꺼움, 구토",
      "피부 건조 및 가려움",
      "간 손상 위험",
      "뼈 약화 및 골절 위험 증가",
    ],
    recommendations: [
      "당근, 고구마, 시금치 등 베타카로틴 식품 섭취",
      "간, 달걀노른자, 유제품 섭취",
    ],
  },
  "Vitamin C": {
    deficiencySymptoms: [
      "잇몸 출혈 및 치아 약화",
      "상처 치유 지연",
      "피로감 및 무기력",
      "면역력 저하",
    ],
    excessSymptoms: [
      "소화 장애 (설사, 복통)",
      "신장 결석 위험 증가",
      "철분 과다 흡수",
    ],
    recommendations: [
      "감귤류, 키위, 딸기 등 과일 섭취",
      "브로콜리, 피망, 토마토 등 채소 섭취",
    ],
  },
  "Vitamin D": {
    deficiencySymptoms: [
      "뼈 약화 및 골다공증 위험",
      "근육 약화 및 통증",
      "면역력 저하",
      "우울감 및 기분 저하",
    ],
    excessSymptoms: [
      "혈중 칼슘 과다 (고칼슘혈증)",
      "메스꺼움, 구토, 식욕 감소",
      "신장 손상 위험",
      "심장 리듬 이상",
    ],
    recommendations: [
      "햇빛 노출 (하루 15-20분)",
      "연어, 고등어 등 지방이 많은 생선",
      "달걀노른자, 강화 우유 섭취",
    ],
  },
  "Vitamin E": {
    deficiencySymptoms: [
      "신경 및 근육 손상",
      "면역력 저하",
      "시력 문제",
      "피부 건조",
    ],
    excessSymptoms: [
      "출혈 위험 증가",
      "피로감",
      "혈액 응고 문제",
    ],
    recommendations: [
      "견과류 (아몬드, 해바라기씨)",
      "식물성 기름 (해바라기유, 올리브유)",
      "녹색 채소 섭취",
    ],
  },
  "Vitamin K": {
    deficiencySymptoms: [
      "출혈 경향 증가",
      "멍이 쉽게 듦",
      "뼈 약화",
    ],
    excessSymptoms: [
      "항응고제 복용자 주의 필요",
      "일반적으로 독성 낮음",
    ],
    recommendations: [
      "녹색 잎채소 (시금치, 케일, 브로콜리)",
      "발효 식품 (낫토, 치즈)",
    ],
  },
  "Vitamin B1": {
    deficiencySymptoms: [
      "피로감 및 무기력",
      "식욕 감소",
      "근육 약화",
      "신경계 문제 (각기병)",
    ],
    excessSymptoms: [
      "일반적으로 부작용 적음",
      "극히 드물게 알레르기 반응",
    ],
    recommendations: [
      "돼지고기, 통곡물",
      "콩류, 견과류",
    ],
  },
  "Vitamin B2": {
    deficiencySymptoms: [
      "구순염 (입술 갈라짐)",
      "피부 문제",
      "눈 충혈 및 피로",
      "빈혈",
    ],
    excessSymptoms: [
      "일반적으로 안전함",
      "소변 색 변화 (밝은 노란색)",
    ],
    recommendations: [
      "유제품 (우유, 치즈, 요거트)",
      "달걀, 살코기",
      "녹색 채소",
    ],
  },
  "Vitamin B3": {
    deficiencySymptoms: [
      "펠라그라 (피부염, 설사, 치매)",
      "피로감",
      "소화 문제",
    ],
    excessSymptoms: [
      "안면 홍조 (플러싱)",
      "간 손상 위험",
      "혈당 조절 문제",
    ],
    recommendations: [
      "닭가슴살, 참치",
      "땅콩, 버섯",
    ],
  },
  "Vitamin B5": {
    deficiencySymptoms: [
      "피로감",
      "두통",
      "수면 장애",
      "소화 문제",
    ],
    excessSymptoms: [
      "일반적으로 안전함",
      "고용량 시 설사 가능",
    ],
    recommendations: [
      "닭고기, 쇠고기",
      "아보카도, 브로콜리",
      "통곡물",
    ],
  },
  "Vitamin B6": {
    deficiencySymptoms: [
      "빈혈",
      "피부 발진",
      "우울감",
      "면역력 저하",
    ],
    excessSymptoms: [
      "신경 손상 (말초 신경병증)",
      "감각 이상",
      "균형 장애",
    ],
    recommendations: [
      "닭고기, 생선",
      "감자, 바나나",
      "병아리콩",
    ],
  },
  "Vitamin B9": {
    deficiencySymptoms: [
      "거대적아구성 빈혈",
      "피로감",
      "임신 중 신경관 결손 위험",
      "구내염",
    ],
    excessSymptoms: [
      "B12 결핍 증상 은폐",
      "일부에서 소화 문제",
    ],
    recommendations: [
      "녹색 잎채소",
      "콩류, 렌틸콩",
      "강화 곡물",
    ],
  },
  "Vitamin B12": {
    deficiencySymptoms: [
      "악성 빈혈",
      "신경계 손상",
      "피로감 및 무기력",
      "기억력 저하",
    ],
    excessSymptoms: [
      "일반적으로 안전함",
      "드물게 여드름 악화 보고",
    ],
    recommendations: [
      "육류, 생선, 가금류",
      "달걀, 유제품",
      "채식주의자는 보충제 권장",
    ],
  },
  "Biotin": {
    deficiencySymptoms: [
      "탈모",
      "피부 발진",
      "취약한 손톱",
      "피로감",
    ],
    excessSymptoms: [
      "일반적으로 안전함",
      "검사 결과 오류 가능성",
    ],
    recommendations: [
      "달걀노른자",
      "견과류, 씨앗류",
      "간, 고구마",
    ],
  },
  "Calcium": {
    deficiencySymptoms: [
      "골다공증 및 골절 위험",
      "근육 경련",
      "손발 저림",
      "치아 약화",
    ],
    excessSymptoms: [
      "신장 결석",
      "변비",
      "심장 리듬 이상",
      "철분, 아연 흡수 방해",
    ],
    recommendations: [
      "유제품 (우유, 치즈, 요거트)",
      "뼈째 먹는 생선",
      "두부, 강화 식물성 음료",
    ],
  },
  "Iron": {
    deficiencySymptoms: [
      "철결핍성 빈혈",
      "만성 피로",
      "창백한 피부",
      "집중력 저하",
    ],
    excessSymptoms: [
      "간 손상",
      "당뇨병 위험 증가",
      "관절통",
      "심장 문제",
    ],
    recommendations: [
      "붉은 육류, 간",
      "콩류, 렌틸콩",
      "시금치 (비타민 C와 함께)",
    ],
  },
  "Magnesium": {
    deficiencySymptoms: [
      "근육 경련 및 떨림",
      "피로감",
      "불안, 과민",
      "불규칙한 심장 박동",
    ],
    excessSymptoms: [
      "설사",
      "저혈압",
      "메스꺼움",
      "심한 경우 심장 마비",
    ],
    recommendations: [
      "녹색 잎채소",
      "견과류, 씨앗류",
      "통곡물, 콩류",
    ],
  },
  "Zinc": {
    deficiencySymptoms: [
      "면역력 저하",
      "상처 치유 지연",
      "미각 및 후각 감소",
      "탈모",
    ],
    excessSymptoms: [
      "메스꺼움, 구토",
      "구리 흡수 방해",
      "면역 기능 저하",
      "HDL 콜레스테롤 감소",
    ],
    recommendations: [
      "굴, 붉은 육류",
      "가금류",
      "콩류, 견과류",
    ],
  },
  "Selenium": {
    deficiencySymptoms: [
      "면역력 저하",
      "갑상선 기능 저하",
      "근육 약화",
      "피로감",
    ],
    excessSymptoms: [
      "탈모",
      "손톱 변형",
      "메스꺼움",
      "신경계 문제",
    ],
    recommendations: [
      "브라질너트 (1-2개/일)",
      "해산물, 육류",
      "통곡물",
    ],
  },
  "Copper": {
    deficiencySymptoms: [
      "빈혈",
      "골다공증 위험",
      "면역력 저하",
      "신경계 문제",
    ],
    excessSymptoms: [
      "간 손상",
      "복통, 메스꺼움",
      "두통",
    ],
    recommendations: [
      "간, 조개류",
      "견과류, 씨앗류",
      "통곡물",
    ],
  },
  "Manganese": {
    deficiencySymptoms: [
      "뼈 약화",
      "피부 발진",
      "기분 변화",
      "혈당 조절 문제",
    ],
    excessSymptoms: [
      "신경계 문제",
      "떨림",
      "근육 경직",
    ],
    recommendations: [
      "통곡물, 견과류",
      "콩류, 녹색 채소",
      "차, 커피",
    ],
  },
  "Chromium": {
    deficiencySymptoms: [
      "혈당 조절 어려움",
      "콜레스테롤 증가",
      "체중 증가",
    ],
    excessSymptoms: [
      "신장 손상 가능성",
      "피부 자극",
    ],
    recommendations: [
      "브로콜리, 감자",
      "통곡물",
      "육류, 가금류",
    ],
  },
  "Iodine": {
    deficiencySymptoms: [
      "갑상선 기능 저하증",
      "갑상선종 (목 부종)",
      "임신 중 태아 발달 문제",
      "피로감, 체중 증가",
    ],
    excessSymptoms: [
      "갑상선 기능 항진/저하",
      "갑상선 염증",
      "금속 맛",
    ],
    recommendations: [
      "해조류 (김, 미역, 다시마)",
      "요오드화 소금",
      "생선, 유제품",
    ],
  },
  "Boron": {
    deficiencySymptoms: [
      "뼈 건강 저하",
      "관절 불편",
      "인지 기능 저하",
    ],
    excessSymptoms: [
      "메스꺼움, 구토",
      "피부 발진",
      "설사",
    ],
    recommendations: [
      "과일 (사과, 배, 포도)",
      "견과류",
      "콩류",
    ],
  },
  "Lutein": {
    deficiencySymptoms: [
      "황반변성 위험 증가",
      "눈 건강 저하",
      "백내장 위험",
    ],
    excessSymptoms: [
      "일반적으로 안전함",
      "피부 황변 (카로티노더미아) - 무해함",
    ],
    recommendations: [
      "시금치, 케일 등 녹색 채소",
      "달걀노른자",
      "옥수수, 호박",
    ],
  },
};

export function getNutrientInfo(nutrientName: string): NutrientHealthInfo | null {
  return NUTRIENT_HEALTH_INFO[nutrientName] || null;
}
