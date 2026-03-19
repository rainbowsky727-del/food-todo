"use client";

import { DayData, Meal, WeekData, SAMPLE_MEALS } from "./types";

const STORAGE_KEY = "meal-planner-data";

// Get Monday of the current week
export function getWeekStart(date: Date = new Date()): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function formatDate(date: Date): string {
  return date.toISOString().split("T")[0];
}

export function parseDate(dateStr: string): Date {
  return new Date(dateStr + "T00:00:00");
}

export function getWeekDates(startDate: Date): Date[] {
  const dates: Date[] = [];
  for (let i = 0; i < 5; i++) {
    const d = new Date(startDate);
    d.setDate(startDate.getDate() + i);
    dates.push(d);
  }
  return dates;
}

export function getDayName(date: Date): string {
  const days = ["일", "월", "화", "수", "목", "금", "토"];
  return days[date.getDay()];
}

export function isToday(date: Date): boolean {
  const today = new Date();
  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  );
}

function generateId(): string {
  return Math.random().toString(36).substring(2, 9);
}

function createEmptyDayData(date: string): DayData {
  return {
    date,
    meals: [],
    expense: 0,
    memo: "",
  };
}

function generateSampleData(): WeekData {
  const startDate = getWeekStart();
  const dates = getWeekDates(startDate);

  const sampleMealsData: { [key: number]: Meal[] } = {
    0: [
      { id: generateId(), name: "토스트", category: "양식", mealTime: "아침", completed: true },
      { id: generateId(), name: "제육덮밥", category: "한식", mealTime: "점심", completed: true },
      { id: generateId(), name: "샐러드", category: "샐러드", mealTime: "저녁", completed: false },
    ],
    1: [
      { id: generateId(), name: "샌드위치", category: "양식", mealTime: "아침", completed: false },
      { id: generateId(), name: "짜장면", category: "중식", mealTime: "점심", completed: false },
      { id: generateId(), name: "순두부찌개", category: "한식", mealTime: "저녁", completed: false },
    ],
    2: [
      { id: generateId(), name: "삼각김밥", category: "편의점식", mealTime: "아침", completed: false },
      { id: generateId(), name: "비빔밥", category: "한식", mealTime: "점심", completed: false },
      { id: generateId(), name: "파스타", category: "양식", mealTime: "저녁", completed: false },
      { id: generateId(), name: "요거트", category: "다이어트식", mealTime: "간식", completed: false },
    ],
    3: [
      { id: generateId(), name: "시리얼", category: "양식", mealTime: "아침", completed: false },
      { id: generateId(), name: "라멘", category: "일식", mealTime: "점심", completed: false },
      { id: generateId(), name: "불고기", category: "한식", mealTime: "저녁", completed: false },
    ],
    4: [
      { id: generateId(), name: "토스트", category: "양식", mealTime: "아침", completed: false },
      { id: generateId(), name: "돈카츠", category: "일식", mealTime: "점심", completed: false },
      { id: generateId(), name: "치킨 샐러드", category: "샐러드", mealTime: "저녁", completed: false },
    ],
  };

  const sampleExpenses = [8500, 12000, 15000, 9500, 18000];
  const sampleMemos = ["", "팀 점심", "", "야근 예정", "회식"];

  const days: DayData[] = dates.map((date, index) => ({
    date: formatDate(date),
    meals: sampleMealsData[index] || [],
    expense: sampleExpenses[index] || 0,
    memo: sampleMemos[index] || "",
  }));

  return {
    startDate: formatDate(startDate),
    days,
  };
}

export function loadData(): WeekData {
  if (typeof window === "undefined") {
    return generateSampleData();
  }

  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      const data = JSON.parse(stored) as WeekData;
      const currentWeekStart = formatDate(getWeekStart());
      
      // If stored data is from a different week, generate new sample data
      if (data.startDate !== currentWeekStart) {
        const newData = generateSampleData();
        saveData(newData);
        return newData;
      }
      
      return data;
    } catch {
      return generateSampleData();
    }
  }

  const data = generateSampleData();
  saveData(data);
  return data;
}

export function saveData(data: WeekData): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function addMeal(
  data: WeekData,
  date: string,
  meal: Omit<Meal, "id" | "completed">
): WeekData {
  const newData = { ...data };
  const dayIndex = newData.days.findIndex((d) => d.date === date);

  if (dayIndex === -1) {
    newData.days.push({
      ...createEmptyDayData(date),
      meals: [{ ...meal, id: generateId(), completed: false }],
    });
  } else {
    newData.days[dayIndex] = {
      ...newData.days[dayIndex],
      meals: [
        ...newData.days[dayIndex].meals,
        { ...meal, id: generateId(), completed: false },
      ],
    };
  }

  saveData(newData);
  return newData;
}

export function updateMeal(
  data: WeekData,
  date: string,
  mealId: string,
  updates: Partial<Meal>
): WeekData {
  const newData = { ...data };
  const dayIndex = newData.days.findIndex((d) => d.date === date);

  if (dayIndex !== -1) {
    newData.days[dayIndex] = {
      ...newData.days[dayIndex],
      meals: newData.days[dayIndex].meals.map((m) =>
        m.id === mealId ? { ...m, ...updates } : m
      ),
    };
  }

  saveData(newData);
  return newData;
}

export function deleteMeal(
  data: WeekData,
  date: string,
  mealId: string
): WeekData {
  const newData = { ...data };
  const dayIndex = newData.days.findIndex((d) => d.date === date);

  if (dayIndex !== -1) {
    newData.days[dayIndex] = {
      ...newData.days[dayIndex],
      meals: newData.days[dayIndex].meals.filter((m) => m.id !== mealId),
    };
  }

  saveData(newData);
  return newData;
}

export function toggleMealComplete(
  data: WeekData,
  date: string,
  mealId: string
): WeekData {
  const newData = { ...data };
  const dayIndex = newData.days.findIndex((d) => d.date === date);

  if (dayIndex !== -1) {
    newData.days[dayIndex] = {
      ...newData.days[dayIndex],
      meals: newData.days[dayIndex].meals.map((m) =>
        m.id === mealId ? { ...m, completed: !m.completed } : m
      ),
    };
  }

  saveData(newData);
  return newData;
}

export function updateExpense(
  data: WeekData,
  date: string,
  expense: number
): WeekData {
  const newData = { ...data };
  const dayIndex = newData.days.findIndex((d) => d.date === date);

  if (dayIndex === -1) {
    newData.days.push({
      ...createEmptyDayData(date),
      expense,
    });
  } else {
    newData.days[dayIndex] = {
      ...newData.days[dayIndex],
      expense,
    };
  }

  saveData(newData);
  return newData;
}

export function updateMemo(
  data: WeekData,
  date: string,
  memo: string
): WeekData {
  const newData = { ...data };
  const dayIndex = newData.days.findIndex((d) => d.date === date);

  if (dayIndex === -1) {
    newData.days.push({
      ...createEmptyDayData(date),
      memo,
    });
  } else {
    newData.days[dayIndex] = {
      ...newData.days[dayIndex],
      memo,
    };
  }

  saveData(newData);
  return newData;
}

export function getWeeklyTotal(data: WeekData): number {
  return data.days.reduce((sum, day) => sum + day.expense, 0);
}

export function generateShoppingList(data: WeekData): string[] {
  const items = new Set<string>();
  
  data.days.forEach((day) => {
    day.meals.forEach((meal) => {
      if (!meal.completed) {
        items.add(meal.name);
      }
    });
  });

  return Array.from(items).sort();
}

export function resetData(): WeekData {
  const newData = generateSampleData();
  saveData(newData);
  return newData;
}
