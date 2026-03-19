export type MealCategory = "한식" | "양식" | "일식" | "중식" | "샐러드" | "다이어트식" | "편의점식";

export type MealTime = "아침" | "점심" | "저녁" | "간식";

export interface Meal {
  id: string;
  name: string;
  category: MealCategory;
  mealTime: MealTime;
  completed: boolean;
}

export interface DayData {
  date: string; // YYYY-MM-DD format
  meals: Meal[];
  expense: number;
  memo: string;
}

export interface WeekData {
  startDate: string; // Monday's date
  days: DayData[];
}

export const MEAL_CATEGORIES: MealCategory[] = [
  "한식",
  "양식",
  "일식",
  "중식",
  "샐러드",
  "다이어트식",
  "편의점식",
];

export const MEAL_TIMES: MealTime[] = ["아침", "점심", "저녁", "간식"];

export const SAMPLE_MEALS: { name: string; category: MealCategory }[] = [
  { name: "김밥", category: "한식" },
  { name: "제육덮밥", category: "한식" },
  { name: "순두부찌개", category: "한식" },
  { name: "비빔밥", category: "한식" },
  { name: "된장찌개", category: "한식" },
  { name: "불고기", category: "한식" },
  { name: "샌드위치", category: "양식" },
  { name: "파스타", category: "양식" },
  { name: "햄버거", category: "양식" },
  { name: "스테이크", category: "양식" },
  { name: "초밥", category: "일식" },
  { name: "라멘", category: "일식" },
  { name: "돈카츠", category: "일식" },
  { name: "우동", category: "일식" },
  { name: "짜장면", category: "중식" },
  { name: "짬뽕", category: "중식" },
  { name: "탕수육", category: "중식" },
  { name: "샐러드", category: "샐러드" },
  { name: "치킨 샐러드", category: "샐러드" },
  { name: "닭가슴살 도시락", category: "다이어트식" },
  { name: "곤약볶음", category: "다이어트식" },
  { name: "프로틴 쉐이크", category: "다이어트식" },
  { name: "편의점 도시락", category: "편의점식" },
  { name: "삼각김밥", category: "편의점식" },
  { name: "컵라면", category: "편의점식" },
];
