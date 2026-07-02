import { Platform } from "react-native";

// Android emulator can't reach the host machine via localhost, it needs 10.0.2.2.
// Override with EXPO_PUBLIC_API_URL in a .env file for physical devices (use your LAN IP).
const DEFAULT_HOST = Platform.OS === "android" ? "10.0.2.2" : "localhost";

export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? `http://${DEFAULT_HOST}:7000/api`;
