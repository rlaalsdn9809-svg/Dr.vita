import React, { useCallback, useState } from "react";
import {
  View,
  FlatList,
  StyleSheet,
  Pressable,
  Modal,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useRoute, RouteProp, useFocusEffect, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";

import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { store, ScanResult, NutrientResult, AnalysisSummary, getNutrientNameKo, getAgeGroup } from "@/lib/store";

type ResultsParamList = {
  Results: { scanId: string };
  Solution: { scanId: string };
};

type ResultsRouteProp = RouteProp<ResultsParamList, "Results">;
type NavigationProp = NativeStackNavigationProp<ResultsParamList>;

interface NutrientCardProps {
  nutrient: NutrientResult;
  theme: any;
  onPress: () => void;
}

function NutrientCard({ nutrient, theme, onPress }: NutrientCardProps) {
  const statusConfig = {
    adequate: {
      icon: "check-circle" as const,
      color: theme.success,
      label: "적정",
    },
    deficient: {
      icon: "alert-triangle" as const,
      color: theme.warning,
      label: "부족",
    },
    excessive: {
      icon: "x-circle" as const,
      color: theme.danger,
      label: "과다",
    },
  };

  const config = statusConfig[nutrient.status];
  const percentage = Math.min(nutrient.dailyValue, 200);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.nutrientCard,
        { backgroundColor: theme.backgroundDefault, opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <View style={styles.nutrientHeader}>
        <ThemedText type="h4" style={styles.nutrientName}>
          {getNutrientNameKo(nutrient.name)}
        </ThemedText>
        <View style={[styles.statusBadge, { backgroundColor: `${config.color}20` }]}>
          <Feather name={config.icon} size={14} color={config.color} />
          <ThemedText type="caption" style={{ color: config.color, marginLeft: 4 }}>
            {config.label}
          </ThemedText>
        </View>
      </View>

      <View style={styles.nutrientValues}>
        <ThemedText type="body">
          <ThemedText style={{ fontWeight: "600" }}>{nutrient.amount}</ThemedText>
          <ThemedText style={{ color: theme.textSecondary }}> {nutrient.unit}</ThemedText>
        </ThemedText>
        <ThemedText type="small" style={{ color: theme.textSecondary }}>
          일일권장량의 {nutrient.dailyValue}%
        </ThemedText>
      </View>

      <View style={styles.progressContainer}>
        <View
          style={[styles.progressBackground, { backgroundColor: theme.backgroundSecondary }]}
        >
          <View
            style={[
              styles.progressBar,
              {
                width: `${Math.min(percentage / 2, 100)}%`,
                backgroundColor: config.color,
              },
            ]}
          />
          <View
            style={[
              styles.progressMarker,
              { left: "50%", backgroundColor: theme.textSecondary },
            ]}
          />
        </View>
        <View style={styles.progressLabels}>
          <ThemedText type="caption" style={{ color: theme.textSecondary }}>
            0%
          </ThemedText>
          <ThemedText type="caption" style={{ color: theme.textSecondary }}>
            100% 권장량
          </ThemedText>
          <ThemedText type="caption" style={{ color: theme.textSecondary }}>
            200%
          </ThemedText>
        </View>
      </View>
    </Pressable>
  );
}

interface SummaryProps {
  summary: AnalysisSummary;
  theme: any;
}

function Summary({ summary, theme }: SummaryProps) {
  return (
    <View style={[styles.summaryContainer, { backgroundColor: theme.backgroundDefault }]}>
      <View style={styles.summaryItem}>
        <View style={[styles.summaryIcon, { backgroundColor: `${theme.success}20` }]}>
          <Feather name="check-circle" size={24} color={theme.success} />
        </View>
        <ThemedText type="h2" style={{ color: theme.success }}>
          {summary.adequate}
        </ThemedText>
        <ThemedText type="caption" style={{ color: theme.textSecondary }}>
          적정
        </ThemedText>
      </View>
      <View style={styles.summaryDivider} />
      <View style={styles.summaryItem}>
        <View style={[styles.summaryIcon, { backgroundColor: `${theme.warning}20` }]}>
          <Feather name="alert-triangle" size={24} color={theme.warning} />
        </View>
        <ThemedText type="h2" style={{ color: theme.warning }}>
          {summary.deficient}
        </ThemedText>
        <ThemedText type="caption" style={{ color: theme.textSecondary }}>
          부족
        </ThemedText>
      </View>
      <View style={styles.summaryDivider} />
      <View style={styles.summaryItem}>
        <View style={[styles.summaryIcon, { backgroundColor: `${theme.danger}20` }]}>
          <Feather name="x-circle" size={24} color={theme.danger} />
        </View>
        <ThemedText type="h2" style={{ color: theme.danger }}>
          {summary.excessive}
        </ThemedText>
        <ThemedText type="caption" style={{ color: theme.textSecondary }}>
          과다
        </ThemedText>
      </View>
    </View>
  );
}

export default function ResultsScreen() {
  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<ResultsRouteProp>();
  const { scanId } = route.params;

  const [scan, setScan] = useState<ScanResult | null>(null);
  const [selectedNutrient, setSelectedNutrient] = useState<NutrientResult | null>(null);

  const handleNextPress = () => {
    navigation.navigate("Solution", { scanId });
  };

  useFocusEffect(
    useCallback(() => {
      const result = store.getScan(scanId) || store.getCurrentScan();
      setScan(result);
    }, [scanId])
  );

  if (!scan) {
    return (
      <ThemedView style={styles.loadingContainer}>
        <ThemedText>로딩 중...</ThemedText>
      </ThemedView>
    );
  }

  const summary = store.getSummary(scan.nutrients);
  const profile = store.getProfile();
  const ageGroupLabel = getAgeGroup(profile.age);

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={[styles.userInfoBanner, { backgroundColor: `${theme.link}15` }]}>
        <Feather name="user" size={16} color={theme.link} />
        <ThemedText type="body" style={{ color: theme.link, marginLeft: Spacing.sm }}>
          {profile.displayName || "사용자"}, {profile.age}세 ({profile.gender === "male" ? "남성" : "여성"})
        </ThemedText>
        <ThemedText type="caption" style={{ color: theme.textSecondary, marginLeft: Spacing.sm }}>
          기준: {ageGroupLabel}세 권장량
        </ThemedText>
      </View>
      <View style={styles.productInfo}>
        <ThemedText type="h3">{scan.productName}</ThemedText>
        <ThemedText type="small" style={{ color: theme.textSecondary }}>
          1회 섭취량: {scan.servingSize}
        </ThemedText>
      </View>
      <Summary summary={summary} theme={theme} />
      <ThemedText type="label" style={[styles.sectionTitle, { color: theme.textSecondary }]}>
        영양소 상세 분석
      </ThemedText>
    </View>
  );

  const renderFooter = () => (
    <View>
      <View style={[styles.disclaimer, { backgroundColor: `${theme.warning}15` }]}>
        <Feather name="info" size={16} color={theme.warning} />
        <ThemedText type="caption" style={[styles.disclaimerText, { color: theme.textSecondary }]}>
          본 정보는 일반적인 건강 정보 제공 목적이며 의학적 조언이 아닙니다.
        </ThemedText>
      </View>
      <Pressable
        onPress={handleNextPress}
        style={[styles.nextButton, { backgroundColor: theme.link }]}
      >
        <ThemedText type="body" style={styles.nextButtonText}>
          솔루션 보기
        </ThemedText>
        <Feather name="arrow-right" size={20} color="#FFFFFF" />
      </Pressable>
    </View>
  );

  const renderItem = ({ item }: { item: NutrientResult }) => (
    <NutrientCard
      nutrient={item}
      theme={theme}
      onPress={() => setSelectedNutrient(item)}
    />
  );

  return (
    <>
      <FlatList
        style={{ flex: 1, backgroundColor: theme.backgroundRoot }}
        contentContainerStyle={{
          paddingTop: Spacing.lg,
          paddingBottom: tabBarHeight + Spacing.xl,
          paddingHorizontal: Spacing.lg,
        }}
        scrollIndicatorInsets={{ bottom: insets.bottom }}
        data={scan.nutrients}
        keyExtractor={(item) => item.name}
        renderItem={renderItem}
        ListHeaderComponent={renderHeader}
        ListFooterComponent={renderFooter}
        ItemSeparatorComponent={() => <View style={{ height: Spacing.md }} />}
      />

      <Modal
        visible={!!selectedNutrient}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedNutrient(null)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setSelectedNutrient(null)}
        >
          <View
            style={[styles.modalContent, { backgroundColor: theme.backgroundDefault }]}
          >
            {selectedNutrient && (
              <>
                <View style={styles.modalHeader}>
                  <ThemedText type="h3">{getNutrientNameKo(selectedNutrient.name)}</ThemedText>
                  <Pressable onPress={() => setSelectedNutrient(null)}>
                    <Feather name="x" size={24} color={theme.text} />
                  </Pressable>
                </View>
                <View style={styles.modalRow}>
                  <ThemedText type="body" style={{ color: theme.textSecondary }}>
                    섭취량
                  </ThemedText>
                  <ThemedText type="h4">
                    {selectedNutrient.amount} {selectedNutrient.unit}
                  </ThemedText>
                </View>
                <View style={styles.modalRow}>
                  <ThemedText type="body" style={{ color: theme.textSecondary }}>
                    일일권장량 (RDA)
                  </ThemedText>
                  <ThemedText type="h4">
                    {selectedNutrient.rdaValue} {selectedNutrient.unit}
                  </ThemedText>
                </View>
                {selectedNutrient.ulValue && (
                  <View style={styles.modalRow}>
                    <ThemedText type="body" style={{ color: theme.textSecondary }}>
                      상한섭취량 (UL)
                    </ThemedText>
                    <ThemedText type="h4">
                      {selectedNutrient.ulValue} {selectedNutrient.unit}
                    </ThemedText>
                  </View>
                )}
                <View style={styles.modalRow}>
                  <ThemedText type="body" style={{ color: theme.textSecondary }}>
                    권장량 대비
                  </ThemedText>
                  <ThemedText type="h4">{selectedNutrient.dailyValue}%</ThemedText>
                </View>
              </>
            )}
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    marginBottom: Spacing.lg,
  },
  userInfoBanner: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.lg,
  },
  productInfo: {
    marginBottom: Spacing.lg,
  },
  summaryContainer: {
    flexDirection: "row",
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  summaryItem: {
    flex: 1,
    alignItems: "center",
  },
  summaryIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  summaryDivider: {
    width: 1,
    backgroundColor: "rgba(0,0,0,0.1)",
    marginHorizontal: Spacing.md,
  },
  sectionTitle: {
    marginBottom: Spacing.sm,
  },
  nutrientCard: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
  },
  nutrientHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  nutrientName: {
    flex: 1,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  nutrientValues: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  progressContainer: {
    marginTop: Spacing.xs,
  },
  progressBackground: {
    height: 8,
    borderRadius: 4,
    position: "relative",
    overflow: "visible",
  },
  progressBar: {
    height: "100%",
    borderRadius: 4,
  },
  progressMarker: {
    position: "absolute",
    width: 2,
    height: 12,
    top: -2,
    marginLeft: -1,
    borderRadius: 1,
  },
  progressLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: Spacing.xs,
  },
  disclaimer: {
    flexDirection: "row",
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    marginTop: Spacing.xl,
    gap: Spacing.sm,
  },
  disclaimerText: {
    flex: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing.xl,
  },
  modalContent: {
    width: "100%",
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  modalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: Spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "rgba(0,0,0,0.1)",
  },
  nextButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: 56,
    borderRadius: BorderRadius.full,
    marginTop: Spacing.xl,
    gap: Spacing.sm,
  },
  nextButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
});
