import { useCallback, useState } from "react";
import { View, Text, ScrollView, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter, useFocusEffect } from "expo-router";
import BottomNav from "@/components/BottomNav";
import DonutChart from "@/components/DonutChart";
import { colors, categoryMeta, CategoryKey } from "@/lib/theme";
import { formatRs } from "@/lib/format";
import { statsApi, transactionsApi, StatsSummary, Breakdown, Transaction } from "@/lib/api";
import PressableScale from "@/components/PressableScale";

const cardShadow = { shadowColor: "#1D1B31", shadowOpacity: 0.05, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 2 };
const gradientShadow = { shadowColor: colors.primary, shadowOpacity: 0.3, shadowRadius: 16, shadowOffset: { width: 0, height: 8 }, elevation: 8 };

export default function Dashboard() {
  const router = useRouter();
  const [summary, setSummary] = useState<StatsSummary | null>(null);
  const [breakdown, setBreakdown] = useState<Breakdown | null>(null);
  const [recent, setRecent] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      (async () => {
        try {
          const [summaryRes, breakdownRes, txRes] = await Promise.all([
            statsApi.summary(),
            statsApi.breakdown(),
            transactionsApi.list({ limit: 3 }),
          ]);
          if (cancelled) return;
          setSummary(summaryRes);
          setBreakdown(breakdownRes);
          setRecent(txRes.transactions);
        } catch (err) {
          console.warn("Failed to load dashboard", err);
        } finally {
          if (!cancelled) setLoading(false);
        }
      })();
      return () => {
        cancelled = true;
      };
    }, [])
  );

  if (loading || !summary || !breakdown) {
    return (
      <SafeAreaView className="flex-1 bg-bg items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-bg" edges={["top"]}>
      <ScrollView className="flex-1 px-5" contentContainerStyle={{ paddingBottom: 110 }} showsVerticalScrollIndicator={false}>
        {/* Top bar */}
        <View className="flex-row items-center justify-between py-3">
          <Ionicons name="menu" size={26} color={colors.ink} />
          <Text className="text-lg font-bold text-ink">Dashboard</Text>
          <View>
            <Ionicons name="notifications-outline" size={24} color={colors.ink} />
            <View className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-expense" />
          </View>
        </View>

        {/* Total balance card */}
        <LinearGradient
          colors={[colors.primaryLight, colors.primary, colors.primaryDark]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ borderRadius: 24, padding: 20, marginTop: 8, overflow: "hidden", ...gradientShadow }}
        >
          <View className="flex-row items-center justify-between">
            <Text className="text-white/80 text-sm">Total Balance</Text>
            <Ionicons name="wallet-outline" size={26} color="rgba(255,255,255,0.5)" />
          </View>
          <Text className="text-white text-3xl font-extrabold mt-2">{formatRs(summary.totalBalance)}</Text>
          <View className="flex-row items-center mt-3">
            <View className="flex-row items-center bg-white/15 rounded-full px-2 py-1">
              <Text className="text-white text-xs">This Month </Text>
              <Ionicons name="chevron-down" size={12} color="#fff" />
            </View>
            <View className="flex-row items-center ml-2">
              <Ionicons name={summary.incomeChangePct >= 0 ? "arrow-up" : "arrow-down"} size={12} color="#B9F6CA" />
              <Text className="text-[#B9F6CA] text-xs ml-0.5">{Math.abs(summary.incomeChangePct)}% vs last month</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Income / Expense */}
        <View className="flex-row mt-4 gap-3">
          <View className="flex-1 bg-card rounded-2xl p-4 flex-row items-center border border-border" style={cardShadow}>
            <View className="h-10 w-10 rounded-full bg-[#E4F9EC] items-center justify-center mr-3">
              <Ionicons name="arrow-down" size={18} color={colors.income} />
            </View>
            <View>
              <Text className="text-muted text-xs">Income</Text>
              <Text className="text-ink font-bold text-base">{formatRs(summary.income)}</Text>
            </View>
          </View>
          <View className="flex-1 bg-card rounded-2xl p-4 flex-row items-center border border-border" style={cardShadow}>
            <View className="h-10 w-10 rounded-full bg-[#FFE9E9] items-center justify-center mr-3">
              <Ionicons name="arrow-up" size={18} color={colors.expense} />
            </View>
            <View>
              <Text className="text-muted text-xs">Expense</Text>
              <Text className="text-ink font-bold text-base">{formatRs(summary.expense)}</Text>
            </View>
          </View>
        </View>

        {/* Overview */}
        <View className="bg-card rounded-2xl p-4 mt-4 border border-border" style={cardShadow}>
          <View className="flex-row items-center justify-between mb-2">
            <Text className="text-ink font-bold text-base">Overview</Text>
            <View className="flex-row items-center">
              <Text className="text-muted text-xs">This Month </Text>
              <Ionicons name="chevron-down" size={12} color={colors.muted} />
            </View>
          </View>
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
                <Text className="text-muted text-[10px]">Total Expense</Text>
              </DonutChart>
              <View className="flex-1 ml-4">
                {breakdown.categories.map((c) => (
                  <View key={c.category} className="flex-row items-center justify-between mb-2">
                    <View className="flex-row items-center">
                      <View style={{ backgroundColor: categoryMeta[c.category as CategoryKey].color }} className="h-2.5 w-2.5 rounded-full mr-2" />
                      <Text className="text-subink text-xs">{categoryMeta[c.category as CategoryKey].label}</Text>
                    </View>
                    <Text className="text-ink text-xs font-semibold">{c.percent}%</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </View>

        {/* Recent transactions */}
        <View className="mt-5">
          <View className="flex-row items-center justify-between mb-2">
            <Text className="text-ink font-bold text-base">Recent Transactions</Text>
            <PressableScale onPress={() => router.push("/transactions" as any)} scaleTo={0.9} hitSlop={8}>
              <Text className="text-primary text-xs font-semibold">See All</Text>
            </PressableScale>
          </View>
          {recent.length === 0 ? (
            <View className="bg-card rounded-2xl border border-border p-6 items-center">
              <Text className="text-muted text-xs">No transactions yet. Tap + to add one.</Text>
            </View>
          ) : (
            <View className="bg-card rounded-2xl border border-border" style={cardShadow}>
              {recent.map((t, i) => {
                const meta = categoryMeta[t.category as CategoryKey];
                const date = new Date(t.date);
                return (
                  <View key={t._id} className={`flex-row items-center p-4 ${i !== recent.length - 1 ? "border-b border-border" : ""}`}>
                    <View style={{ backgroundColor: meta.bg }} className="h-10 w-10 rounded-full items-center justify-center mr-3">
                      <Ionicons name={meta.icon as any} size={18} color={meta.color} />
                    </View>
                    <View className="flex-1">
                      <Text className="text-ink font-semibold text-sm">{meta.label}</Text>
                      <Text className="text-muted text-xs">
                        {date.toLocaleDateString()} · {date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </Text>
                    </View>
                    <Text className={`font-bold text-sm ${t.type === "income" ? "text-income" : "text-expense"}`}>
                      {t.type === "income" ? "+ " : "- "}
                      {formatRs(t.amount)}
                    </Text>
                  </View>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>

      <BottomNav active="home" />
    </SafeAreaView>
  );
}
