import {
  View,
  Text,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import React, { useState } from "react";
import { Link, useRouter } from "expo-router";
import * as Linking from "expo-linking";
import { Input } from "../../components/ui/Input";
import { Button } from "../../components/ui/Button";
import { Toast } from "../../components/ui/Toast";
import { ConfirmModal } from "../../components/ui/ConfirmModal";
import { supabase } from "../../lib/supabase";

export default function RegisterScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showCheckEmail, setShowCheckEmail] = useState(false);
  const router = useRouter();

  const handleRegister = async () => {
    if (!email || !password || !confirmPassword) {
      setError("Please fill in all fields");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setIsLoading(true);

    const redirectTo = Linking.createURL("/login");

    const { error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: redirectTo,
      },
    });

    if (signUpError) {
      setError(signUpError.message);
      setIsLoading(false);
    } else {
      // Held in a modal rather than a toast: this is an instruction the user has
      // to act on, so it shouldn't time out on its own.
      setShowCheckEmail(true);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1 bg-background"
    >
      <ConfirmModal
        visible={showCheckEmail}
        title="Check Your Email"
        message={`We sent a confirmation link to ${email}. Open it to activate your account, then sign in.`}
        confirmLabel="Got It"
        tone="success"
        hideCancel
        onConfirm={() => router.replace("/login")}
        onCancel={() => router.replace("/login")}
      />

      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        contentContainerClassName="px-6 justify-center"
      >
        <View className="mb-10">
          <Text className="text-4xl font-bold text-textPrimary mb-2">
            Create Account
          </Text>
          <Text className="text-textSecondary text-lg">
            Start your reading journey
          </Text>
        </View>

        <Input
          label="Email"
          placeholder="your@email.com"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <Input
          label="Password"
          placeholder="••••••••"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <Input
          label="Confirm Password"
          placeholder="••••••••"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry
        />

        <Button
          title="Register"
          onPress={handleRegister}
          isLoading={isLoading}
          className="mt-4"
        />

        <View className="flex-row justify-center mt-8">
          <Text className="text-textSecondary">Already have an account? </Text>
          <Link href="/login" asChild>
            <Text className="text-primary font-bold">Login</Text>
          </Link>
        </View>
      </ScrollView>

      {/* After the ScrollView so it paints on top of it. */}
      {error && (
        <Toast
          message={error}
          type="error"
          visible={!!error}
          onHide={() => setError(null)}
        />
      )}
    </KeyboardAvoidingView>
  );
}
