"use client";

import { useState } from "react";
import { Plus, Check, Pencil, Trash2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import {
  WeekData,
  DayData,
  Meal,
  MealTime,
  MealCategory,
  MEAL_TIMES,
  MEAL_CATEGORIES,
} from "@/lib/types";
import {
  formatDate,
  getDayName,
  isToday,
  addMeal,
  updateMeal,
  deleteMeal,
  toggleMealComplete,
  updateExpense,
  updateMemo,
} from "@/lib/store";

interface WeeklyViewProps {
  data: WeekData;
  setData: (data: WeekData) => void;
  weekDates: Date[];
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  selectedDayData: DayData | undefined;
}

export function WeeklyView({
  data,
  setData,
  weekDates,
  selectedDate,
  setSelectedDate,
  selectedDayData,
}: WeeklyViewProps) {
  return (
    <div className="space-y-4">
      {/* Week Selector */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {weekDates.map((date) => {
          const dateStr = formatDate(date);
          const isSelected = dateStr === selectedDate;
          const today = isToday(date);

          return (
            <button
              key={dateStr}
              onClick={() => setSelectedDate(dateStr)}
              className={cn(
                "flex min-w-[60px] flex-col items-center rounded-xl px-3 py-2 transition-all",
                isSelected
                  ? "bg-primary text-primary-foreground shadow-md"
                  : today
                  ? "bg-accent text-accent-foreground"
                  : "bg-card text-card-foreground hover:bg-secondary"
              )}
            >
              <span className="text-xs font-medium">{getDayName(date)}</span>
              <span className="text-lg font-bold">{date.getDate()}</span>
              {today && !isSelected && (
                <div className="mt-1 h-1 w-1 rounded-full bg-primary" />
              )}
            </button>
          );
        })}
      </div>

      {/* Day Details */}
      <DayDetails
        data={data}
        setData={setData}
        selectedDate={selectedDate}
        dayData={selectedDayData}
      />
    </div>
  );
}

interface DayDetailsProps {
  data: WeekData;
  setData: (data: WeekData) => void;
  selectedDate: string;
  dayData: DayData | undefined;
}

function DayDetails({ data, setData, selectedDate, dayData }: DayDetailsProps) {
  const meals = dayData?.meals || [];
  const expense = dayData?.expense || 0;
  const memo = dayData?.memo || "";

  const getMealsByTime = (time: MealTime) =>
    meals.filter((m) => m.mealTime === time);

  return (
    <div className="space-y-4">
      {/* Expense & Memo */}
      <Card>
        <CardContent className="flex flex-col gap-3 p-4">
          <div className="flex items-center gap-3">
            <span className="min-w-[60px] text-sm text-muted-foreground">
              식비
            </span>
            <div className="flex flex-1 items-center gap-2">
              <Input
                type="number"
                value={expense || ""}
                onChange={(e) => {
                  const value = parseInt(e.target.value) || 0;
                  setData(updateExpense(data, selectedDate, value));
                }}
                placeholder="0"
                className="flex-1"
              />
              <span className="text-sm text-muted-foreground">원</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="min-w-[60px] text-sm text-muted-foreground">
              메모
            </span>
            <Input
              value={memo}
              onChange={(e) => {
                setData(updateMemo(data, selectedDate, e.target.value));
              }}
              placeholder="회식, 야근, 외식 등..."
              className="flex-1"
            />
          </div>
        </CardContent>
      </Card>

      {/* Meals by Time */}
      {MEAL_TIMES.map((time) => (
        <MealTimeCard
          key={time}
          time={time}
          meals={getMealsByTime(time)}
          data={data}
          setData={setData}
          selectedDate={selectedDate}
        />
      ))}
    </div>
  );
}

interface MealTimeCardProps {
  time: MealTime;
  meals: Meal[];
  data: WeekData;
  setData: (data: WeekData) => void;
  selectedDate: string;
}

function MealTimeCard({
  time,
  meals,
  data,
  setData,
  selectedDate,
}: MealTimeCardProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [editingMeal, setEditingMeal] = useState<Meal | null>(null);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between p-4 pb-2">
        <CardTitle className="text-base font-semibold">{time}</CardTitle>
        <Dialog open={isAdding} onOpenChange={setIsAdding}>
          <DialogTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <Plus className="h-4 w-4" />
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>{time} 추가</DialogTitle>
            </DialogHeader>
            <MealForm
              mealTime={time}
              onSubmit={(meal) => {
                setData(addMeal(data, selectedDate, meal));
                setIsAdding(false);
              }}
              onCancel={() => setIsAdding(false)}
            />
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        {meals.length === 0 ? (
          <p className="py-2 text-center text-sm text-muted-foreground">
            등록된 식단이 없습니다
          </p>
        ) : (
          <div className="space-y-2">
            {meals.map((meal) => (
              <div key={meal.id}>
                {editingMeal?.id === meal.id ? (
                  <MealForm
                    mealTime={time}
                    initialData={meal}
                    onSubmit={(updates) => {
                      setData(
                        updateMeal(data, selectedDate, meal.id, updates)
                      );
                      setEditingMeal(null);
                    }}
                    onCancel={() => setEditingMeal(null)}
                    isEditing
                  />
                ) : (
                  <MealItem
                    meal={meal}
                    onToggle={() =>
                      setData(toggleMealComplete(data, selectedDate, meal.id))
                    }
                    onEdit={() => setEditingMeal(meal)}
                    onDelete={() =>
                      setData(deleteMeal(data, selectedDate, meal.id))
                    }
                  />
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

interface MealItemProps {
  meal: Meal;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

function MealItem({ meal, onToggle, onEdit, onDelete }: MealItemProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-lg border border-border p-3 transition-opacity",
        meal.completed && "opacity-50"
      )}
    >
      <button
        onClick={onToggle}
        className={cn(
          "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
          meal.completed
            ? "border-success bg-success text-success-foreground"
            : "border-muted-foreground hover:border-primary"
        )}
      >
        {meal.completed && <Check className="h-3 w-3" />}
      </button>

      <div className="flex-1">
        <p
          className={cn(
            "font-medium",
            meal.completed && "line-through"
          )}
        >
          {meal.name}
        </p>
        <Badge variant="secondary" className="mt-1 text-xs">
          {meal.category}
        </Badge>
      </div>

      <div className="flex gap-1">
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={onEdit}
        >
          <Pencil className="h-3.5 w-3.5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-destructive hover:text-destructive"
          onClick={onDelete}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}

interface MealFormProps {
  mealTime: MealTime;
  initialData?: Meal;
  onSubmit: (meal: { name: string; category: MealCategory; mealTime: MealTime }) => void;
  onCancel: () => void;
  isEditing?: boolean;
}

function MealForm({
  mealTime,
  initialData,
  onSubmit,
  onCancel,
  isEditing,
}: MealFormProps) {
  const [name, setName] = useState(initialData?.name || "");
  const [category, setCategory] = useState<MealCategory | "">(
    initialData?.category || ""
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && category) {
      onSubmit({ name, category, mealTime });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <label className="text-sm font-medium">메뉴명</label>
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="예: 김밥, 샐러드..."
          autoFocus
        />
      </div>
      <div className="space-y-2">
        <label className="text-sm font-medium">카테고리</label>
        <Select
          value={category}
          onValueChange={(value) => setCategory(value as MealCategory)}
        >
          <SelectTrigger>
            <SelectValue placeholder="카테고리 선택" />
          </SelectTrigger>
          <SelectContent>
            {MEAL_CATEGORIES.map((cat) => (
              <SelectItem key={cat} value={cat}>
                {cat}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          취소
        </Button>
        <Button type="submit" disabled={!name || !category}>
          {isEditing ? "수정" : "추가"}
        </Button>
      </div>
    </form>
  );
}
