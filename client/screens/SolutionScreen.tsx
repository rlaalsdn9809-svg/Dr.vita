import React, { useCallback, useState } from "react";
import {
  View,
  ScrollView,
  StyleSheet,
  Pressable,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useRoute, RouteProp, useFocusEffect } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";

import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { store, ScanResult, NutrientResult } from "@/lib/store";
import { getNutrientInfo, NutrientHealthInfo } from "@/lib/nutrientInfo";

type SolutionParamList = {
  Solution: { scanId: string };
};

type SolutionRouteProp = RouteProp<SolutionParamList, "Solution">;

interface NutrientSolutionCardProps {
  nutrient: NutrientResult;
  info: NutrientHealthInfo;
  theme: any;
  isExpanded: boolean;
  onToggle: () => void;
}

function NutrientSolutionCard({ 
  nutrient, 
  info, 
  theme, 
  isExpanded, 
  onToggle 
}: NutrientSolutionCardProps) {
  const isDeficient = nutrient.status === "deficient";
  const statusColor = isDeficient ? theme.warning : theme.danger;
  const statusLabel = isDeficient ? "부족" : "과다";
  const statusIcon = isDeficient ? "alert-triangle" : "x-circle";

  const symptoms = isDeficient ? info.deficiencySymptoms : info.excessSymptoms;

  return (
    <Pressable
      onPress={onToggle}
      style={[
        styles.solutionCard,
        { backgroundColor: theme.backgroundDefault },
      ]}
    >
      <View style={styles.cardHeader}>
        <View style={styles.cardTitleRow}>
          <View style={[styles.statusIcon, { backgroundColor: `${statusColor}20` }]}>
            <Feather name={statusIcon as any} size={20} color={statusColor} />
          </View>
          <View style={styles.cardTitleContent}>
            <ThemedText type="h4">{nutrient.name}</ThemedText>
            <ThemedText type="caption" style={{ color: statusColor }}>
              {statusLabel} - 권장량의 {nutrient.dailyValue}%
            </ThemedText>
          </View>
        </View>
        <Feather
          name={isExpanded ? "chevron-up" : "chevron-down"}
          size={20}
          color={theme.textSecondary}
        />
      </View>

      {isExpanded && (
        <View style={styles.cardContent}>
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Feather name="alert-circle" size={16} color={statusColor} />
              <ThemedText type="label" style={[styles.sectionTitle, { color: statusColor }]}>
                {isDeficient ? "부족 시 증상" : "과잉 섭취 시 부작용"}
              </ThemedText>
            </View>
            {symptoms.map((symptom, index) => (
              <View key={index} style={styles.bulletItem}>
                <View style={[styles.bullet, { backgroundColor: statusColor }]} />
                <ThemedText type="body" style={styles.bulletText}>
                  {symptom}
                </ThemedText>
              </View>
            ))}
          </View>

          <View style={[styles.section, { marginTop: Spacing.lg }]}>
            <View style={styles.sectionHeader}>
              <Feather name="heart" size={16} color={theme.success} />
              <ThemedText type="label" style={[styles.sectionTitle, { color: theme.success }]}>
                권장 식품
              </ThemedText>
            </View>
            {info.recommendations.map((rec, index) => (
              <View key={index} style={styles.bulletItem}>
                <View style={[styles.bullet, { backgroundColor: theme.success }]} />
                <ThemedText type="body" style={styles.bulletText}>
                  {rec}
                </ThemedText>
              </View>
            ))}
          </View>
        </View>
      )}
    </Pressable>
  );
}

