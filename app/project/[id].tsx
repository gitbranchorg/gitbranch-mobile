import { useLocalSearchParams } from "expo-router";
import React from "react";
import { ScrollView, Text, View } from "react-native";

import { Badge, Card, CommandHint, EmptyState, LoadingBlock, Row, SectionTitle } from "@/components/ui";
import { useColors } from "@/hooks/useColors";
import { getGetProjectQueryKey, useGetProject } from "@/lib/api-client";

const TASK_TONE: Record<string, "success" | "muted" | "warning"> = {
  assigned: "warning",
  completed: "success",
  cancelled: "muted",
};

export default function ProjectDetailScreen() {
  const colors = useColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const projectId = Number(id);
  const { data, isLoading } = useGetProject(projectId, {
    query: { queryKey: getGetProjectQueryKey(projectId), enabled: Number.isFinite(projectId) },
  });

  if (isLoading) return <LoadingBlock />;

  if (!data) {
    return (
      <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ padding: 16 }}>
        <Card>
          <EmptyState icon="alert-circle" title="Project not found" />
        </Card>
      </ScrollView>
    );
  }

  const { project, tasks } = data;
  const spent = Number(project.spentBudget);
  const total = Number(project.totalBudget) || 1;
  const pct = Math.min(100, Math.round((spent / total) * 100));

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: 40 }}>
      <Card>
        <Row style={{ justifyContent: "space-between", marginBottom: 6 }}>
          <Text style={{ color: colors.foreground, fontSize: 18, fontFamily: "Inter_700Bold" }}>{project.name}</Text>
          <Badge label={project.status} tone={TASK_TONE[project.status] ?? "muted"} />
        </Row>
        <Text style={{ color: colors.mutedForeground, fontSize: 13, fontFamily: "Inter_400Regular", marginBottom: 14 }}>
          {project.repo}
        </Text>
        <Row style={{ justifyContent: "space-between", marginBottom: 6 }}>
          <Text style={{ color: colors.secondaryForeground, fontSize: 12, fontFamily: "Inter_400Regular" }}>Budget</Text>
          <Text style={{ color: colors.foreground, fontSize: 12, fontFamily: "Inter_600SemiBold" }}>
            {project.spentBudget}/{project.totalBudget} {project.token}
          </Text>
        </Row>
        <View style={{ height: 6, borderRadius: 3, backgroundColor: colors.muted, overflow: "hidden" }}>
          <View style={{ width: `${pct}%`, height: "100%", backgroundColor: colors.primary }} />
        </View>
      </Card>

      <Card>
        <SectionTitle title="Assign a bounty" subtitle="Comment on any issue in this repo" />
        <CommandHint command="@gitbranchbot assign this task to @alice with 50 USDG bounty" />
      </Card>

      <View>
        <Text style={{ color: colors.foreground, fontSize: 16, fontFamily: "Inter_700Bold", marginBottom: 10 }}>
          Tasks and bounties
        </Text>
        <Card style={{ padding: 0 }}>
          {tasks.length === 0 ? (
            <EmptyState icon="check-square" title="No tasks yet" />
          ) : (
            tasks.map((t, i) => (
              <Row
                key={t.id}
                style={{
                  justifyContent: "space-between",
                  padding: 14,
                  borderTopWidth: i === 0 ? 0 : 1,
                  borderTopColor: colors.border,
                }}
              >
                <View>
                  <Text style={{ color: colors.foreground, fontSize: 14, fontFamily: "Inter_500Medium" }}>
                    #{t.issueNumber} {t.contributorLogin ? `@${t.contributorLogin}` : ""}
                  </Text>
                  <Text style={{ color: colors.mutedForeground, fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 }}>
                    {t.bountyAmount} {t.token}
                  </Text>
                </View>
                <Badge label={t.status} tone={TASK_TONE[t.status] ?? "muted"} />
              </Row>
            ))
          )}
        </Card>
      </View>
    </ScrollView>
  );
}
