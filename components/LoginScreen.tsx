import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { StatusBar } from "expo-status-bar";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { PrimaryButton } from "@/components/ui";
import { useColors } from "@/hooks/useColors";
import { useAuth } from "@/lib/auth-context";

export function LoginScreen() {
  const colors = useColors();
  const { signIn, isSigningIn, signInError } = useAuth();

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar style="light" />
      <LinearGradient
        colors={[colors.accent, colors.background]}
        style={{ position: "absolute", top: 0, left: 0, right: 0, height: 420 }}
      />
      <SafeAreaView style={{ flex: 1, justifyContent: "space-between", padding: 24 }}>
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 20 }}>
          <View
            style={{
              width: 96,
              height: 96,
              borderRadius: 28,
              overflow: "hidden",
              borderWidth: 1,
              borderColor: colors.cardBorder,
            }}
          >
            <Image
              source={require("@/assets/images/icon.png")}
              style={{ width: "100%", height: "100%" }}
              contentFit="cover"
            />
          </View>
          <View style={{ alignItems: "center", gap: 6 }}>
            <Text style={{ color: colors.foreground, fontSize: 28, fontFamily: "Inter_700Bold" }}>GitBranch</Text>
            <Text
              style={{
                color: colors.mutedForeground,
                fontSize: 15,
                fontFamily: "Inter_400Regular",
                textAlign: "center",
              }}
            >
              Treasury, built into GitHub.
            </Text>
          </View>
        </View>

        <View style={{ gap: 14 }}>
          {[
            { icon: "shield" as const, text: "Soul-bound vault anchored to your GitHub identity" },
            { icon: "message-square" as const, text: "Run every command from an issue or pull request" },
            { icon: "eye" as const, text: "Monitor balances and activity in real time" },
          ].map((item) => (
            <View key={item.text} style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
              <View
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 10,
                  backgroundColor: colors.card,
                  borderWidth: 1,
                  borderColor: colors.cardBorder,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Feather name={item.icon} size={16} color={colors.accentForeground} />
              </View>
              <Text style={{ flex: 1, color: colors.secondaryForeground, fontSize: 13, fontFamily: "Inter_400Regular" }}>
                {item.text}
              </Text>
            </View>
          ))}

          {signInError ? (
            <Text style={{ color: colors.destructive, fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center" }}>
              {signInError}
            </Text>
          ) : null}

          <PrimaryButton label="Continue with GitHub" onPress={signIn} loading={isSigningIn} icon="github" />

          <Text
            style={{
              color: colors.mutedForeground,
              fontSize: 11,
              fontFamily: "Inter_400Regular",
              textAlign: "center",
            }}
          >
            No passwords. Your GitHub account is your identity.
          </Text>
        </View>
      </SafeAreaView>
    </View>
  );
}
