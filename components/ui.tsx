import { Feather } from "@expo/vector-icons";
import React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import { useColors } from "@/hooks/useColors";

export function Card({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const colors = useColors();
  return (
    <View
      style={[
        {
          backgroundColor: colors.card,
          borderRadius: colors.radius,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.cardBorder,
          padding: 16,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function SectionTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  const colors = useColors();
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={{ color: colors.foreground, fontSize: 18, fontFamily: "Inter_700Bold" }}>{title}</Text>
      {subtitle ? (
        <Text style={{ color: colors.mutedForeground, fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 }}>
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}

export function Badge({
  label,
  tone = "muted",
}: {
  label: string;
  tone?: "muted" | "primary" | "success" | "warning" | "destructive";
}) {
  const colors = useColors();
  const toneMap: Record<string, { bg: string; fg: string }> = {
    muted: { bg: colors.secondary, fg: colors.secondaryForeground },
    primary: { bg: colors.accent, fg: colors.accentForeground },
    success: { bg: "rgba(34,197,94,0.16)", fg: colors.success },
    warning: { bg: "rgba(240,167,50,0.16)", fg: colors.warning },
    destructive: { bg: "rgba(212,53,53,0.16)", fg: colors.destructive },
  };
  const t = toneMap[tone] ?? toneMap.muted;
  return (
    <View style={{ backgroundColor: t.bg, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 }}>
      <Text style={{ color: t.fg, fontSize: 12, fontFamily: "Inter_600SemiBold" }}>{label}</Text>
    </View>
  );
}

export function CommandHint({ command, label }: { command: string; label?: string }) {
  const colors = useColors();
  return (
    <View
      style={{
        backgroundColor: colors.muted,
        borderRadius: 10,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: colors.border,
        padding: 12,
      }}
    >
      {label ? (
        <Text style={{ color: colors.mutedForeground, fontSize: 12, fontFamily: "Inter_400Regular", marginBottom: 6 }}>
          {label}
        </Text>
      ) : null}
      <Text
        style={{
          color: colors.accentForeground,
          fontSize: 13,
          fontFamily: "Inter_500Medium",
        }}
      >
        {command}
      </Text>
    </View>
  );
}

export function EmptyState({
  icon,
  title,
  description,
}: {
  icon: keyof typeof Feather.glyphMap;
  title: string;
  description?: string;
}) {
  const colors = useColors();
  return (
    <View style={{ alignItems: "center", paddingVertical: 28, paddingHorizontal: 16 }}>
      <View
        style={{
          width: 48,
          height: 48,
          borderRadius: 24,
          backgroundColor: colors.muted,
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 12,
        }}
      >
        <Feather name={icon} size={22} color={colors.mutedForeground} />
      </View>
      <Text style={{ color: colors.foreground, fontSize: 15, fontFamily: "Inter_600SemiBold", textAlign: "center" }}>
        {title}
      </Text>
      {description ? (
        <Text
          style={{
            color: colors.mutedForeground,
            fontSize: 13,
            fontFamily: "Inter_400Regular",
            textAlign: "center",
            marginTop: 6,
            lineHeight: 18,
          }}
        >
          {description}
        </Text>
      ) : null}
    </View>
  );
}

export function PrimaryButton({
  label,
  onPress,
  loading,
  disabled,
  icon,
}: {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  icon?: keyof typeof Feather.glyphMap;
}) {
  const colors = useColors();
  const isDisabled = disabled || loading;
  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => ({
        backgroundColor: colors.primary,
        opacity: isDisabled ? 0.6 : pressed ? 0.85 : 1,
        borderRadius: 12,
        paddingVertical: 14,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
      })}
    >
      {loading ? (
        <ActivityIndicator color={colors.primaryForeground} size="small" />
      ) : (
        <>
          {icon ? <Feather name={icon} size={16} color={colors.primaryForeground} /> : null}
          <Text style={{ color: colors.primaryForeground, fontSize: 15, fontFamily: "Inter_600SemiBold" }}>
            {label}
          </Text>
        </>
      )}
    </Pressable>
  );
}

export function Row({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ flexDirection: "row", alignItems: "center" }, style]}>{children}</View>;
}

export function LoadingBlock() {
  const colors = useColors();
  return (
    <View style={{ paddingVertical: 32, alignItems: "center" }}>
      <ActivityIndicator color={colors.primary} />
    </View>
  );
}
