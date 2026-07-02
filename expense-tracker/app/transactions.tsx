import { useCallback, useMemo, useState } from "react";
import { View, Text, ScrollView, TextInput, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useFocusEffect } from "expo-router";
import BottomNav from "@/components/BottomNav";
import { colors, categoryMeta, CategoryKey } from "@/lib/theme";
import { formatRs } from "@/lib/format";
import { transactionsApi, Transaction } from "@/lib/api";
import PressableScale from "@/components/PressableScale";

const cardShadow = { shadowColor: "#1D1B31", shadowOpacity: 0.04, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 1 };

const tabs = ["All", "Expense", "Income"] as const;

export default function Transactions() {
  const router = useRouter();
  const [tab, setTab] = useState<(typeof tabs)[number]>("All");
  const [query, setQuery] = useState("");
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      setLoading(true);
      transactionsApi
        .list()
        .then((res) => {
          if (!cancelled) setTransactions(res.transactions);
        })
        .catch((err) => console.warn("Failed to load transactions", err))
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
      return () => {
        cancelled = true;
      };
    }, [])
  );

  const filtered = useMemo(() => {
    return transactions.filter((t) => {
      const matchesTab = tab === "All" || (tab === "Expense" ? t.type === "expense" : t.type === "income");
      const matchesQuery =
        query.trim() === "" ||
        t.note.toLowerCase().includes(query.toLowerCase()) ||
        categoryMeta[t.category as CategoryKey].label.toLowerCase().includes(query.toLowerCase());
      return matchesTab && matchesQuery;
    });
  }, [tab, query, transactions]);

  const groups = useMemo(() => {
    const map = new Map<string, Transaction[]>();
    filtered.forEach((t) => {
      const label = new Date(t.date).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" });
      if (!map.has(label)) map.set(label, []);
      map.get(label)!.push(t);
    });
    return Array.from(map.entries());
  }, [filtered]);

  return (
    <SafeAreaView className="flex-1 bg-bg" edges={["top"]}>
      <View className="flex-row items-center justify-between px-5 py-3">
        <PressableScale onPress={() => router.back()} scaleTo={0.85} hitSlop={8}>
          <Ionicons name="arrow-back" size={24} color={colors.ink} />
        </PressableScale>
        <Text className="text-lg font-bold text-ink">Transactions</Text>
        <View className="flex-row items-center gap-4">
          <Ionicons name="options-outline" size={22} color={colors.ink} />
          <Ionicons name="search-outline" size={22} color={colors.ink} />
        </View>
      </View>

      <View className="px-5">
        <View className="flex-row items-center bg-card rounded-2xl border border-border px-3 py-2.5" style={cardShadow}>
          <Ionicons name="search" size={16} color={colors.muted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search transactions"
            placeholderTextColor={colors.muted}
            className="ml-2 flex-1 text-sm text-ink"
          />
        </View>

        <View className="flex-row bg-card rounded-full p-1 border border-border mt-3" style={cardShadow}>
          {tabs.map((t) => (
            <PressableScale key={t} onPress={() => setTab(t)} scaleTo={0.95} className={`flex-1 items-center py-2 rounded-full ${tab === t ? "bg-primary" : ""}`}>
              <Text className={`text-xs font-semibold ${tab === t ? "text-white" : "text-muted"}`}>{t}</Text>
            </PressableScale>
          ))}
        </View>
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <ScrollView className="flex-1 px-5 mt-3" contentContainerStyle={{ paddingBottom: 110 }} showsVerticalScrollIndicator={false}>
          {groups.length === 0 && (
            <View className="items-center py-10">
              <Text className="text-muted text-xs">No transactions found</Text>
            </View>
          )}
          {groups.map(([date, items]) => {
            const dayTotal = items.reduce((acc, t) => acc + (t.type === "income" ? t.amount : -t.amount), 0);
            return (
              <View key={date} className="mb-4">
                <View className="flex-row items-center justify-between mb-2">
                  <Text className="text-subink font-semibold text-sm">{date}</Text>
                  <Text className={`text-xs font-semibold ${dayTotal >= 0 ? "text-income" : "text-expense"}`}>
                    {dayTotal >= 0 ? "+ " : "- "}
                    {formatRs(Math.abs(dayTotal))}
                  </Text>
                </View>
                <View className="bg-card rounded-2xl border border-border" style={cardShadow}>
                  {items.map((t, i) => {
                    const meta = categoryMeta[t.category as CategoryKey];
                    const time = new Date(t.date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
                    return (
                      <View key={t._id} className={`flex-row items-center p-4 ${i !== items.length - 1 ? "border-b border-border" : ""}`}>
                        <View style={{ backgroundColor: meta.bg }} className="h-10 w-10 rounded-full items-center justify-center mr-3">
                          <Ionicons name={meta.icon as any} size={18} color={meta.color} />
                        </View>
                        <View className="flex-1">
                          <Text className="text-ink font-semibold text-sm">{meta.label}</Text>
                          <Text className="text-muted text-xs">
                            {t.note || meta.label} · {time}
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
              </View>
            );
          })}
        </ScrollView>
      )}

      <BottomNav active="budget" />
    </SafeAreaView>
  );
}