export default function SolutionScreen() {
  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const route = useRoute<SolutionRouteProp>();
  const { scanId } = route.params;

  const [scan, setScan] = useState<ScanResult | null>(null);
  const [expandedCards, setExpandedCards] = useState<Set<string>>(new Set());

  useFocusEffect(
    useCallback(() => {
      const result = store.getScan(scanId) || store.getCurrentScan();
      setScan(result);
      if (result) {
        const problemNutrients = result.nutrients.filter(
          (n) => n.status === "deficient" || n.status === "excessive"
        );
        setExpandedCards(new Set(problemNutrients.slice(0, 2).map((n) => n.name)));
      }
    }, [scanId])
  );

  const toggleCard = (name: string) => {
    setExpandedCards((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(name)) {
        newSet.delete(name);
      } else {
        newSet.add(name);
      }
      return newSet;
    });
  };

  if (!scan) {
    return (
      <ThemedView style={styles.loadingContainer}>
        <ThemedText>로딩 중...</ThemedText>
      </ThemedView>
    );
  }

  const deficientNutrients = scan.nutrients.filter((n) => n.status === "deficient");
  const excessiveNutrients = scan.nutrients.filter((n) => n.status === "excessive");
  const hasIssues = deficientNutrients.length > 0 || excessiveNutrients.length > 0;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.backgroundRoot }}
      contentContainerStyle={{
        paddingTop: Spacing.lg,
        paddingBottom: tabBarHeight + Spacing.xl,
        paddingHorizontal: Spacing.lg,
      }}
      scrollIndicatorInsets={{ bottom: insets.bottom }}
    >
      <View style={[styles.headerCard, { backgroundColor: theme.backgroundDefault }]}>
        <View style={styles.headerIcon}>
          <Feather name="activity" size={32} color={theme.primary} />
        </View>
        <ThemedText type="h3" style={styles.headerTitle}>
          영양 솔루션
        </ThemedText>
        <ThemedText
          type="body"
          style={[styles.headerSubtitle, { color: theme.textSecondary }]}
        >
          {hasIssues
            ? `${deficientNutrients.length}개 부족, ${excessiveNutrients.length}개 과다 섭취 영양소에 대한 상세 정보입니다.`
            : "모든 영양소가 적정 수준입니다!"}
        </ThemedText>
      </View>

      {!hasIssues ? (
        <View style={[styles.successCard, { backgroundColor: `${theme.success}15` }]}>
          <Feather name="check-circle" size={48} color={theme.success} />
          <ThemedText type="h4" style={{ color: theme.success, marginTop: Spacing.md }}>
            훌륭합니다!
          </ThemedText>
          <ThemedText
            type="body"
            style={{ color: theme.textSecondary, textAlign: "center", marginTop: Spacing.sm }}
          >
            현재 섭취 중인 영양제의 영양소 함량이 권장량 범위 내에 있습니다.
          </ThemedText>
        </View>
      ) : (
        <>
          {deficientNutrients.length > 0 && (
            <View style={styles.sectionContainer}>
              <View style={styles.sectionHeaderRow}>
                <Feather name="alert-triangle" size={20} color={theme.warning} />
                <ThemedText type="h4" style={{ marginLeft: Spacing.sm }}>
                  부족 영양소 ({deficientNutrients.length}개)
                </ThemedText>
              </View>
              {deficientNutrients.map((nutrient) => {
                const info = getNutrientInfo(nutrient.name);
                if (!info) return null;
                return (
                  <NutrientSolutionCard
                    key={nutrient.name}
                    nutrient={nutrient}
                    info={info}
                    theme={theme}
                    isExpanded={expandedCards.has(nutrient.name)}
                    onToggle={() => toggleCard(nutrient.name)}
                  />
                );
              })}
            </View>
          )}

          {excessiveNutrients.length > 0 && (
            <View style={styles.sectionContainer}>
              <View style={styles.sectionHeaderRow}>
                <Feather name="x-circle" size={20} color={theme.danger} />
                <ThemedText type="h4" style={{ marginLeft: Spacing.sm }}>
                  과다 영양소 ({excessiveNutrients.length}개)
                </ThemedText>
              </View>
              {excessiveNutrients.map((nutrient) => {
                const info = getNutrientInfo(nutrient.name);
                if (!info) return null;
                return (
                  <NutrientSolutionCard
                    key={nutrient.name}
                    nutrient={nutrient}
                    info={info}
                    theme={theme}
                    isExpanded={expandedCards.has(nutrient.name)}
                    onToggle={() => toggleCard(nutrient.name)}
                  />
                );
              })}
            </View>
          )}
        </>
      )}

      <View style={[styles.disclaimer, { backgroundColor: `${theme.warning}15` }]}>
        <Feather name="info" size={16} color={theme.warning} />
        <ThemedText type="caption" style={[styles.disclaimerText, { color: theme.textSecondary }]}>
          본 정보는 일반적인 건강 정보 제공 목적이며 의학적 조언이 아닙니다. 
          영양제 섭취를 변경하기 전에 반드시 의료 전문가와 상담하시기 바랍니다.
        </ThemedText>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  headerCard: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  headerIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "rgba(59, 130, 246, 0.1)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  headerTitle: {
    textAlign: "center",
    marginBottom: Spacing.sm,
  },
  headerSubtitle: {
    textAlign: "center",
  },
  successCard: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  sectionContainer: {
    marginBottom: Spacing.xl,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  solutionCard: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  statusIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.md,
  },
  cardTitleContent: {
    flex: 1,
  },
  cardContent: {
    marginTop: Spacing.lg,
    paddingTop: Spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "rgba(128, 128, 128, 0.2)",
  },
  section: {
    marginBottom: Spacing.sm,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  sectionTitle: {
    marginLeft: Spacing.sm,
    fontWeight: "600",
  },
  bulletItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: Spacing.xs,
    paddingLeft: Spacing.md,
  },
  bullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 7,
    marginRight: Spacing.sm,
  },
  bulletText: {
    flex: 1,
  },
  disclaimer: {
    flexDirection: "row",
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    marginTop: Spacing.md,
    gap: Spacing.sm,
  },
  disclaimerText: {
    flex: 1,
  },
});
