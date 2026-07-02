import { useCallback, useState } from "react";
import { View, Text, ScrollView, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";
import BottomNav from "@/components/BottomNav";
import DonutChart from "@/components/DonutChart";
import MiniBarChart from "@/components/MiniBarChart";
import { colors, categoryMeta, CategoryKey } from "@/lib/theme";
import { formatRs } from "@/lib/format";
import { statsApi, StatsSummary, Breakdown, DailyTrend } from "@/lib/api";
import PressableScale from "@/components/PressableScale";

const cardShadow = { shadowColor: "#1D1B31", shadowOpacity: 0.04, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 1 };

const periods = ["Week", "Month", "Year", "Custom"];

function daysInMonth(date = new Date()) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
}

export default function Statistics() {
  const [period, setPeriod] = useState("Month");
  const [summary, setSummary] = useState<StatsSummary | null>(null);
  const [breakdown, setBreakdown] = useState<Breakdown | null>(null);
  const [dailyTrend, setDailyTrend] = useState<DailyTrend | null>(null);
  const [loading, setLoading] = useState(true);
  const now = new Date();

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      setLoading(true);
      Promise.all([statsApi.summary(), statsApi.breakdown(), statsApi.dailyTrend()])
        .then(([s, b, d]) => {
          if (cancelled) return;
          setSummary(s);
          setBreakdown(b);
          setDailyTrend(d);
        })
        .catch((err) => console.warn("Failed to load stats", err))
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
      return () => {
        cancelled = true;
      };
    }, [])
  );

  if (loading || !summary || !breakdown || !dailyTrend) {
    return (
      <SafeAreaView className="flex-1 bg-bg items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    );
  }

  const total = daysInMonth(now);
  const amountByDay = new Map(dailyTrend.days.map((d) => [Number(d.date.split("-")[2]), d.amount]));
  const trendValues = Array.from({ length: total }, (_, i) => amountByDay.get(i + 1) || 0);
  const hasAnyTrend = trendValues.some((v) => v > 0);

  return (
    <SafeAreaView className="flex-1 bg-bg" edges={["top"]}>
      <ScrollView className="flex-1 px-5" contentContainerStyle={{ paddingBottom: 110 }} showsVerticalScrollIndicator={false}>
        <View className="flex-row items-center justify-between py-3">
          <Ionicons name="menu" size={26} color={colors.ink} />
          <Text className="text-lg font-bold text-ink">Statistics</Text>
          <Ionicons name="ellipsis-vertical" size={22} color={colors.ink} />
        </View>

        {/* Period tabs */}
        <View className="flex-row bg-card rounded-full p-1 border border-border" style={cardShadow}>
          {periods.map((p) => (
            <PressableScale
              key={p}
              onPress={() => setPeriod(p)}
              scaleTo={0.95}
              className={`flex-1 items-center py-2 rounded-full ${period === p ? "bg-primary" : ""}`}
            >
              <Text className={`text-xs font-semibold ${period === p ? "text-white" : "text-muted"}`}>{p}</Text>
            </PressableScale>
          ))}
        </View>

        {/* Month selector */}
        <View className="flex-row items-center justify-between mt-4">
          <Ionicons name="chevron-back" size={20} color={colors.muted} />
          <Text className="text-ink font-semibold">{now.toLocaleDateString(undefined, { month: "long", year: "numeric" })}</Text>
          <Ionicons name="chevron-forward" size={20} color={colors.muted} />
        </View>

        {/* Total expense card */}
        <View className="bg-card rounded-2xl border border-border p-4 mt-4" style={cardShadow}>
          <Text className="text-muted text-xs">Total Expense</Text>
          <Text className="text-ink text-2xl font-extrabold mt-1">{formatRs(summary.expense)}</Text>
          <View className="flex-row items-center mt-1 mb-2">
            <Ionicons name={summary.expenseChangePct >= 0 ? "arrow-up" : "arrow-down"} size={12} color={colors.expense} />
            <Text className="text-expense text-xs ml-0.5">{Math.abs(summary.expenseChangePct)}% vs last month</Text>
          </View>
          {hasAnyTrend ? (
            <MiniBarChart values={trendValues} color={colors.expense} height={50} />
          ) : (
            <Text className="text-muted text-xs py-2">No expenses recorded yet</Text>
          )}
        </View>

        {/* Expense breakdown */}
        <View className="bg-card rounded-2xl border border-border p-4 mt-4" style={cardShadow}>
          <Text className="text-ink font-bold text-base mb-3">Expense Breakdown</Text>
          {breakdown.categories.length === 0 ? (
            <Text className="text-muted text-xs py-6 text-center">No expenses yet this month</Text>
          ) : (
            <View className="flex-row items-center">
              <DonutChart
                segments={breakdown.categories.map((c) => ({ percent: c.percent, color: categoryMeta[c.category as CategoryKey].color }))}
                size={130}
                strokeWidth={16}
              >
                <Text className="text-ink font-extrabold text-base">{formatRs(breakdown.total)}</Text>
                <Text className="text-muted text-[10px]">Total</Text>
              </DonutChart>
              <View className="flex-1 ml-4">
                {breakdown.categories.map((c) => (
                  <View key={c.category} className="flex-row items-center justify-between mb-2">
                    <View className="flex-row items-center">
                      <View style={{ backgroundColor: categoryMeta[c.category as CategoryKey].color }} className="h-2.5 w-2.5 rounded-full mr-2" />
                      <Text className="text-subink text-xs">{categoryMeta[c.category as CategoryKey].label}</Text>
                    </View>
                    <Text className="text-ink text-xs font-semibold">{formatRs(c.amount)}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </View>

        {/* Daily trend */}
        <View className="bg-card rounded-2xl border border-border p-4 mt-4" style={cardShadow}>
          <Text className="text-ink font-bold text-base mb-3">Daily Trend</Text>
          {hasAnyTrend ? (
            <>
              <MiniBarChart values={trendValues} color={colors.expense} height={100} />
              <View className="flex-row justify-between mt-2">
                <Text className="text-[10px] text-muted">1</Text>
                <Text className="text-[10px] text-muted">{total}</Text>
              </View>
            </>
          ) : (
            <Text className="text-muted text-xs py-6 text-center">No expenses yet this month</Text>
          )}
        </View>
      </ScrollView>

      <BottomNav active="stats" />
    </SafeAreaView>
  );
}
