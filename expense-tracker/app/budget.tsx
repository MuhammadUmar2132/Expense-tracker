import { useCallback, useState } from "react";
import { View, Text, ScrollView, TextInput, ActivityIndicator, Modal } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect } from "expo-router";
import BottomNav from "@/components/BottomNav";
import { colors, categoryMeta, CategoryKey, categoryOrder } from "@/lib/theme";
import { formatRs } from "@/lib/format";
import { budgetApi, BudgetSummary, ApiError } from "@/lib/api";
import { notify } from "@/lib/alert";
import PressableScale from "@/components/PressableScale";

const cardShadow = { shadowColor: "#1D1B31", shadowOpacity: 0.04, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 1 };
const gradientShadow = { shadowColor: colors.primary, shadowOpacity: 0.3, shadowRadius: 16, shadowOffset: { width: 0, height: 8 }, elevation: 8 };

export default function Budget() {
  const [tab, setTab] = useState<"budget" | "history">("budget");
  const [budget, setBudget] = useState<BudgetSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [editorOpen, setEditorOpen] = useState(false);
  const [overallInput, setOverallInput] = useState("");
  const [categoryInputs, setCategoryInputs] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    budgetApi
      .get()
      .then((res) => {
        setBudget(res);
        setOverallInput(String(res.overallTotal));
        const inputs: Record<string, string> = {};
        categoryOrder.forEach((key) => {
          const existing = res.categories.find((c) => c.category === key);
          inputs[key] = String(existing?.total ?? 0);
        });
        setCategoryInputs(inputs);
      })
      .catch((err) => console.warn("Failed to load budget", err))
      .finally(() => setLoading(false));
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const onSaveBudget = async () => {
    setSaving(true);
    try {
      const categories = categoryOrder
        .map((key) => ({ category: key, total: Number(categoryInputs[key]) || 0 }))
        .filter((c) => c.total > 0);
      await budgetApi.save({ overallTotal: Number(overallInput) || 0, categories });
      setEditorOpen(false);
      load();
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Something went wrong";
      notify("Could not save budget", message);
    } finally {
      setSaving(false);
    }
  };

  if (loading || !budget) {
    return (
      <SafeAreaView className="flex-1 bg-bg items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    );
  }

  const pct = budget.overallTotal ? Math.min(100, Math.round((budget.spent / budget.overallTotal) * 100)) : 0;

  return (
    <SafeAreaView className="flex-1 bg-bg" edges={["top"]}>
      <ScrollView className="flex-1 px-5" contentContainerStyle={{ paddingBottom: 110 }} showsVerticalScrollIndicator={false}>
        <View className="flex-row items-center justify-between py-3">
          <Ionicons name="menu" size={26} color={colors.ink} />
          <Text className="text-lg font-bold text-ink">Budget</Text>
          <View style={{ width: 26 }} />
        </View>

        <View className="flex-row bg-card rounded-full p-1 border border-border" style={cardShadow}>
          <PressableScale onPress={() => setTab("budget")} scaleTo={0.97} className={`flex-1 items-center py-2.5 rounded-full ${tab === "budget" ? "bg-primary" : ""}`}>
            <Text className={`text-xs font-semibold ${tab === "budget" ? "text-white" : "text-muted"}`}>My Budget</Text>
          </PressableScale>
          <PressableScale onPress={() => setTab("history")} scaleTo={0.97} className={`flex-1 items-center py-2.5 rounded-full ${tab === "history" ? "bg-primary" : ""}`}>
            <Text className={`text-xs font-semibold ${tab === "history" ? "text-white" : "text-muted"}`}>Budget History</Text>
          </PressableScale>
        </View>

        <LinearGradient
          colors={[colors.primaryLight, colors.primary, colors.primaryDark]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ borderRadius: 24, padding: 20, marginTop: 16, ...gradientShadow }}
        >
          <View className="flex-row items-center justify-between">
            <Text className="text-white/80 text-sm">Overall Budget</Text>
            <PressableScale onPress={() => setEditorOpen(true)} scaleTo={0.85} hitSlop={8}>
              <Ionicons name="create-outline" size={18} color="rgba(255,255,255,0.85)" />
            </PressableScale>
          </View>
          <Text className="text-white text-2xl font-extrabold mt-1">{formatRs(budget.overallTotal)}</Text>
          <Text className="text-white/70 text-xs mt-0.5">This Month</Text>
          <View className="flex-row items-center justify-between mt-4">
            <View>
              <Text className="text-white/70 text-[11px]">Spent</Text>
              <Text className="text-white font-bold text-sm">{formatRs(budget.spent)}</Text>
            </View>
            <View className="items-end">
              <Text className="text-white/70 text-[11px]">Remaining</Text>
              <Text className="text-white font-bold text-sm">{formatRs(budget.remaining)}</Text>
            </View>
          </View>
          <View className="h-2 bg-white/25 rounded-full mt-3 overflow-hidden">
            <View style={{ width: `${pct}%` }} className="h-full bg-white rounded-full" />
          </View>
          <Text className="text-white/70 text-[11px] mt-1">{pct}%</Text>
        </LinearGradient>

        <Text className="text-ink font-bold text-base mt-5 mb-2">Category Budget</Text>
        {budget.categories.length === 0 ? (
          <View className="bg-card rounded-2xl border border-border p-6 items-center" style={cardShadow}>
            <Text className="text-muted text-xs mb-3">No category budgets set yet</Text>
            <PressableScale onPress={() => setEditorOpen(true)} className="bg-primary rounded-full px-4 py-2">
              <Text className="text-white text-xs font-semibold">Set Budgets</Text>
            </PressableScale>
          </View>
        ) : (
          <View className="gap-3">
            {budget.categories.map((b) => {
              const meta = categoryMeta[b.category as CategoryKey];
              const p = b.total ? Math.min(100, Math.round((b.spent / b.total) * 100)) : 0;
              return (
                <View key={b.category} className="bg-card rounded-2xl border border-border p-4" style={cardShadow}>
                  <View className="flex-row items-center justify-between mb-2">
                    <View className="flex-row items-center">
                      <View style={{ backgroundColor: meta.bg }} className="h-9 w-9 rounded-full items-center justify-center mr-2">
                        <Ionicons name={meta.icon as any} size={16} color={meta.color} />
                      </View>
                      <View>
                        <Text className="text-ink font-semibold text-sm">{meta.label}</Text>
                        <Text className="text-muted text-[11px]">{formatRs(b.total)}</Text>
                      </View>
                    </View>
                    <Text className="text-ink text-xs font-semibold">
                      {formatRs(b.spent)} / {formatRs(b.total)}
                    </Text>
                  </View>
                  <View className="h-2 bg-border rounded-full overflow-hidden">
                    <View style={{ width: `${p}%`, backgroundColor: meta.color }} className="h-full rounded-full" />
                  </View>
                  <Text className="text-muted text-[11px] mt-1 text-right">{p}%</Text>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>

      <Modal visible={editorOpen} animationType="slide" transparent onRequestClose={() => setEditorOpen(false)}>
        <View className="flex-1 justify-end bg-black/40">
          <View className="bg-card rounded-t-3xl p-5 max-h-[80%]">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-ink font-bold text-base">Edit Budget</Text>
              <PressableScale onPress={() => setEditorOpen(false)} scaleTo={0.85} hitSlop={8}>
                <Ionicons name="close" size={22} color={colors.ink} />
              </PressableScale>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text className="text-muted text-xs mb-1">Overall Budget (Rs.)</Text>
              <TextInput
                value={overallInput}
                onChangeText={setOverallInput}
                keyboardType="numeric"
                className="bg-bg rounded-xl border border-border px-3 py-2.5 text-ink text-sm mb-4"
              />
              {categoryOrder.map((key) => {
                const meta = categoryMeta[key];
                return (
                  <View key={key} className="flex-row items-center justify-between mb-3">
                    <View className="flex-row items-center">
                      <View style={{ backgroundColor: meta.bg }} className="h-8 w-8 rounded-full items-center justify-center mr-2">
                        <Ionicons name={meta.icon as any} size={14} color={meta.color} />
                      </View>
                      <Text className="text-ink text-sm">{meta.label}</Text>
                    </View>
                    <TextInput
                      value={categoryInputs[key] ?? "0"}
                      onChangeText={(v) => setCategoryInputs((prev) => ({ ...prev, [key]: v }))}
                      keyboardType="numeric"
                      className="bg-bg rounded-xl border border-border px-3 py-2 text-ink text-sm w-24 text-right"
                    />
                  </View>
                );
              })}
              <PressableScale
                onPress={onSaveBudget}
                disabled={saving}
                className="bg-primary rounded-2xl py-3.5 items-center mt-2 mb-4"
                style={{ shadowColor: colors.primary, shadowOpacity: 0.3, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 4 }}
              >
                <Text className="text-white font-bold text-sm">{saving ? "Saving..." : "Save Budget"}</Text>
              </PressableScale>
            </ScrollView>
          </View>
        </View>
      </Modal>

      <BottomNav active="budget" />
    </SafeAreaView>
  );
}
