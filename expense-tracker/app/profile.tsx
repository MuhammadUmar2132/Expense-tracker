import { useCallback, useState } from "react";
import { View, Text, ScrollView, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter, useFocusEffect } from "expo-router";
import BottomNav from "@/components/BottomNav";
import { colors } from "@/lib/theme";
import { formatRs } from "@/lib/format";
import { statsApi } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { confirm } from "@/lib/alert";
import PressableScale from "@/components/PressableScale";

const cardShadow = { shadowColor: "#1D1B31", shadowOpacity: 0.04, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 1 };
const gradientShadow = { shadowColor: colors.primary, shadowOpacity: 0.3, shadowRadius: 16, shadowOffset: { width: 0, height: 8 }, elevation: 8 };

const menu: { label: string; icon: keyof typeof Ionicons.glyphMap; route?: string; value?: string }[] = [
  { label: "Personal Information", icon: "person-outline" },
  { label: "Payment Methods", icon: "card-outline" },
  { label: "Categories", icon: "grid-outline" },
  { label: "Reminders", icon: "notifications-outline", route: "/reminders" },
  { label: "Backup & Restore", icon: "cloud-upload-outline" },
];

export default function Profile() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [balance, setBalance] = useState<number | null>(null);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      statsApi
        .summary()
        .then((res) => {
          if (!cancelled) setBalance(res.totalBalance);
        })
        .catch((err) => console.warn("Failed to load balance", err));
      return () => {
        cancelled = true;
      };
    }, [])
  );

  const onLogout = () => {
    confirm("Log Out", "Are you sure you want to log out?", () => logout());
  };

  return (
    <SafeAreaView className="flex-1 bg-bg" edges={["top"]}>
      <View className="flex-row items-center justify-between px-5 py-3">
        <Text className="text-lg font-bold text-ink">Profile</Text>
        <Ionicons name="settings-outline" size={22} color={colors.ink} />
      </View>

      <ScrollView className="flex-1 px-5" contentContainerStyle={{ paddingBottom: 110 }} showsVerticalScrollIndicator={false}>
        <View className="flex-row items-center mt-1 mb-4">
          <View className="h-16 w-16 rounded-full bg-primary/20 items-center justify-center mr-4">
            <Ionicons name="person" size={30} color={colors.primary} />
          </View>
          <View>
            <Text className="text-ink font-bold text-base">{user?.name}</Text>
            <Text className="text-muted text-xs">{user?.email}</Text>
          </View>
        </View>

        <LinearGradient
          colors={[colors.primaryLight, colors.primary, colors.primaryDark]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ borderRadius: 24, padding: 20, ...gradientShadow }}
        >
          <Text className="text-white/80 text-sm">Account Overview</Text>
          <Text className="text-white text-2xl font-extrabold mt-1">Total Balance</Text>
          {balance === null ? (
            <ActivityIndicator color="#fff" style={{ alignSelf: "flex-start", marginTop: 4 }} />
          ) : (
            <Text className="text-white text-2xl font-extrabold">{formatRs(balance)}</Text>
          )}
        </LinearGradient>

        <View className="bg-card rounded-2xl border border-border mt-5" style={cardShadow}>
          {menu.map((item, i) => (
            <PressableScale
              key={item.label}
              onPress={() => item.route && router.push(item.route as any)}
              scaleTo={0.98}
              className={`flex-row items-center p-4 ${i !== menu.length - 1 ? "border-b border-border" : ""}`}
            >
              <Ionicons name={item.icon} size={20} color={colors.subink} />
              <Text className="text-ink text-sm flex-1 ml-3">{item.label}</Text>
              {item.value && <Text className="text-muted text-xs mr-2">{item.value}</Text>}
              <Ionicons name="chevron-forward" size={16} color={colors.muted} />
            </PressableScale>
          ))}
        </View>

        <PressableScale onPress={onLogout} scaleTo={0.98} className="bg-card rounded-2xl border border-border mt-4 p-4 flex-row items-center justify-center" style={cardShadow}>
          <Ionicons name="log-out-outline" size={18} color={colors.expense} />
          <Text className="text-expense font-semibold text-sm ml-2">Log Out</Text>
        </PressableScale>
      </ScrollView>

      <BottomNav active="profile" />
    </SafeAreaView>
  );
}
