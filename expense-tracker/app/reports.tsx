import { useCallback, useState } from "react";
import { View, Text, ScrollView, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useFocusEffect } from "expo-router";
import BottomNav from "@/components/BottomNav";
import LineChart from "@/components/LineChart";
import { colors, categoryMeta, CategoryKey } from "@/lib/theme";
import { formatRs } from "@/lib/format";
import { statsApi, StatsSummary, WeeklySeries, TopExpenses } from "@/lib/api";
import PressableScale from "@/components/PressableScale";

const cardShadow = { shadowColor: "#1D1B31", shadowOpacity: 0.04, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 1 };

export default function Reports() {
  const router = useRouter();
  const [summary, setSummary] = useState<StatsSummary | null>(null);
  const [weekly, setWeekly] = useState<WeeklySeries | null>(null);
  const [topExpenses, setTopExpenses] = useState<TopExpenses | null>(null);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      setLoading(true);
      Promise.all([statsApi.summary(), statsApi.weekly(), statsApi.topExpenses(undefined, 4)])
        .then(([s, w, t]) => {
          if (cancelled) return;
          setSummary(s);
          setWeekly(w);
          setTopExpenses(t);
        })
        .catch((err) => console.warn("Failed to load reports", err))
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
      return () => {
        cancelled = true;
      };
    }, [])
  );

  if (loading || !summary || !weekly || !topExpenses) {
    return (
      <SafeAreaView className="flex-1 bg-bg items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    );
  }

  const hasWeeklyData = weekly.labels.length > 1;

  return (
    <SafeAreaView className="flex-1 bg-bg" edges={["top"]}>
      <View className="flex-row items-center justify-between px-5 py-3">
        <PressableScale onPress={() => router.back()} scaleTo={0.85} hitSlop={8}>
          <Ionicons name="arrow-back" size={24} color={colors.ink} />
        </PressableScale>
        <Text className="text-lg font-bold text-ink">Reports</Text>
        <Ionicons name="share-outline" size={22} color={colors.ink} />
      </View>

      <ScrollView className="flex-1 px-5" contentContainerStyle={{ paddingBottom: 110 }} showsVerticalScrollIndicator={false}>
        <View className="flex-row gap-3 mt-1">
          <View className="flex-1 flex-row items-center justify-between bg-card rounded-full border border-border px-4 py-2.5">
            <Text className="text-ink text-xs font-semibold">This Month</Text>
            <Ionicons name="chevron-down" size={14} color={colors.muted} />
          </View>
          <View className="flex-1 flex-row items-center justify-between bg-card rounded-full border border-border px-4 py-2.5">
            <Text className="text-ink text-xs font-semibold">All Categories</Text>
            <Ionicons name="chevron-down" size={14} color={colors.muted} />
          </View>
        </View>

        <View className="bg-card rounded-2xl border border-border p-4 mt-4" style={cardShadow}>
          <Text className="text-ink font-bold text-base mb-3">Summary</Text>
          <View className="flex-row justify-between">
            <View>
              <Text className="text-muted text-[11px]">Total Income</Text>
              <Text className="text-ink font-bold text-sm mt-1">{formatRs(summary.income)}</Text>
            </View>
            <View>
              <Text className="text-muted text-[11px]">Total Expense</Text>
              <Text className="text-expense font-bold text-sm mt-1">{formatRs(summary.expense)}</Text>
            </View>
            <View>
              <Text className="text-muted text-[11px]">Net Savings</Text>
              <Text className="text-income font-bold text-sm mt-1">{formatRs(summary.income - summary.expense)}</Text>
            </View>
          </View>
        </View>

        <View className="bg-card rounded-2xl border border-border p-4 mt-4" style={cardShadow}>
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-ink font-bold text-base">Income vs Expense</Text>
            <View className="flex-row items-center gap-3">
              <View className="flex-row items-center">
                <View className="h-2 w-2 rounded-full bg-income mr-1" />
                <Text className="text-[10px] text-muted">Income</Text>
              </View>
              <View className="flex-row items-center">
                <View className="h-2 w-2 rounded-full bg-expense mr-1" />
                <Text className="text-[10px] text-muted">Expense</Text>
              </View>
            </View>
          </View>
          {hasWeeklyData ? (
            <LineChart
              series={[
                { data: weekly.income, color: colors.income },
                { data: weekly.expense, color: colors.expense },
              ]}
              labels={weekly.labels}
              width={300}
              height={130}
            />
          ) : (
            <Text className="text-muted text-xs py-10 text-center">Not enough data yet this month</Text>
          )}
        </View>

        <Text className="text-ink font-bold text-base mt-5 mb-2">Top Expenses</Text>
        {topExpenses.expenses.length === 0 ? (
          <View className="bg-card rounded-2xl border border-border p-6 items-center">
            <Text className="text-muted text-xs">No expenses yet this month</Text>
          </View>
        ) : (
          <View className="bg-card rounded-2xl border border-border" style={cardShadow}>
            {topExpenses.expenses.map((e, i) => {
              const meta = categoryMeta[e.category as CategoryKey];
              return (
                <PressableScale key={e.category} scaleTo={0.98} className={`flex-row items-center p-4 ${i !== topExpenses.expenses.length - 1 ? "border-b border-border" : ""}`}>
                  <View style={{ backgroundColor: meta.bg }} className="h-10 w-10 rounded-full items-center justify-center mr-3">
                    <Ionicons name={meta.icon as any} size={18} color={meta.color} />
                  </View>
                  <View className="flex-1">
                    <Text className="text-ink font-semibold text-sm">{meta.label}</Text>
                  </View>
                  <Text className="text-ink font-bold text-sm mr-2">
                    {formatRs(e.amount)} ({e.percent}%)
                  </Text>
                  <Ionicons name="chevron-forward" size={16} color={colors.muted} />
                </PressableScale>
              );
            })}
          </View>
        )}
      </ScrollView>

      <BottomNav active="stats" />
    </SafeAreaView>
  );
}
