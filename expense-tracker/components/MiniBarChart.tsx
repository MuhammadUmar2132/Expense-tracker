import { View } from "react-native";

export default function MiniBarChart({
  values,
  color = "#FF6B6B",
  height = 90,
}: {
  values: number[];
  color?: string;
  height?: number;
}) {
  const max = Math.max(...values);
  return (
    <View style={{ height, flexDirection: "row", alignItems: "flex-end", gap: 4 }}>
      {values.map((v, i) => (
        <View
          key={i}
          style={{
            flex: 1,
            height: Math.max(6, (v / max) * height),
            backgroundColor: color,
            borderRadius: 4,
            opacity: 0.5 + (v / max) * 0.5,
          }}
        />
      ))}
    </View>
  );
}
