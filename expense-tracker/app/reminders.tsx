import { useCallback, useState } from "react";
import { View, Text, ScrollView, Pressable, Switch, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useFocusEffect } from "expo-router";
import BottomNav from "@/components/BottomNav";
import { colors } from "@/lib/theme";
import { remindersApi, Reminder } from "@/lib/api";

export default function Reminders() {
  const router = useRouter();
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      setLoading(true);
      remindersApi
        .list()
        .then((res) => {
          if (!cancelled) setReminders(res.reminders);
        })
        .catch((err) => console.warn("Failed to load reminders", err))
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
      return () => {
        cancelled = true;
      };
    }, [])
  );

  const toggle = async (reminder: Reminder) => {
    const nextEnabled = !reminder.enabled;
    setReminders((prev) => prev.map((r) => (r._id === reminder._id ? { ...r, enabled: nextEnabled } : r)));
    try {
      await remindersApi.update(reminder._id, { enabled: nextEnabled });
    } catch (err) {
      console.warn("Failed to update reminder", err);
      setReminders((prev) => prev.map((r) => (r._id === reminder._id ? { ...r, enabled: !nextEnabled } : r)));
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-bg" edges={["top"]}>
      <View className="flex-row items-center justify-between px-5 py-3">
        <Pressable onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.ink} />
        </Pressable>
        <Text className="text-lg font-bold text-ink">Reminders</Text>
        <View style={{ width: 36, height: 36 }} />
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <ScrollView className="flex-1 px-5" contentContainerStyle={{ paddingBottom: 110 }} showsVerticalScrollIndicator={false}>
          <View className="gap-3 mt-1">
            {reminders.map((r) => (
              <View key={r._id} className="bg-card rounded-2xl border border-border p-4 flex-row items-center">
                <View className="h-11 w-11 rounded-full bg-primary/10 items-center justify-center mr-3">
                  <Ionicons name={r.icon as any} size={20} color={colors.primary} />
                </View>
                <View className="flex-1">
                  <Text className="text-ink font-semibold text-sm">{r.title}</Text>
                  <Text className="text-muted text-xs mt-0.5">{r.subtitle}</Text>
                </View>
                <Switch
                  value={r.enabled}
                  onValueChange={() => toggle(r)}
                  trackColor={{ false: colors.border, true: colors.primary }}
                  thumbColor="#fff"
                />
              </View>
            ))}
          </View>
        </ScrollView>
      )}

      <BottomNav active="profile" />
    </SafeAreaView>
  );
}
