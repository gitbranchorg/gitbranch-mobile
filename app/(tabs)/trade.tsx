import React, { useCallback, useState } from "react";
import { RefreshControl, ScrollView, Text, View } from "react-native";

import { Badge, Card, CommandHint, EmptyState, LoadingBlock, Row, SectionTitle } from "@/components/ui";
import { useColors } from "@/hooks/useColors";
import {
  getGetRwaPortfolioQueryKey,
  getListTransactionsQueryKey,
  useGetMe,
  useGetRwaPortfolio,
  useListTransactions,
} from "@/lib/api-client";

export default function TradeScreen() {
  const colors = useColors();
  const [refreshing, setRefreshing] = useState(false);

  const me = useGetMe();
  const hasVault = Boolean(me.data?.vaultAddress);
  const portfolio = useGetRwaPortfolio({ query: { queryKey: getGetRwaPortfolioQueryKey(), enabled: hasVault } });
  const transactions = useListTransactions(
    { limit: 30 },
    { query: { queryKey: getListTransactionsQueryKey({ limit: 30 }), enabled: hasVault } },
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([portfolio.refetch(), transactions.refetch()]);
    setRefreshing(false);
  }, [portfolio, transactions]);

  if (me.isLoading) return <LoadingBlock />;

  if (!hasVault) {
    return (
      <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ padding: 16 }}>
        <Card>
          <EmptyState icon="trending-up" title="No vault yet" description="Deploy your vault from the Dashboard tab to start trading." />
        </Card>
      </ScrollView>
    );
  }

  const holdings = Array.isArray((portfolio.data as { holdings?: unknown[] })?.holdings)
    ? ((portfolio.data as { holdings: Array<Record<string, unknown>> }).holdings)
    : [];
  const swaps = (transactions.data ?? []).filter((tx) => tx.type === "swap");

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ padding: 16, paddingBottom: 40, gap: 16 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
    >
      <Card>
        <SectionTitle title="Swap on Base" subtitle="Trade between WETH and USDG directly from GitHub" />
        <CommandHint command="@gitbranchbot swap 2 USDG to WETH" />
      </Card>

      <View>
        <Text style={{ color: colors.foreground, fontSize: 16, fontFamily: "Inter_700Bold", marginBottom: 10 }}>
          RWA portfolio
        </Text>
        {portfolio.isLoading ? (
          <LoadingBlock />
        ) : holdings.length === 0 ? (
          <Card>
            <EmptyState
              icon="pie-chart"
              title="No positions yet"
              description="@gitbranchbot buy NVDA 100 USDG to buy your first tokenized stock."
            />
          </Card>
        ) : (
          <View style={{ gap: 10 }}>
            {holdings.map((h, i) => (
              <Card key={i}>
                <Row style={{ justifyContent: "space-between" }}>
                  <Text style={{ color: colors.foreground, fontSize: 14, fontFamily: "Inter_600SemiBold" }}>
                    {String(h["ticker"] ?? h["symbol"] ?? "Position")}
                  </Text>
                  <Text style={{ color: colors.foreground, fontSize: 14, fontFamily: "Inter_600SemiBold" }}>
                    {String(h["balance"] ?? h["shares"] ?? "")}
                  </Text>
                </Row>
              </Card>
            ))}
          </View>
        )}
      </View>

      <View>
        <Text style={{ color: colors.foreground, fontSize: 16, fontFamily: "Inter_700Bold", marginBottom: 10 }}>
          Swap history
        </Text>
        <Card style={{ padding: 0 }}>
          {transactions.isLoading ? (
            <LoadingBlock />
          ) : swaps.length === 0 ? (
            <EmptyState icon="repeat" title="No swaps yet" />
          ) : (
            swaps.map((tx, i) => (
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
                    {tx.tokenIn} to {tx.tokenOut}
                  </Text>
                  <Text style={{ color: colors.mutedForeground, fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 }}>
                    {new Date(tx.createdAt).toLocaleString()}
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
    </ScrollView>
  );
}
