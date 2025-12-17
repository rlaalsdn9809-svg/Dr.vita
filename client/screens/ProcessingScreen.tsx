import React, { useEffect, useState, useRef } from "react";
import {
  View,
  StyleSheet,
  ActivityIndicator,
  Image,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute, RouteProp, CommonActions } from "@react-navigation/native";
import { activateKeepAwakeAsync, deactivateKeepAwake } from "expo-keep-awake";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
} from "react-native-reanimated";
import { useMutation } from "@tanstack/react-query";

import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { store, analyzeNutrient, NutrientResult, ScanResult } from "@/lib/store";
import { apiRequest } from "@/lib/query-client";

type ProcessingRouteProp = RouteProp<RootStackParamList, "Processing">;
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const STATUS_MESSAGES = [
  "라벨 캡처 중...",
  "이미지 분석 중...",
  "영양소 추출 중...",
  "수치 계산 중...",
  "결과 준비 중...",
];

export default function ProcessingScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<ProcessingRouteProp>();
  const { imageUri, base64 } = route.params;

  const [statusIndex, setStatusIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const hasNavigated = useRef(false);

  const rotation = useSharedValue(0);

  useEffect(() => {
    activateKeepAwakeAsync();
    return () => {
      deactivateKeepAwake();
    };
  }, []);

  useEffect(() => {
    rotation.value = withRepeat(
      withTiming(360, { duration: 2000, easing: Easing.linear }),
      -1,
      false
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  useEffect(() => {
    const interval = setInterval(() => {
      setStatusIndex((prev) => (prev + 1) % STATUS_MESSAGES.length);
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  const analysisMutation = useMutation({
    mutationFn: async (base64Image: string) => {
      const response = await apiRequest("POST", "/api/analyze", {
        image: base64Image,
      });
      return response.json();
    },
    onSuccess: (data) => {
      if (hasNavigated.current) return;
      hasNavigated.current = true;

      const profile = store.getProfile();
      const nutrients: NutrientResult[] = data.nutrients.map((n: any) => {
        const analysis = analyzeNutrient(n.name, n.amount, n.unit, profile);
        return {
          name: n.name,
          amount: n.amount,
          unit: n.unit,
          ...analysis,
        };
      });

      const scan: ScanResult = {
        id: Date.now().toString(),
        createdAt: new Date(),
        productName: data.productName || "영양제",
        servingSize: data.servingSize || "1정",
        servingsPerContainer: data.servingsPerContainer || "30",
        nutrients,
        imageUri,
      };

      store.addScan(scan);

      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [
            {
              name: "Main",
              state: {
                routes: [
                  {
                    name: "ScanTab",
                    state: {
                      routes: [
                        { name: "Scan" },
                        { name: "Results", params: { scanId: scan.id } },
                      ],
                      index: 1,
                    },
                  },
                ],
                index: 0,
              },
            },
          ],
        })
      );
    },
    onError: (err: Error) => {
      setError(err.message || "라벨 분석에 실패했습니다. 다시 시도해주세요.");
    },
  });

  useEffect(() => {
    if (base64) {
      analysisMutation.mutate(base64);
    } else {
      setError("이미지 데이터가 없습니다. 다시 촬영해주세요.");
    }
  }, [base64]);

  return (
    <ThemedView style={[styles.container, { paddingTop: insets.top + 60 }]}>
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: imageUri }}
          style={styles.previewImage}
          resizeMode="cover"
        />
        <View style={[styles.imageOverlay, { backgroundColor: "rgba(0,0,0,0.3)" }]} />
      </View>

      <View style={styles.content}>
        {error ? (
          <>
            <View
              style={[
                styles.errorIcon,
                { backgroundColor: `${theme.danger}20` },
              ]}
            >
              <ThemedText style={{ fontSize: 40 }}>!</ThemedText>
            </View>
            <ThemedText type="h3" style={styles.title}>
              분석 실패
            </ThemedText>
            <ThemedText
              type="body"
              style={[styles.errorText, { color: theme.textSecondary }]}
            >
              {error}
            </ThemedText>
          </>
        ) : (
          <>
            <Animated.View style={[styles.spinner, animatedStyle]}>
              <ActivityIndicator size="large" color={theme.primary} />
            </Animated.View>
            <ThemedText type="h3" style={styles.title}>
              라벨 분석 중
            </ThemedText>
            <ThemedText
              type="body"
              style={[styles.statusText, { color: theme.textSecondary }]}
            >
              {STATUS_MESSAGES[statusIndex]}
            </ThemedText>
            <View style={[styles.warningBanner, { backgroundColor: `${theme.warning}15` }]}>
              <ThemedText type="caption" style={[styles.warningText, { color: theme.warning }]}>
                분석이 완료될 때까지 화면을 유지해 주세요
              </ThemedText>
            </View>
          </>
        )}
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  imageContainer: {
    height: 200,
    marginHorizontal: Spacing.lg,
    borderRadius: BorderRadius.lg,
    overflow: "hidden",
    marginBottom: Spacing.xl,
  },
  previewImage: {
    width: "100%",
    height: "100%",
  },
  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing.xl,
  },
  spinner: {
    marginBottom: Spacing.lg,
  },
  title: {
    textAlign: "center",
    marginBottom: Spacing.sm,
  },
  statusText: {
    textAlign: "center",
  },
  errorIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  errorText: {
    textAlign: "center",
    marginBottom: Spacing.xl,
  },
  warningBanner: {
    marginTop: Spacing.xl,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  warningText: {
    textAlign: "center",
    fontWeight: "500",
  },
});
