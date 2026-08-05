import {
  View,
  Text,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import React, { useState } from "react";
import { Link } from "expo-router";
import { Input } from "../../components/ui/Input";
import { Button } from "../../components/ui/Button";
import { Toast } from "../../components/ui/Toast";
import { supabase } from "../../lib/supabase";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    if (!email || !password) {
      setError("Please fill in all fields");
      return;
    }

    setIsLoading(true);
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    // On success the root layout redirects off the session change; stay
    // disabled until this screen unmounts.
    if (signInError) {
      setError(signInError.message);
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1 bg-background"
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        contentContainerClassName="px-6 justify-center"
      >
        <View className="mb-10">
          <Text className="text-4xl font-bold text-textPrimary mb-2">
            Welcome Back
          </Text>
          <Text className="text-textSecondary text-lg">
            Sign in to continue tracking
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

        <Button
          title="Login"
          onPress={handleLogin}
          isLoading={isLoading}
          className="mt-4"
        />

        <View className="flex-row justify-center mt-8">
          <Text className="text-textSecondary">Don't have an account? </Text>
          <Link href="/register" asChild>
            <Text className="text-primary font-bold">Register</Text>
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
