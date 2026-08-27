import * as LocalAuthentication from "expo-local-authentication";
import { Platform } from "react-native";

export interface BiometricAuthResult {
  success: boolean;
  error?: string;
  requiresPasswordFallback?: boolean;
}

/**
 * Checks whether biometric authentication is supported and enrolled on the device.
 */
export async function isBiometricsAvailable(): Promise<boolean> {
  if (Platform.OS === "web") return false;
  try {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    if (!hasHardware) return false;
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();
    return isEnrolled;
  } catch {
    return false;
  }
}

/**
 * Prompts user for biometric authentication (Face ID / Fingerprint).
 */
export async function authenticateWithBiometrics(
  promptMessage = "Unlock Hidden Titles",
): Promise<BiometricAuthResult> {
  if (Platform.OS === "web") {
    return { success: false, requiresPasswordFallback: true };
  }

  try {
    const available = await isBiometricsAvailable();
    if (!available) {
      return { success: false, requiresPasswordFallback: true };
    }

    const result = await LocalAuthentication.authenticateAsync({
      promptMessage,
      fallbackLabel: "Use Password",
      cancelLabel: "Cancel",
      disableDeviceFallback: false,
    });

    if (result.success) {
      return { success: true };
    }

    // If user tapped fallback or canceled or biometrics failed
    return {
      success: false,
      error: result.error,
      requiresPasswordFallback:
        result.error === "user_fallback" ||
        result.error === "system_cancel" ||
        result.error === "app_cancel" ||
        result.error === "not_enrolled",
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message,
      requiresPasswordFallback: true,
    };
  }
}
