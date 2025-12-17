import React, { useState, useCallback } from "react";
import {
  View,
  FlatList,
  StyleSheet,
  Pressable,
  RefreshControl,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";

import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { store, ScanResult, AnalysisSummary, getAgeGroup } from "@/lib/store";
import { HistoryStackParamList } from "@/navigation/HistoryStackNavigator";

type NavigationProp = NativeStackNavigationProp<HistoryStackParamList>;

function formatDate(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (days === 0) {
    return `오늘 ${date.toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" })}`;
  } else if (days === 1) {
    return `어제 ${date.toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" })}`;
  } else if (days < 7) {
    return `${days}일 전`;
  } else {
    return date.toLocaleDateString("ko-KR", { month: "long", day: "numeric", year: "numeric" });
  }
}

interface HistoryCardProps {
  item: ScanResult;
  onPress: () => void;
  theme: any;
}

function HistoryCard({ item, onPress, theme }: HistoryCardProps) {
  const summary = store.getSummary(item.nutrients);
  const profile = store.getProfile();

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: theme.backgroundDefault, opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <View style={styles.cardContent}>
        <View style={styles.cardHeader}>
          <View style={styles.productTitleContainer}>
            <ThemedText type="h4" numberOfLines={1} style={styles.productName}>
              {item.productName || "영양제"}
            </ThemedText>
            <View style={[styles.userBadge, { backgroundColor: `${theme.link}15` }]}>
              <Feather name="user" size={12} color={theme.link} />
              <ThemedText type="caption" style={{ color: theme.link, marginLeft: 4 }}>
                {profile.displayName || "사용자"}, {profile.age}세
              </ThemedText>
            </View>
          </View>
          <Feather name="chevron-right" size={20} color={theme.textSecondary} />
        </View>
        <ThemedText
          type="caption"
          style={[styles.date, { color: theme.textSecondary }]}
        >
          {formatDate(item.createdAt)}
        </ThemedText>
        <View style={styles.summaryContainer}>
          <View style={styles.summaryBadge}>
            <Feather name="check-circle" size={14} color={theme.success} />
            <ThemedText type="small" style={[styles.summaryText, { color: theme.success }]}>
              {summary.adequate}
            </ThemedText>
          </View>
          <View style={styles.summaryBadge}>
            <Feather name="alert-triangle" size={14} color={theme.warning} />
            <ThemedText type="small" style={[styles.summaryText, { color: theme.warning }]}>
              {summary.deficient}
            </ThemedText>
          </View>
          <View style={styles.summaryBadge}>
            <Feather name="x-circle" size={14} color={theme.danger} />
            <ThemedText type="small" style={[styles.summaryText, { color: theme.danger }]}>
              {summary.excessive}
            </ThemedText>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

export default function HistoryScreen() {
  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const [history, setHistory] = useState<ScanResult[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadHistory = useCallback(() => {
    setHistory(store.getHistory());
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, [loadHistory])
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadHistory();
    setRefreshing(false);
  }, [loadHistory]);

  const handlePress = (item: ScanResult) => {
    store.setCurrentScan(item);
    navigation.navigate("Results", { scanId: item.id });
  };

  const renderItem = ({ item }: { item: ScanResult }) => (
    <HistoryCard item={item} onPress={() => handlePress(item)} theme={theme} />
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <View
        style={[
          styles.emptyIconContainer,
          { backgroundColor: theme.backgroundSecondary },
        ]}
      >
        <Feather name="clock" size={48} color={theme.textSecondary} />
      </View>
      <ThemedText type="h4" style={styles.emptyTitle}>
        스캔 기록이 없습니다
      </ThemedText>
      <ThemedText
        type="body"
        style={[styles.emptyText, { color: theme.textSecondary }]}
      >
        영양제 라벨을 스캔하면 이곳에 기록이 표시됩니다.
        스캔 탭에서 시작해보세요.
      </ThemedText>
    </View>
  );

  return (
    <FlatList
      style={{ flex: 1, backgroundColor: theme.backgroundRoot }}
      contentContainerStyle={[
        styles.listContent,
        {
          paddingTop: Spacing.lg,
          paddingBottom: tabBarHeight + Spacing.xl,
        },
        history.length === 0 && styles.emptyListContent,
      ]}
      scrollIndicatorInsets={{ bottom: insets.bottom }}
      data={history}
      keyExtractor={(item) => item.id}
      renderItem={renderItem}
      ListEmptyComponent={renderEmpty}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
      ItemSeparatorComponent={() => <View style={{ height: Spacing.md }} />}
    />
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: Spacing.lg,
  },
  emptyListContent: {
    flex: 1,
    justifyContent: "center",
  },
  card: {
    borderRadius: BorderRadius.lg,
    overflow: "hidden",
  },
  cardContent: {
    padding: Spacing.lg,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  productTitleContainer: {
    flex: 1,
    marginRight: Spacing.sm,
  },
  productName: {
    marginBottom: Spacing.xs,
  },
  userBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
    alignSelf: "flex-start",
  },
  date: {
    marginTop: Spacing.xs,
    marginBottom: Spacing.md,
  },
  summaryContainer: {
    flexDirection: "row",
    gap: Spacing.lg,
  },
  summaryBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  summaryText: {
    fontWeight: "600",
  },
  emptyContainer: {
    alignItems: "center",
    paddingHorizontal: Spacing.xl,
  },
  emptyIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  emptyTitle: {
    marginBottom: Spacing.sm,
  },
  emptyText: {
    textAlign: "center",
  },
});
