"use client";

import { Check, ChevronRight, TrendingUp, Utensils, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { WeekData, DayData, MEAL_TIMES } from "@/lib/types";
import {
  formatDate,
  getWeeklyTotal,
  toggleMealComplete,
  getWeekStart,
  getWeekDates,
  getDayName,
  isToday,
} from "@/lib/store";

interface DashboardProps {
  data: WeekData;
  setData: (data: WeekData) => void;
  todayData: DayData | undefined;
  onNavigateToWeekly: () => void;
}

export function Dashboard({
  data,
  setData,
  todayData,
  onNavigateToWeekly,
}: DashboardProps) {
  const today = new Date();
  const todayStr = formatDate(today);
  const weekTotal = getWeeklyTotal(data);
  
  const completedMeals = todayData?.meals.filter((m) => m.completed).length || 0;
  const totalMeals = todayData?.meals.length || 0;
  const progress = totalMeals > 0 ? (completedMeals / totalMeals) * 100 : 0;

  const weekDates = getWeekDates(getWeekStart());
  const weekProgress = data.days.reduce((acc, day) => {
    const completed = day.meals.filter((m) => m.completed).length;
    const total = day.meals.length;
    return { completed: acc.completed + completed, total: acc.total + total };
  }, { completed: 0, total: 0 });

  return (
    <div className="space-y-4">
      {/* Today Summary Card */}
      <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-background">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">
                {today.getMonth() + 1}월 {today.getDate()}일 {getDayName(today)}요일
              </p>
              <CardTitle className="text-xl">오늘의 식단</CardTitle>
            </div>
            <div className="rounded-full bg-primary/10 p-3">
              <Utensils className="h-6 w-6 text-primary" />
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {todayData?.memo && (
            <Badge variant="secondary" className="mb-2">
              {todayData.memo}
            </Badge>
          )}
          
          {totalMeals === 0 ? (
            <div className="py-4 text-center">
              <p className="text-muted-foreground">등록된 식단이 없습니다</p>
              <Button
                variant="link"
                onClick={onNavigateToWeekly}
                className="mt-2"
              >
                식단 추가하기
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </div>
          ) : (
            <>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">완료</span>
                  <span className="font-medium">
                    {completedMeals} / {totalMeals}
                  </span>
                </div>
                <Progress value={progress} className="h-2" />
              </div>

              <div className="space-y-2">
                {MEAL_TIMES.map((time) => {
                  const meal = todayData?.meals.find((m) => m.mealTime === time);
                  if (!meal) return null;

                  return (
                    <button
                      key={meal.id}
                      onClick={() =>
                        setData(toggleMealComplete(data, todayStr, meal.id))
                      }
                      className={cn(
                        "flex w-full items-center gap-3 rounded-lg border border-border bg-card p-3 text-left transition-all hover:bg-secondary/50",
                        meal.completed && "opacity-60"
                      )}
                    >
                      <div
                        className={cn(
                          "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
                          meal.completed
                            ? "border-success bg-success text-success-foreground"
                            : "border-muted-foreground"
                        )}
                      >
                        {meal.completed && <Check className="h-3 w-3" />}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground">
                            {time}
                          </span>
                          <span
                            className={cn(
                              "font-medium",
                              meal.completed && "line-through"
                            )}
                          >
                            {meal.name}
                          </span>
                        </div>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {meal.category}
                      </Badge>
                    </button>
                  );
                })}
              </div>

              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={onNavigateToWeekly}
              >
                상세 보기
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </>
          )}
        </CardContent>
      </Card>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="rounded-full bg-chart-2/10 p-2">
              <TrendingUp className="h-5 w-5 text-chart-2" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">주간 진행률</p>
              <p className="text-lg font-bold">
                {weekProgress.total > 0
                  ? Math.round((weekProgress.completed / weekProgress.total) * 100)
                  : 0}
                %
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="rounded-full bg-chart-3/10 p-2">
              <Wallet className="h-5 w-5 text-chart-3" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">주간 식비</p>
              <p className="text-lg font-bold">
                {weekTotal.toLocaleString()}원
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Week Overview */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">이번 주 요약</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex justify-between gap-1">
            {weekDates.map((date) => {
              const dateStr = formatDate(date);
              const dayData = data.days.find((d) => d.date === dateStr);
              const completed = dayData?.meals.filter((m) => m.completed).length || 0;
              const total = dayData?.meals.length || 0;
              const dayProgress = total > 0 ? (completed / total) * 100 : 0;
              const today = isToday(date);

              return (
                <div
                  key={dateStr}
                  className={cn(
                    "flex flex-1 flex-col items-center gap-1 rounded-lg p-2",
                    today && "bg-primary/10"
                  )}
                >
                  <span
                    className={cn(
                      "text-xs",
                      today ? "font-semibold text-primary" : "text-muted-foreground"
                    )}
                  >
                    {getDayName(date)}
                  </span>
                  <div className="relative h-16 w-2 overflow-hidden rounded-full bg-secondary">
                    <div
                      className="absolute bottom-0 w-full rounded-full bg-primary transition-all"
                      style={{ height: `${dayProgress}%` }}
                    />
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {completed}/{total}
                  </span>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
