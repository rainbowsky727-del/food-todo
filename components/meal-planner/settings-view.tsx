"use client";

import { useState } from "react";
import { RotateCcw, Info, Wallet, Calendar } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { WeekData } from "@/lib/types";
import { resetData, getWeeklyTotal, formatDate, getWeekStart, getWeekDates, getDayName } from "@/lib/store";

interface SettingsViewProps {
  data: WeekData;
  setData: (data: WeekData) => void;
}

export function SettingsView({ data, setData }: SettingsViewProps) {
  const weekTotal = getWeeklyTotal(data);
  const weekDates = getWeekDates(getWeekStart());

  const totalMeals = data.days.reduce((sum, day) => sum + day.meals.length, 0);
  const completedMeals = data.days.reduce(
    (sum, day) => sum + day.meals.filter((m) => m.completed).length,
    0
  );

  const handleReset = () => {
    setData(resetData());
  };

  return (
    <div className="space-y-4">
      {/* App Info */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center gap-2">
            <Info className="h-5 w-5 text-primary" />
            <CardTitle className="text-base">앱 정보</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-semibold">식단 플래너</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              바쁜 직장인을 위한 간편한 주간 식단 관리 앱
            </p>
          </div>
          <div className="rounded-lg bg-secondary/50 p-3 text-sm text-muted-foreground">
            <p>모든 데이터는 브라우저에 로컬 저장됩니다.</p>
            <p className="mt-1">다른 기기에서는 동기화되지 않습니다.</p>
          </div>
        </CardContent>
      </Card>

      {/* Weekly Stats */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            <CardTitle className="text-base">이번 주 통계</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-lg bg-secondary/50 p-3">
              <p className="text-sm text-muted-foreground">등록 식단</p>
              <p className="text-2xl font-bold">{totalMeals}개</p>
            </div>
            <div className="rounded-lg bg-secondary/50 p-3">
              <p className="text-sm text-muted-foreground">완료</p>
              <p className="text-2xl font-bold">{completedMeals}개</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Expense Summary */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center gap-2">
            <Wallet className="h-5 w-5 text-primary" />
            <CardTitle className="text-base">식비 내역</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {weekDates.map((date) => {
            const dateStr = formatDate(date);
            const dayData = data.days.find((d) => d.date === dateStr);
            const expense = dayData?.expense || 0;

            return (
              <div
                key={dateStr}
                className="flex items-center justify-between border-b border-border pb-2 last:border-0 last:pb-0"
              >
                <span className="text-sm">
                  {date.getMonth() + 1}/{date.getDate()} ({getDayName(date)})
                </span>
                <span className="font-medium">
                  {expense > 0 ? `${expense.toLocaleString()}원` : "-"}
                </span>
              </div>
            );
          })}
          <div className="flex items-center justify-between border-t border-border pt-3">
            <span className="font-semibold">주간 합계</span>
            <span className="text-lg font-bold text-primary">
              {weekTotal.toLocaleString()}원
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Data Management */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">데이터 관리</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" className="w-full gap-2">
                <RotateCcw className="h-4 w-4" />
                샘플 데이터로 초기화
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>데이터 초기화</AlertDialogTitle>
                <AlertDialogDescription>
                  모든 데이터가 삭제되고 샘플 데이터로 초기화됩니다.
                  <br />이 작업은 되돌릴 수 없습니다.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>취소</AlertDialogCancel>
                <AlertDialogAction onClick={handleReset}>
                  초기화
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          <p className="text-center text-xs text-muted-foreground">
            버전 1.0.0
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
