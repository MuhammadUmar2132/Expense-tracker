import { useState } from "react";
import { View, Text, ScrollView, Pressable, TextInput } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { colors, categoryMeta, CategoryKey } from "@/lib/theme";
import { transactionsApi, ApiError } from "@/lib/api";
import { notify } from "@/lib/alert";
import PressableScale from "@/components/PressableScale";

const expenseCategories: CategoryKey[] = ["food", "transport", "shopping", "bills", "entertainment", "health", "education", "other"];
const incomeCategories: CategoryKey[] = ["salary", "other"];
const cardShadow = { shadowColor: "#1D1B31", shadowOpacity: 0.04, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 1 };

export default function AddTransaction() {
  const router = useRouter();
  const [type, setType] = useState<"expense" | "income">("expense");
  const [category, setCategory] = useState<CategoryKey>("food");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [method, setMethod] = useState("Cash");
  const [saving, setSaving] = useState(false);

  const cats = type === "expense" ? expenseCategories : incomeCategories;

  const onSave = async () => {
    const numericAmount = Number(amount);
    if (!numericAmount || numericAmount <= 0) {
      notify("Invalid amount", "Please enter a valid amount.");
      return;
    }
    setSaving(true);
    try {
      await transactionsApi.create({ type, category, amount: numericAmount, note, method });
      router.back();
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Something went wrong";
      notify("Could not save transaction", message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-bg" edges={["top"]}>
      <View className="flex-row items-center px-5 py-3">
        <PressableScale onPress={() => router.back()} scaleTo={0.85} hitSlop={8} className="mr-4">
          <Ionicons name="arrow-back" size={24} color={colors.ink} />
        </PressableScale>
        <Text className="text-lg font-bold text-ink">Add Transaction</Text>
      </View>

      <ScrollView className="flex-1 px-5" showsVerticalScrollIndicator={false}>
        {/* Type toggle */}
        <View className="flex-row bg-card rounded-full p-1 border border-border mt-2" style={cardShadow}>
          <PressableScale
            onPress={() => {
              setType("expense");
              setCategory("food");
            }}
            scaleTo={0.97}
            className={`flex-1 items-center py-2.5 rounded-full ${type === "expense" ? "bg-expense" : ""}`}
          >
            <Text className={`font-semibold ${type === "expense" ? "text-white" : "text-muted"}`}>Expense</Text>
          </PressableScale>
          <PressableScale
            onPress={() => {
              setType("income");
              setCategory("salary");
            }}
            scaleTo={0.97}
            className={`flex-1 items-center py-2.5 rounded-full ${type === "income" ? "bg-primary" : ""}`}
          >
            <Text className={`font-semibold ${type === "income" ? "text-white" : "text-muted"}`}>Income</Text>
          </PressableScale>
        </View>

        {/* Category grid */}
        <View className="flex-row flex-wrap justify-between mt-5">
          {cats.map((key) => {
            const meta = categoryMeta[key];
            const selected = category === key;
            return (
              <PressableScale key={key} onPress={() => setCategory(key)} scaleTo={0.9} className="items-center mb-4" style={{ width: "23%" }}>
                <View
                  style={{
                    backgroundColor: selected ? meta.color : meta.bg,
                    borderColor: selected ? meta.color : "transparent",
                    ...(selected
                      ? { shadowColor: meta.color, shadowOpacity: 0.4, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 4 }
                      : null),
                  }}
                  className="h-14 w-14 rounded-2xl items-center justify-center border-2"
                >
                  <Ionicons name={meta.icon as any} size={22} color={selected ? "#fff" : meta.color} />
                </View>
                <Text className="text-[11px] text-subink mt-1.5 text-center">{meta.label}</Text>
              </PressableScale>
            );
          })}
        </View>

        {/* Amount */}
        <View className="bg-card rounded-2xl border border-border p-4 mt-2" style={cardShadow}>
          <Text className="text-muted text-xs mb-1">Amount</Text>
          <View className="flex-row items-center">
            <Text className="text-ink text-base mr-1">Rs.</Text>
            <TextInput
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
              className="text-ink text-base flex-1 font-semibold"
              placeholder="0"
              placeholderTextColor={colors.muted}
            />
          </View>
        </View>

        {/* Date */}
        <View className="bg-card rounded-2xl border border-border p-4 mt-3 flex-row items-center justify-between" style={cardShadow}>
          <Text className="text-muted text-xs">Date</Text>
          <View className="flex-row items-center">
            <Text className="text-ink text-sm mr-2">{new Date().toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" })}</Text>
            <Ionicons name="calendar-outline" size={16} color={colors.muted} />
          </View>
        </View>

        {/* Note */}
        <View className="bg-card rounded-2xl border border-border p-4 mt-3" style={cardShadow}>
          <Text className="text-muted text-xs mb-1">Note (Optional)</Text>
          <TextInput value={note} onChangeText={setNote} className="text-ink text-sm" placeholder="Add a note" placeholderTextColor={colors.muted} />
        </View>

        {/* Payment method */}
        <PressableScale
          onPress={() => setMethod(method === "Cash" ? "Card" : method === "Card" ? "Bank" : "Cash")}
          scaleTo={0.98}
          className="bg-card rounded-2xl border border-border p-4 mt-3 flex-row items-center justify-between mb-6"
          style={cardShadow}
        >
          <Text className="text-muted text-xs">Payment Method</Text>
          <View className="flex-row items-center">
            <Text className="text-ink text-sm mr-2">{method}</Text>
            <Ionicons name="chevron-down" size={16} color={colors.muted} />
          </View>
        </PressableScale>
      </ScrollView>

      <View className="px-5 pb-6 pt-2 bg-bg">
        <PressableScale
          onPress={onSave}
          disabled={saving}
          className="bg-expense rounded-2xl py-4 items-center"
          style={{ shadowColor: colors.expense, shadowOpacity: 0.35, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 6 }}
        >
          <Text className="text-white font-bold text-base">{saving ? "Saving..." : "Save Transaction"}</Text>
        </PressableScale>
      </View>
    </SafeAreaView>
  );
}
