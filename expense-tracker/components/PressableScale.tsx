import { ReactNode } from "react";
import { Pressable, StyleProp, ViewStyle } from "react-native";

export default function PressableScale({
  children,
  onPress,
  disabled,
  className,
  style,
  hitSlop,
}: {
  children: ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  className?: string;
  style?: StyleProp<ViewStyle>;
  scaleTo?: number;
  hitSlop?: number;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      hitSlop={hitSlop}
      className={`active:opacity-70 active:scale-95 ${className ?? ""}`}
      style={[style, disabled ? { opacity: 0.6 } : null]}
    >
      {children}
    </Pressable>
  );
}
