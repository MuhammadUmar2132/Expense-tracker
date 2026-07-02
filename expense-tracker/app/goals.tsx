import { useCallback, useState } from "react";
import { View, Text, ScrollView, TextInput, ActivityIndicator, Modal } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";
import BottomNav from "@/components/BottomNav";
import { colors } from "@/lib/theme";
import { formatRs } from "@/lib/format";
import { goalsApi, Goal, ApiError } from "@/lib/api";
import { notify } from "@/lib/alert";
import PressableScale from "@/components/PressableScale";

const cardShadow = { shadowColor: "#1D1B31", shadowOpacity: 0.04, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 1 };

const iconOptions: { icon: string; color: string; bg: string }[] = [
  { icon: "bicycle", color: "#5B8DEF", bg: "#E8EFFD" },
  { icon: "airplane", color: "#22C066", bg: "#E4F9EC" },
  { icon: "phone-portrait", color: "#8A7FFF", bg: "#EDEBFF" },
  { icon: "home", color: "#FF6B6B", bg: "#FFE9E9" },
  { icon: "gift", color: "#FF6FA5", bg: "#FFE9F2" },
  { icon: "car", color: "#FFB648", bg: "#FFF3E1" },
];

export default function Goals() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [target, setTarget] = useState("");
  const [saved, setSaved] = useState("");
  const [selectedIcon, setSelectedIcon] = useState(iconOptions[0]);
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    goalsApi
      .list()
      .then((res) => setGoals(res.goals))
      .catch((err) => console.warn("Failed to load goals", err))
      .finally(() => setLoading(false));
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const resetForm = () => {
    setTitle("");
    setTarget("");
    setSaved("");
    setSelectedIcon(iconOptions[0]);
  };

  const onCreate = async () => {
    const targetAmount = Number(target);
    if (!title.trim() || !targetAmount || targetAmount <= 0) {
      notify("Missing details", "Please enter a title and a valid target amount.");
      return;
    }
    setSaving(true);
    try {
      await goalsApi.create({
        title: title.trim(),
        target: targetAmount,
        saved: Number(saved) || 0,
        icon: selectedIcon.icon,
        color: selectedIcon.color,
        bg: selectedIcon.bg,
      });
      setModalOpen(false);
      resetForm();
      load();
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Something went wrong";
      notify("Could not create goal", message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-bg" edges={["top"]}>
      <View className="flex-row items-center justify-between px-5 py-3">
        <Text className="text-lg font-bold text-ink">Goals</Text>
        <PressableScale
          onPress={() => setModalOpen(true)}
          scaleTo={0.85}
          className="h-9 w-9 rounded-full bg-primary items-center justify-center"
          style={{ shadowColor: colors.primary, shadowOpacity: 0.35, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 4 }}
        >
          <Ionicons name="add" size={20} color="#fff" />
        </PressableScale>
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <ScrollView className="flex-1 px-5" contentContainerStyle={{ paddingBottom: 110 }} showsVerticalScrollIndicator={false}>
          {goals.length === 0 ? (
            <View className="items-center py-16">
              <Text className="text-muted text-xs">No goals yet. Tap + to add one.</Text>
            </View>
          ) : (
            <View className="gap-4 mt-1">
              {goals.map((g) => {
                const pct = g.target ? Math.min(100, Math.round((g.saved / g.target) * 100)) : 0;
                return (
                  <View key={g._id} className="bg-card rounded-2xl border border-border p-4 flex-row items-center" style={cardShadow}>
                    <View style={{ backgroundColor: g.bg }} className="h-14 w-14 rounded-full items-center justify-center mr-4">
                      <Ionicons name={g.icon as any} size={24} color={g.color} />
                    </View>
                    <View className="flex-1">
                      <View className="flex-row items-center justify-between">
                        <Text className="text-ink font-bold text-sm">{g.title}</Text>
                        <Text className="text-muted text-xs">{pct}%</Text>
                      </View>
                      <Text className="text-muted text-[11px] mb-2">Target: {formatRs(g.target)}</Text>
                      <View className="h-2 bg-border rounded-full overflow-hidden">
                        <View style={{ width: `${pct}%`, backgroundColor: g.color }} className="h-full rounded-full" />
                      </View>
                      <Text className="text-subink text-[11px] mt-1">
                        {formatRs(g.saved)} / {formatRs(g.target)}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </ScrollView>
      )}

      <Modal visible={modalOpen} animationType="slide" transparent onRequestClose={() => setModalOpen(false)}>
        <View className="flex-1 justify-end bg-black/40">
          <View className="bg-card rounded-t-3xl p-5">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-ink font-bold text-base">New Goal</Text>
              <PressableScale onPress={() => setModalOpen(false)} scaleTo={0.85} hitSlop={8}>
                <Ionicons name="close" size={22} color={colors.ink} />
              </PressableScale>
            </View>

            <View className="flex-row flex-wrap gap-3 mb-4">
              {iconOptions.map((opt) => {
                const selected = selectedIcon.icon === opt.icon;
                return (
                  <PressableScale
                    key={opt.icon}
                    onPress={() => setSelectedIcon(opt)}
                    scaleTo={0.88}
                    style={{
                      backgroundColor: selected ? opt.color : opt.bg,
                      borderColor: selected ? opt.color : "transparent",
                      ...(selected ? { shadowColor: opt.color, shadowOpacity: 0.4, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 4 } : null),
                    }}
                    className="h-12 w-12 rounded-2xl items-center justify-center border-2"
                  >
                    <Ionicons name={opt.icon as any} size={20} color={selected ? "#fff" : opt.color} />
                  </PressableScale>
                );
              })}
            </View>

            <Text className="text-muted text-xs mb-1">Goal Title</Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="e.g. New Laptop"
              placeholderTextColor={colors.muted}
              className="bg-bg rounded-xl border border-border px-3 py-2.5 text-ink text-sm mb-3"
            />

            <Text className="text-muted text-xs mb-1">Target Amount (Rs.)</Text>
            <TextInput
              value={target}
              onChangeText={setTarget}
              keyboardType="numeric"
              placeholder="0"
              placeholderTextColor={colors.muted}
              className="bg-bg rounded-xl border border-border px-3 py-2.5 text-ink text-sm mb-3"
            />

            <Text className="text-muted text-xs mb-1">Already Saved (Optional)</Text>
            <TextInput
              value={saved}
              onChangeText={setSaved}
              keyboardType="numeric"
              placeholder="0"
              placeholderTextColor={colors.muted}
              className="bg-bg rounded-xl border border-border px-3 py-2.5 text-ink text-sm mb-4"
            />

            <PressableScale
              onPress={onCreate}
              disabled={saving}
              className="bg-primary rounded-2xl py-3.5 items-center mb-4"
              style={{ shadowColor: colors.primary, shadowOpacity: 0.3, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 4 }}
            >
              <Text className="text-white font-bold text-sm">{saving ? "Saving..." : "Create Goal"}</Text>
            </PressableScale>
          </View>
        </View>
      </Modal>

      <BottomNav active="budget" />
    </SafeAreaView>
  );
}
