import React, { useState } from "react";
import { View, Text, Modal, Pressable } from "react-native";
import { Lock } from "lucide-react-native";
import { Input } from "./ui/Input";
import { Button } from "./ui/Button";
import { supabase } from "../lib/supabase";
import { useStore } from "../store/useStore";

interface PasswordVerifyModalProps {
  visible: boolean;
  onSuccess: () => void;
  onCancel: () => void;
}

export const PasswordVerifyModal = ({
  visible,
  onSuccess,
  onCancel,
}: PasswordVerifyModalProps) => {
  const { user } = useStore();
  const [password, setPassword] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleVerify = async () => {
    if (!password) {
      setError("Please enter your password");
      return;
    }
    if (!user?.email) {
      setError("No authenticated user found");
      return;
    }

    setIsVerifying(true);
    setError(null);

    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password,
      });

      if (signInError) {
        setError("Incorrect password. Please try again.");
      } else {
        setPassword("");
        setError(null);
        onSuccess();
      }
    } catch (err: any) {
      setError(err.message || "Verification failed");
    } finally {
      setIsVerifying(false);
    }
  };

  const dismiss = () => {
    if (!isVerifying) {
      setPassword("");
      setError(null);
      onCancel();
    }
  };

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={dismiss}
      statusBarTranslucent
    >
      <View className="flex-1 items-center justify-center px-6">
        <Pressable
          onPress={dismiss}
          accessibilityRole="button"
          accessibilityLabel="Dismiss dialog"
          className="absolute inset-0 bg-black/70"
        />

        <View
          accessibilityViewIsModal
          className="bg-surface w-full max-w-sm px-6 pt-7 pb-6 rounded-3xl border border-border"
        >
          <View className="w-14 h-14 rounded-full items-center justify-center self-center mb-4 bg-primary/20">
            <Lock size={26} color="#E94560" />
          </View>

          <Text className="text-textPrimary text-xl font-bold text-center mb-2">
            Unlock Hidden Titles
          </Text>
          <Text className="text-textSecondary text-sm text-center leading-5 mb-4">
            Enter your account password to view your hidden library.
          </Text>

          <Input
            placeholder="Account Password"
            value={password}
            onChangeText={(t) => {
              setPassword(t);
              if (error) setError(null);
            }}
            secureTextEntry
            autoCapitalize="none"
            className="mb-2"
          />

          {error && (
            <Text className="text-primary text-xs mb-4 text-center font-medium">
              {error}
            </Text>
          )}

          <View className="flex-row gap-3 mt-2">
            <Button
              title="Cancel"
              variant="outline"
              onPress={dismiss}
              disabled={isVerifying}
              className="flex-1"
            />
            <Button
              title="Unlock"
              variant="primary"
              onPress={handleVerify}
              isLoading={isVerifying}
              className="flex-1"
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};
