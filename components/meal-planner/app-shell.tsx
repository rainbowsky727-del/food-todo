"use client";

import { useState, useEffect } from "react";
import { LayoutDashboard, Calendar, ShoppingCart, Settings } from "lucide-react";
import { cn } from "@/lib/utils";
import { WeekData, DayData } from "@/lib/types";
import {
  loadData,
  formatDate,
  getWeekStart,
  getWeekDates,
} from "@/lib/store";
import { Dashboard } from "./dashboard";
import { WeeklyView } from "./weekly-view";
import { ShoppingList } from "./shopping-list";
import { SettingsView } from "./settings-view";

type Tab = "dashboard" | "weekly" | "shopping" | "settings";

const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: "dashboard", label: "대시보드", icon: <LayoutDashboard className="h-5 w-5" /> },
  { id: "weekly", label: "주간 식단", icon: <Calendar className="h-5 w-5" /> },
  { id: "shopping", label: "장보기", icon: <ShoppingCart className="h-5 w-5" /> },
  { id: "settings", label: "설정", icon: <Settings className="h-5 w-5" /> },
];

export function AppShell() {
  const [activeTab, setActiveTab] = useState<Tab>("dashboard");
  const [data, setData] = useState<WeekData | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>(() =>
    formatDate(new Date())
  );

  useEffect(() => {
    setData(loadData());
  }, []);

  const getTodayData = (): DayData | undefined => {
    const today = formatDate(new Date());
    return data?.days.find((d) => d.date === today);
  };

  const getSelectedDayData = (): DayData | undefined => {
    return data?.days.find((d) => d.date === selectedDate);
  };

  const weekDates = getWeekDates(getWeekStart());

  if (!data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-muted-foreground">로딩 중...</div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-secondary/30">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-border bg-background px-4 py-3">
        <h1 className="text-lg font-semibold text-foreground">식단 플래너</h1>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-auto p-4 pb-24">
        {activeTab === "dashboard" && (
          <Dashboard
            data={data}
            setData={setData}
            todayData={getTodayData()}
            onNavigateToWeekly={() => setActiveTab("weekly")}
          />
        )}
        {activeTab === "weekly" && (
          <WeeklyView
            data={data}
            setData={setData}
            weekDates={weekDates}
            selectedDate={selectedDate}
            setSelectedDate={setSelectedDate}
            selectedDayData={getSelectedDayData()}
          />
        )}
        {activeTab === "shopping" && <ShoppingList data={data} />}
        {activeTab === "settings" && (
          <SettingsView data={data} setData={setData} />
        )}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 border-t border-border bg-background">
        <div className="flex items-center justify-around">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex flex-1 flex-col items-center gap-1 py-3 transition-colors",
                activeTab === tab.id
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {tab.icon}
              <span className="text-xs font-medium">{tab.label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
