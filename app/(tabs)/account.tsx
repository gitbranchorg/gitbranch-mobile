import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import React, { useCallback, useState } from "react";
import { Pressable, RefreshControl, ScrollView, Text, View } from "react-native";

import { Card, EmptyState, LoadingBlock, Row, SectionTitle } from "@/components/ui";
import { useColors } from "@/hooks/useColors";
import { useAuth } from "@/lib/auth-context";
import { getListReposQueryKey, useGetMe, useListRepos } from "@/lib/api-client";

export default function AccountScreen() {
  const colors = useColors();
  const { signOut } = useAuth();
  const [refreshing, setRefreshing] = useState(false);

  const me = useGetMe();
  const hasVault = Boolean(me.data?.vaultAddress);
  const repos = useListRepos({ query: { queryKey: getListReposQueryKey(), enabled: hasVault } });

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([me.refetch(), repos.refetch()]);
    setRefreshing(false);
  }, [me, repos]);

  if (me.isLoading) return <LoadingBlock />;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ padding: 16, paddingBottom: 40, gap: 16 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
    >
      <Card>
        <Row style={{ gap: 12 }}>
          <View
            style={{
              width: 52,
              height: 52,
              borderRadius: 26,
              overflow: "hidden",
              backgroundColor: colors.muted,
            }}
          >
            {me.data?.githubLogin ? (
              <Image
                source={{ uri: `https://github.com/${me.data.githubLogin}.png` }}
                style={{ width: "100%", height: "100%" }}
                contentFit="cover"
              />
            ) : null}
          </View>
          <View>
            <Text style={{ color: colors.foreground, fontSize: 16, fontFamily: "Inter_700Bold" }}>
              @{me.data?.githubLogin}
            </Text>
            <Text style={{ color: colors.mutedForeground, fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 }}>
              GitHub ID {me.data?.githubId}
            </Text>
          </View>
        </Row>
      </Card>

      {hasVault ? (
        <Card>
          <SectionTitle title="Vault" />
          <Text style={{ color: colors.secondaryForeground, fontSize: 13, fontFamily: "Inter_500Medium" }} numberOfLines={1}>
            {me.data?.vaultAddress}
          </Text>
          <Text style={{ color: colors.mutedForeground, fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 8 }}>
            Owner key {me.data?.ownerAddress}
          </Text>
        </Card>
      ) : null}

      <View>
        <Text style={{ color: colors.foreground, fontSize: 16, fontFamily: "Inter_700Bold", marginBottom: 10 }}>
          Connected repos
        </Text>
        <Card style={{ padding: 0 }}>
          {!hasVault ? (
            <EmptyState icon="git-branch" title="Deploy a vault to connect repos" />
          ) : repos.isLoading ? (
            <LoadingBlock />
          ) : (repos.data ?? []).length === 0 ? (
            <EmptyState
              icon="git-branch"
              title="No repos connected"
              description="Install the GitBranch GitHub App on a repo to start using IssueOps."
            />
          ) : (
            (repos.data ?? []).map((r, i) => (
              <Row
                key={r.repoId}
                style={{
                  justifyContent: "space-between",
                  padding: 14,
                  borderTopWidth: i === 0 ? 0 : 1,
                  borderTopColor: colors.border,
                }}
              >
                <Row style={{ gap: 10 }}>
                  <Feather name="git-branch" size={16} color={colors.mutedForeground} />
                  <Text style={{ color: colors.foreground, fontSize: 14, fontFamily: "Inter_500Medium" }}>{r.fullName}</Text>
                </Row>
                {r.private ? (
                  <Feather name="lock" size={14} color={colors.mutedForeground} />
                ) : null}
              </Row>
            ))
          )}
        </Card>
      </View>

      <Card>
        <Row style={{ gap: 10 }} >
          <Feather name="shield" size={16} color={colors.mutedForeground} />
          <Text style={{ flex: 1, color: colors.mutedForeground, fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 17 }}>
            Your GitTokens are soul-bound and cannot be transferred or drained through an approval exploit.
          </Text>
        </Row>
      </Card>

      <Pressable onPress={signOut}>
        <Card>
          <Row style={{ justifyContent: "center", gap: 8, paddingVertical: 2 }}>
            <Feather name="log-out" size={16} color={colors.destructive} />
            <Text style={{ color: colors.destructive, fontSize: 14, fontFamily: "Inter_600SemiBold" }}>Sign out</Text>
          </Row>
        </Card>
      </Pressable>
    </ScrollView>
  );
}
