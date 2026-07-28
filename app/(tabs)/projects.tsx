import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import { Pressable, RefreshControl, ScrollView, Text, View } from "react-native";

import { Badge, Card, CommandHint, EmptyState, LoadingBlock, Row } from "@/components/ui";
import { useColors } from "@/hooks/useColors";
import { getListProjectsQueryKey, useGetMe, useListProjects } from "@/lib/api-client";

const STATUS_TONE: Record<string, "success" | "muted" | "warning"> = {
  active: "success",
  completed: "muted",
  cancelled: "warning",
};

export default function ProjectsScreen() {
  const colors = useColors();
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);

  const me = useGetMe();
  const hasVault = Boolean(me.data?.vaultAddress);
  const projects = useListProjects({ query: { queryKey: getListProjectsQueryKey(), enabled: hasVault } });

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await projects.refetch();
    setRefreshing(false);
  }, [projects]);

  if (me.isLoading) return <LoadingBlock />;

  if (!hasVault) {
    return (
      <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ padding: 16 }}>
        <Card>
          <EmptyState icon="folder" title="No vault yet" description="Deploy your vault from the Dashboard tab first." />
        </Card>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ padding: 16, paddingBottom: 40, gap: 16 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
    >
      <Card>
        <Text style={{ color: colors.foreground, fontSize: 15, fontFamily: "Inter_600SemiBold", marginBottom: 6 }}>
          Create a project from GitHub
        </Text>
        <CommandHint command='@gitbranchbot create project "Sprint 1" with 500 USDG budget' />
      </Card>

      {projects.isLoading ? (
        <LoadingBlock />
      ) : (projects.data ?? []).length === 0 ? (
        <Card>
          <EmptyState icon="folder" title="No projects yet" />
        </Card>
      ) : (
        <View style={{ gap: 10 }}>
          {(projects.data ?? []).map((p) => {
            const spent = Number(p.spentBudget);
            const total = Number(p.totalBudget) || 1;
            const pct = Math.min(100, Math.round((spent / total) * 100));
            return (
              <Pressable key={p.id} onPress={() => router.push(`/project/${p.id}`)}>
                <Card>
                  <Row style={{ justifyContent: "space-between", marginBottom: 6 }}>
                    <Text style={{ color: colors.foreground, fontSize: 15, fontFamily: "Inter_600SemiBold" }}>{p.name}</Text>
                    <Badge label={p.status} tone={STATUS_TONE[p.status] ?? "muted"} />
                  </Row>
                  <Text style={{ color: colors.mutedForeground, fontSize: 12, fontFamily: "Inter_400Regular", marginBottom: 10 }}>
                    {p.repo}
                  </Text>
                  <Row style={{ justifyContent: "space-between", marginBottom: 6 }}>
                    <Text style={{ color: colors.secondaryForeground, fontSize: 12, fontFamily: "Inter_400Regular" }}>
                      Budget spent
                    </Text>
                    <Text style={{ color: colors.foreground, fontSize: 12, fontFamily: "Inter_600SemiBold" }}>
                      {p.spentBudget}/{p.totalBudget} {p.token}
                    </Text>
                  </Row>
                  <View style={{ height: 6, borderRadius: 3, backgroundColor: colors.muted, overflow: "hidden" }}>
                    <View style={{ width: `${pct}%`, height: "100%", backgroundColor: colors.primary }} />
                  </View>
                </Card>
              </Pressable>
            );
          })}
        </View>
      )}
    </ScrollView>
  );
}
