import { View } from "react-native";
import Svg, { Circle } from "react-native-svg";

type Segment = { percent: number; color: string };

export default function DonutChart({
  segments,
  size = 140,
  strokeWidth = 18,
  children,
}: {
  segments: Segment[];
  size?: number;
  strokeWidth?: number;
  children?: React.ReactNode;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  let offsetAcc = 0;

  return (
    <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      <Svg width={size} height={size} style={{ position: "absolute", transform: [{ rotateZ: "-90deg" }] }}>
        {segments.map((seg, i) => {
          const dash = (seg.percent / 100) * circumference;
          const dashArray = `${dash} ${circumference - dash}`;
          const dashOffset = -((offsetAcc / 100) * circumference);
          offsetAcc += seg.percent;
          return (
            <Circle
              key={i}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke={seg.color}
              strokeWidth={strokeWidth}
              strokeDasharray={dashArray}
              strokeDashoffset={dashOffset}
              strokeLinecap="round"
              fill="transparent"
            />
          );
        })}
      </Svg>
      <View style={{ alignItems: "center", justifyContent: "center" }}>{children}</View>
    </View>
  );
}
