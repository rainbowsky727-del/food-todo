"use client";

import { useState } from "react";
import { Check, Copy, CheckCheck, ShoppingBag } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { WeekData, MealCategory } from "@/lib/types";

interface ShoppingListProps {
  data: WeekData;
}

interface ShoppingItem {
  name: string;
  category: MealCategory;
  count: number;
}

export function ShoppingList({ data }: ShoppingListProps) {
  const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set());
  const [copied, setCopied] = useState(false);

  // Generate shopping list from uncompleted meals
  const shoppingItems: ShoppingItem[] = [];
  const itemCounts = new Map<string, { category: MealCategory; count: number }>();

  data.days.forEach((day) => {
    day.meals.forEach((meal) => {
      if (!meal.completed) {
        const existing = itemCounts.get(meal.name);
        if (existing) {
          existing.count += 1;
        } else {
          itemCounts.set(meal.name, { category: meal.category, count: 1 });
        }
      }
    });
  });

  itemCounts.forEach((value, name) => {
    shoppingItems.push({
      name,
      category: value.category,
      count: value.count,
    });
  });

  // Sort by category then name
  shoppingItems.sort((a, b) => {
    if (a.category !== b.category) {
      return a.category.localeCompare(b.category);
    }
    return a.name.localeCompare(b.name);
  });

  const toggleItem = (name: string) => {
    setCheckedItems((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(name)) {
        newSet.delete(name);
      } else {
        newSet.add(name);
      }
      return newSet;
    });
  };

  const copyToClipboard = async () => {
    const text = shoppingItems
      .filter((item) => !checkedItems.has(item.name))
      .map((item) => `- ${item.name} (${item.count}회)`)
      .join("\n");

    await navigator.clipboard.writeText(text || "장보기 목록이 비어있습니다");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const checkedCount = checkedItems.size;
  const totalCount = shoppingItems.length;

  // Group items by category
  const itemsByCategory = shoppingItems.reduce((acc, item) => {
    if (!acc[item.category]) {
      acc[item.category] = [];
    }
    acc[item.category].push(item);
    return acc;
  }, {} as Record<MealCategory, ShoppingItem[]>);

  return (
    <div className="space-y-4">
      {/* Header Card */}
      <Card>
        <CardContent className="flex items-center justify-between p-4">
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-primary/10 p-2">
              <ShoppingBag className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">이번 주 장보기</p>
              <p className="font-semibold">
                {totalCount === 0 ? (
                  "목록이 비어있습니다"
                ) : (
                  <>
                    {checkedCount} / {totalCount} 완료
                  </>
                )}
              </p>
            </div>
          </div>
          {totalCount > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={copyToClipboard}
              className="gap-2"
            >
              {copied ? (
                <>
                  <CheckCheck className="h-4 w-4" />
                  복사됨
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  복사
                </>
              )}
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Empty State */}
      {totalCount === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <ShoppingBag className="mx-auto h-12 w-12 text-muted-foreground/50" />
            <p className="mt-4 text-muted-foreground">
              이번 주 식단을 완료하셨거나
              <br />
              등록된 식단이 없습니다
            </p>
          </CardContent>
        </Card>
      )}

      {/* Items by Category */}
      {Object.entries(itemsByCategory).map(([category, items]) => (
        <Card key={category}>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Badge variant="secondary">{category}</Badge>
              <span className="text-sm font-normal text-muted-foreground">
                {items.length}개
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {items.map((item) => {
              const isChecked = checkedItems.has(item.name);

              return (
                <button
                  key={item.name}
                  onClick={() => toggleItem(item.name)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-lg border border-border p-3 text-left transition-all hover:bg-secondary/50",
                    isChecked && "bg-secondary/30 opacity-60"
                  )}
                >
                  <div
                    className={cn(
                      "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
                      isChecked
                        ? "border-success bg-success text-success-foreground"
                        : "border-muted-foreground"
                    )}
                  >
                    {isChecked && <Check className="h-3 w-3" />}
                  </div>
                  <span
                    className={cn(
                      "flex-1 font-medium",
                      isChecked && "line-through"
                    )}
                  >
                    {item.name}
                  </span>
                  <Badge variant="outline" className="text-xs">
                    {item.count}회
                  </Badge>
                </button>
              );
            })}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
