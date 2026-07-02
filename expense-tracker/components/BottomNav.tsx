import { View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { colors } from "@/lib/theme";
import PressableScale from "./PressableScale";

export type NavTab = "home" | "stats" | "budget" | "profile";

const items: { key: NavTab; icon: keyof typeof Ionicons.glyphMap; activeIcon: keyof typeof Ionicons.glyphMap; route: string }[] = [
  { key: "home", icon: "home-outline", activeIcon: "home", route: "/" },
  { key: "stats", icon: "stats-chart-outline", activeIcon: "stats-chart", route: "/stats" },
  { key: "budget", icon: "wallet-outline", activeIcon: "wallet", route: "/budget" },
  { key: "profile", icon: "person-outline", activeIcon: "person", route: "/profile" },
];

export default function BottomNav({ active }: { active: NavTab }) {
  const router = useRouter();

  return (
    <View
      className="absolute bottom-0 left-0 right-0 flex-row items-center justify-between bg-white px-6 pb-7 pt-3 border-t border-border"
      style={{ shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 12, shadowOffset: { width: 0, height: -4 }, elevation: 8 }}
    >
      {items.slice(0, 2).map((item) => (
        <NavItem key={item.key} item={item} active={active === item.key} onPress={() => router.push(item.route as any)} />
      ))}

      <PressableScale
        onPress={() => router.push("/add-transaction" as any)}
        scaleTo={0.88}
        className="h-14 w-14 -mt-8 items-center justify-center rounded-full bg-primary"
        style={{
          shadowColor: colors.primary,
          shadowOpacity: 0.4,
          shadowRadius: 8,
          shadowOffset: { width: 0, height: 4 },
          elevation: 6,
        }}
      >
        <Ionicons name="add" size={28} color="#fff" />
      </PressableScale>

      {items.slice(2).map((item) => (
        <NavItem key={item.key} item={item} active={active === item.key} onPress={() => router.push(item.route as any)} />
      ))}
    </View>
  );
}

function NavItem({
  item,
  active,
  onPress,
}: {
  item: { icon: keyof typeof Ionicons.glyphMap; activeIcon: keyof typeof Ionicons.glyphMap };
  active: boolean;
  onPress: () => void;
}) {
  return (
    <PressableScale onPress={onPress} scaleTo={0.85} hitSlop={8} className="items-center justify-center px-3 py-1.5 rounded-2xl" style={active ? { backgroundColor: `${colors.primary}14` } : null}>
      <Ionicons name={active ? item.activeIcon : item.icon} size={23} color={active ? colors.primary : colors.muted} />
    </PressableScale>
  );
}
