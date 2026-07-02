import { useState } from "react";
import { View, Text, TextInput, KeyboardAvoidingView, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { colors } from "@/lib/theme";
import { useAuth } from "@/lib/auth-context";
import { ApiError } from "@/lib/api";
import { notify } from "@/lib/alert";
import PressableScale from "@/components/PressableScale";

export default function Register() {
  const router = useRouter();
  const { register } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    if (!name || !email || !password) {
      notify("Missing fields", "Please fill in all fields.");
      return;
    }
    if (password.length < 6) {
      notify("Weak password", "Password must be at least 6 characters.");
      return;
    }
    setLoading(true);
    try {
      await register(name.trim(), email.trim(), password);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Something went wrong";
      notify("Sign up failed", message);
    } finally {
      setLoading(false);
    }
  };

  const fieldShadow = { shadowColor: "#1D1B31", shadowOpacity: 0.04, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 1 };

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} className="flex-1">
        <View className="flex-1 px-6 justify-center">
          <View className="items-center mb-8">
            <LinearGradient
              colors={[colors.primaryLight, colors.primary, colors.primaryDark]}
              style={{
                height: 68,
                width: 68,
                borderRadius: 22,
                alignItems: "center",
                justifyContent: "center",
                shadowColor: colors.primary,
                shadowOpacity: 0.35,
                shadowRadius: 14,
                shadowOffset: { width: 0, height: 8 },
                elevation: 8,
              }}
            >
              <Ionicons name="wallet" size={32} color="#fff" />
            </LinearGradient>
            <Text className="text-ink text-2xl font-extrabold mt-4">Create Account</Text>
            <Text className="text-muted text-sm mt-1">Start tracking your expenses today</Text>
          </View>

          <View className="bg-card rounded-2xl border border-border px-4 py-1 mb-3 flex-row items-center" style={fieldShadow}>
            <Ionicons name="person-outline" size={18} color={colors.muted} />
            <View className="flex-1 ml-3 py-2.5">
              <Text className="text-muted text-[11px]">Full Name</Text>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Umar Khan"
                placeholderTextColor={colors.muted}
                className="text-ink text-sm"
              />
            </View>
          </View>

          <View className="bg-card rounded-2xl border border-border px-4 py-1 mb-3 flex-row items-center" style={fieldShadow}>
            <Ionicons name="mail-outline" size={18} color={colors.muted} />
            <View className="flex-1 ml-3 py-2.5">
              <Text className="text-muted text-[11px]">Email</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                placeholder="you@example.com"
                placeholderTextColor={colors.muted}
                className="text-ink text-sm"
              />
            </View>
          </View>

          <View className="bg-card rounded-2xl border border-border px-4 py-1 mb-5 flex-row items-center" style={fieldShadow}>
            <Ionicons name="lock-closed-outline" size={18} color={colors.muted} />
            <View className="flex-1 ml-3 py-2.5">
              <Text className="text-muted text-[11px]">Password</Text>
              <TextInput
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                placeholder="At least 6 characters"
                placeholderTextColor={colors.muted}
                className="text-ink text-sm"
              />
            </View>
            <PressableScale onPress={() => setShowPassword((v) => !v)} scaleTo={0.85} hitSlop={8}>
              <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={18} color={colors.muted} />
            </PressableScale>
          </View>

          <PressableScale onPress={onSubmit} disabled={loading}>
            <LinearGradient
              colors={[colors.primaryLight, colors.primary, colors.primaryDark]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={{
                borderRadius: 18,
                paddingVertical: 16,
                alignItems: "center",
                shadowColor: colors.primary,
                shadowOpacity: 0.35,
                shadowRadius: 12,
                shadowOffset: { width: 0, height: 6 },
                elevation: 6,
              }}
            >
              <Text className="text-white font-bold text-base">{loading ? "Creating account..." : "Sign Up"}</Text>
            </LinearGradient>
          </PressableScale>

          <PressableScale onPress={() => router.push("/login" as any)} className="mt-5 items-center py-2">
            <Text className="text-subink text-sm">
              Already have an account? <Text className="text-primary font-semibold">Log In</Text>
            </Text>
          </PressableScale>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
