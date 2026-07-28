import React, { useCallback, useState } from "react";
import { RefreshControl, ScrollView, Text, View } from "react-native";

import { Badge, Card, CommandHint, EmptyState, LoadingBlock, PrimaryButton, Row, SectionTitle } from "@/components/ui";
import { useColors } from "@/hooks/useColors";
import { useAuth } from "@/lib/auth-context";
import {
  getGetVaultBalanceQueryKey,
  getListProjectsQueryKey,
  getListTransactionsQueryKey,
  useDeployVault,
  useGetMe,
  useGetVaultBalance,
  useListProjects,
  useListTransactions,
} from "@/lib/api-client";

const TX_LABELS: Record<string, string> = {
  lock: "Deposit",
  unlock: "Withdraw",
  swap: "Swap",
  transfer: "Transfer",
  bounty_assign: "Bounty assigned",
  bounty_payout: "Bounty paid",
  bounty_reclaim: "Bounty reclaimed",
  project_create: "Project created",
};

export default function DashboardScreen() {
  const colors = useColors();
  const { githubLogin } = useAuth();
  const [refreshing, setRefreshing] = useState(false);

  const me = useGetMe();
  const hasVault = Boolean(me.data?.vaultAddress);

  const balance = useGetVaultBalance({ query: { queryKey: getGetVaultBalanceQueryKey(), enabled: hasVault } });
  const transactions = useListTransactions(
    { limit: 5 },
    { query: { queryKey: getListTransactionsQueryKey({ limit: 5 }), enabled: hasVault } },
  );
  const projects = useListProjects({ query: { queryKey: getListProjectsQueryKey(), enabled: hasVault } });

  const deployVault = useDeployVault({
    mutation: { onSuccess: () => me.refetch() },
  });

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([me.refetch(), balance.refetch(), transactions.refetch(), projects.refetch()]);
    setRefreshing(false);
  }, [me, balance, transactions, projects]);

  if (me.isLoading) return <LoadingBlock />;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ padding: 16, paddingBottom: 40, gap: 16 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
    >
      <View>
        <Text style={{ color: colors.mutedForeground, fontSize: 13, fontFamily: "Inter_400Regular" }}>Welcome back</Text>
        <Text style={{ color: colors.foreground, fontSize: 24, fontFamily: "Inter_700Bold", marginTop: 2 }}>
          @{githubLogin ?? me.data?.githubLogin}
        </Text>
      </View>

      {!hasVault ? (
        <Card>
          <SectionTitle title="Deploy your vault" subtitle="One-time setup. Anchored to your GitHub identity on Base." />
          <PrimaryButton
            label="Deploy vault"
            icon="zap"
            loading={deployVault.isPending}
            onPress={() => deployVault.mutate({} as never)}
          />
          {deployVault.isError ? (
            <Text style={{ color: colors.destructive, fontSize: 12, marginTop: 10, fontFamily: "Inter_400Regular" }}>
              Could not deploy vault. Try again.
            </Text>
          ) : null}
        </Card>
      ) : (
        <>
          <Card>
            <Row style={{ justifyContent: "space-between", marginBottom: 14 }}>
              <SectionTitle title="Vault balance" />
              <Badge label="Live on Base" tone="success" />
            </Row>
            {balance.isLoading ? (
              <LoadingBlock />
            ) : (
              <>
                <Text style={{ color: colors.foreground, fontSize: 30, fontFamily: "Inter_700Bold" }}>
                  ${Number(balance.data?.totalUsdValue ?? 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}
                </Text>
                <View style={{ marginTop: 14, gap: 10 }}>
                  {(balance.data?.balances ?? []).map((b) => (
                    <Row key={b.token} style={{ justifyContent: "space-between" }}>
                      <Text style={{ color: colors.secondaryForeground, fontSize: 14, fontFamily: "Inter_500Medium" }}>
                        {b.symbol}
                      </Text>
                      <Row style={{ gap: 10 }}>
                        <Text style={{ color: colors.foreground, fontSize: 14, fontFamily: "Inter_600SemiBold" }}>
                          {Number(b.balance).toLocaleString(undefined, { maximumFractionDigits: 4 })}
                        </Text>
                        <Text style={{ color: colors.mutedForeground, fontSize: 13, fontFamily: "Inter_400Regular" }}>
                          ${Number(b.usdValue).toLocaleString(undefined, { maximumFractionDigits: 2 })}
                        </Text>
                      </Row>
                    </Row>
                  ))}
                </View>
              </>
            )}
          </Card>

          <Card>
            <SectionTitle title="Fund your vault" subtitle="Comment on any connected issue or PR" />
            <CommandHint command="@gitbranchbot deposit 50 USDG" />
          </Card>

          <View>
            <Text style={{ color: colors.foreground, fontSize: 16, fontFamily: "Inter_700Bold", marginBottom: 10 }}>
              Recent activity
            </Text>
            <Card style={{ padding: 0 }}>
              {transactions.isLoading ? (
                <LoadingBlock />
              ) : (transactions.data ?? []).length === 0 ? (
                <EmptyState
                  icon="activity"
                  title="No transactions yet"
                  description="Transactions from GitHub IssueOps will appear here."
                />
              ) : (
                (transactions.data ?? []).map((tx, i) => (
                  <Row
                    key={tx.id}
                    style={{
                      justifyContent: "space-between",
                      padding: 14,
                      borderTopWidth: i === 0 ? 0 : 1,
                      borderTopColor: colors.border,
                    }}
                  >
                    <View>
                      <Text style={{ color: colors.foreground, fontSize: 14, fontFamily: "Inter_500Medium" }}>
                        {TX_LABELS[tx.type] ?? tx.type}
                      </Text>
                      <Text style={{ color: colors.mutedForeground, fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 }}>
                        {new Date(tx.createdAt).toLocaleDateString()}
                      </Text>
                    </View>
                    <Badge
                      label={tx.status}
                      tone={tx.status === "confirmed" ? "success" : tx.status === "failed" ? "destructive" : "warning"}
                    />
                  </Row>
                ))
              )}
            </Card>
          </View>

          <View>
            <Text style={{ color: colors.foreground, fontSize: 16, fontFamily: "Inter_700Bold", marginBottom: 10 }}>
              Projects
            </Text>
            {projects.isLoading ? (
              <LoadingBlock />
            ) : (projects.data ?? []).length === 0 ? (
              <Card>
                <EmptyState
                  icon="folder"
                  title="No projects yet"
                  description='@gitbranchbot create project "Sprint 1" with 500 USDG budget'
                />
              </Card>
            ) : (
              <View style={{ gap: 10 }}>
                {(projects.data ?? []).slice(0, 3).map((p) => {
                  const spent = Number(p.spentBudget);
                  const total = Number(p.totalBudget) || 1;
                  const pct = Math.min(100, Math.round((spent / total) * 100));
                  return (
                    <Card key={p.id} style={{ padding: 14 }}>
                      <Row style={{ justifyContent: "space-between", marginBottom: 8 }}>
                        <Text style={{ color: colors.foreground, fontSize: 14, fontFamily: "Inter_600SemiBold" }}>
                          {p.name}
                        </Text>
                        <Text style={{ color: colors.mutedForeground, fontSize: 12, fontFamily: "Inter_400Regular" }}>
                          {p.spentBudget}/{p.totalBudget} {p.token}
                        </Text>
                      </Row>
                      <View style={{ height: 6, borderRadius: 3, backgroundColor: colors.muted, overflow: "hidden" }}>
                        <View style={{ width: `${pct}%`, height: "100%", backgroundColor: colors.primary }} />
                      </View>
                    </Card>
                  );
                })}
              </View>
            )}
          </View>
        </>
      )}
    </ScrollView>
  );
}
