import { View, Text } from "react-native";
import Svg, { Polyline, Circle } from "react-native-svg";

type Series = { data: number[]; color: string };

export default function LineChart({
  series,
  labels,
  width = 300,
  height = 130,
  maxValue,
}: {
  series: Series[];
  labels: string[];
  width?: number;
  height?: number;
  maxValue?: number;
}) {
  const max = maxValue ?? Math.max(...series.flatMap((s) => s.data)) * 1.1;
  const padding = 4;
  const usableH = height - padding * 2;
  const step = width / (labels.length - 1);

  const toPoints = (data: number[]) =>
    data
      .map((v, i) => `${i * step},${padding + usableH - (v / max) * usableH}`)
      .join(" ");

  return (
    <View>
      <Svg width={width} height={height}>
        {series.map((s, i) => (
          <Polyline
            key={i}
            points={toPoints(s.data)}
            fill="none"
            stroke={s.color}
            strokeWidth={2.5}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        ))}
        {series.map((s, si) =>
          s.data.map((v, i) => (
            <Circle
              key={`${si}-${i}`}
              cx={i * step}
              cy={padding + usableH - (v / max) * usableH}
              r={3}
              fill={s.color}
            />
          ))
        )}
      </Svg>
      <View className="flex-row justify-between mt-1">
        {labels.map((l) => (
          <Text key={l} className="text-[10px] text-muted">
            {l}
          </Text>
        ))}
      </View>
    </View>
  );
}
