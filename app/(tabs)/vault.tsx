import React, { useCallback, useState } from "react";
import { RefreshControl, ScrollView, Text, View } from "react-native";

import { Badge, Card, CommandHint, EmptyState, LoadingBlock, Row, SectionTitle } from "@/components/ui";
import { useColors } from "@/hooks/useColors";
import {
  getGetVaultBalanceQueryKey,
  getListTransactionsQueryKey,
  useGetMe,
  useGetVaultBalance,
  useListTransactions,
} from "@/lib/api-client";

const VAULT_TX_TYPES = new Set(["lock", "unlock", "transfer"]);

const TX_LABELS: Record<string, string> = {
  lock: "Deposit",
  unlock: "Withdraw",
  transfer: "Transfer",
};

export default function VaultScreen() {
  const colors = useColors();
  const [refreshing, setRefreshing] = useState(false);

  const me = useGetMe();
  const hasVault = Boolean(me.data?.vaultAddress);
  const balance = useGetVaultBalance({ query: { queryKey: getGetVaultBalanceQueryKey(), enabled: hasVault } });
  const transactions = useListTransactions(
    { limit: 30 },
    { query: { queryKey: getListTransactionsQueryKey({ limit: 30 }), enabled: hasVault } },
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([balance.refetch(), transactions.refetch()]);
    setRefreshing(false);
  }, [balance, transactions]);

  if (me.isLoading) return <LoadingBlock />;

  if (!hasVault) {
    return (
      <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ padding: 16 }}>
        <Card>
          <EmptyState icon="lock" title="No vault yet" description="Deploy your vault from the Dashboard tab to get started." />
        </Card>
      </ScrollView>
    );
  }

  const vaultTxs = (transactions.data ?? []).filter((tx) => VAULT_TX_TYPES.has(tx.type));

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ padding: 16, paddingBottom: 40, gap: 16 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
    >
      <Card>
        <Row style={{ justifyContent: "space-between", marginBottom: 6 }}>
          <SectionTitle title="Vault address" />
        </Row>
        <Text style={{ color: colors.secondaryForeground, fontSize: 13, fontFamily: "Inter_500Medium" }} numberOfLines={1}>
          {balance.data?.vaultAddress ?? me.data?.vaultAddress}
        </Text>
      </Card>

      <View style={{ gap: 10 }}>
        <Text style={{ color: colors.foreground, fontSize: 16, fontFamily: "Inter_700Bold" }}>Balances</Text>
        {balance.isLoading ? (
          <LoadingBlock />
        ) : (
          (balance.data?.balances ?? []).map((b) => (
            <Card key={b.token}>
              <Row style={{ justifyContent: "space-between" }}>
                <View>
                  <Text style={{ color: colors.foreground, fontSize: 16, fontFamily: "Inter_600SemiBold" }}>{b.symbol}</Text>
                  <Text style={{ color: colors.mutedForeground, fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 }}>
                    Soul-bound gitToken
                  </Text>
                </View>
                <View style={{ alignItems: "flex-end" }}>
                  <Text style={{ color: colors.foreground, fontSize: 16, fontFamily: "Inter_700Bold" }}>
                    {Number(b.balance).toLocaleString(undefined, { maximumFractionDigits: 4 })}
                  </Text>
                  <Text style={{ color: colors.mutedForeground, fontSize: 12, fontFamily: "Inter_400Regular" }}>
                    ${Number(b.usdValue).toLocaleString(undefined, { maximumFractionDigits: 2 })}
                  </Text>
                </View>
              </Row>
            </Card>
          ))
        )}
      </View>

      <Card>
        <SectionTitle title="Run vault commands" subtitle="All vault actions happen from GitHub, gas-free" />
        <View style={{ gap: 8 }}>
          <CommandHint command="@gitbranchbot deposit 50 USDG" />
          <CommandHint command="@gitbranchbot withdraw 10 USDG to 0x1e66..." />
          <CommandHint command="@gitbranchbot send 5 USDG to @teammate" />
        </View>
      </Card>

      <View>
        <Text style={{ color: colors.foreground, fontSize: 16, fontFamily: "Inter_700Bold", marginBottom: 10 }}>
          Vault activity
        </Text>
        <Card style={{ padding: 0 }}>
          {transactions.isLoading ? (
            <LoadingBlock />
          ) : vaultTxs.length === 0 ? (
            <EmptyState icon="list" title="No vault activity yet" description="Deposits, withdrawals, and transfers will show up here." />
          ) : (
            vaultTxs.map((tx, i) => (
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
                    {TX_LABELS[tx.type] ?? tx.type} {tx.tokenIn ?? tx.tokenOut ?? ""}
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
