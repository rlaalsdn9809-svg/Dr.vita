import React, { useState } from "react";
import {
  View,
  StyleSheet,
  Pressable,
  TextInput,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { store } from "@/lib/store";

type Gender = "male" | "female";

interface OnboardingScreenProps {
  onComplete: () => void;
}

export default function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const [displayName, setDisplayName] = useState("");
  const [age, setAge] = useState(30);
  const [gender, setGender] = useState<Gender>("male");

  const handleAgeChange = (delta: number) => {
    const currentAge = age === 0 ? 1 : age;
    const newAge = Math.min(120, Math.max(1, currentAge + delta));
    setAge(newAge);
    Haptics.selectionAsync();
  };

  const handleGenderChange = (value: Gender) => {
    setGender(value);
    Haptics.selectionAsync();
  };

  const handleComplete = async () => {
    const validAge = age < 1 ? 1 : age;
    store.setProfile({ displayName, age: validAge, gender });
    store.completeOnboarding();
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onComplete();
  };

  return (
    <KeyboardAwareScrollViewCompat
      style={{ flex: 1, backgroundColor: theme.backgroundRoot }}
      contentContainerStyle={[
        styles.container,
        {
          paddingTop: insets.top + Spacing.xl,
          paddingBottom: insets.bottom + Spacing.xl,
        },
      ]}
    >
      <View style={styles.header}>
        <View style={[styles.iconContainer, { backgroundColor: `${theme.link}15` }]}>
          <Feather name="user-plus" size={48} color={theme.link} />
        </View>
        <ThemedText type="h2" style={styles.title}>
          Dr.Vita 시작하기
        </ThemedText>
        <ThemedText type="body" style={[styles.subtitle, { color: theme.textSecondary }]}>
          정확한 영양 분석을 위해 프로필을 설정해주세요
        </ThemedText>
      </View>

      <View style={styles.form}>
        <View style={styles.field}>
          <ThemedText type="label" style={[styles.label, { color: theme.textSecondary }]}>
            이름
          </ThemedText>
          <TextInput
            style={[
              styles.textInput,
              {
                backgroundColor: theme.backgroundDefault,
                borderColor: theme.border,
                color: theme.text,
              },
            ]}
            value={displayName}
            onChangeText={setDisplayName}
            placeholder="이름을 입력하세요"
            placeholderTextColor={theme.textSecondary}
          />
        </View>

        <View style={styles.field}>
          <ThemedText type="label" style={[styles.label, { color: theme.textSecondary }]}>
            나이
          </ThemedText>
          <View style={styles.ageContainer}>
            <Pressable
              onPress={() => handleAgeChange(-1)}
              style={[styles.ageButton, { backgroundColor: theme.backgroundDefault }]}
            >
              <Feather name="minus" size={24} color={theme.text} />
            </Pressable>
            <TextInput
              style={[
                styles.ageInput,
                {
                  backgroundColor: theme.backgroundDefault,
                  borderColor: theme.border,
                  color: theme.text,
                },
              ]}
              value={age === 0 ? "" : age.toString()}
              onChangeText={(text) => {
                if (text === "") {
                  setAge(0);
                } else {
                  const num = parseInt(text, 10);
                  if (!isNaN(num) && num >= 0 && num <= 120) {
                    setAge(num);
                  }
                }
              }}
              onBlur={() => {
                if (age === 0 || age < 1) {
                  setAge(1);
                }
              }}
              keyboardType="number-pad"
              textAlign="center"
              maxLength={3}
            />
            <Pressable
              onPress={() => handleAgeChange(1)}
              style={[styles.ageButton, { backgroundColor: theme.backgroundDefault }]}
            >
              <Feather name="plus" size={24} color={theme.text} />
            </Pressable>
          </View>
        </View>

        <View style={styles.field}>
          <ThemedText type="label" style={[styles.label, { color: theme.textSecondary }]}>
            성별
          </ThemedText>
          <View style={styles.genderContainer}>
            {(["male", "female"] as Gender[]).map((g) => (
              <Pressable
                key={g}
                onPress={() => handleGenderChange(g)}
                style={[
                  styles.genderOption,
                  {
                    backgroundColor:
                      gender === g ? theme.link : theme.backgroundDefault,
                    borderColor: gender === g ? theme.link : theme.border,
                  },
                ]}
              >
                <ThemedText
                  type="body"
                  style={{
                    color: gender === g ? "#FFFFFF" : theme.text,
                    fontWeight: gender === g ? "600" : "400",
                  }}
                >
                  {g === "male" ? "남성" : "여성"}
                </ThemedText>
              </Pressable>
            ))}
          </View>
        </View>
      </View>

      <View style={[styles.infoCard, { backgroundColor: `${theme.link}10` }]}>
        <Feather name="info" size={20} color={theme.link} />
        <View style={styles.infoContent}>
          <ThemedText type="body" style={{ color: theme.text, fontWeight: "600" }}>
            왜 이 정보가 필요한가요?
          </ThemedText>
          <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: 4 }}>
            나이와 성별에 따라 일일권장섭취량(RDA)이 다르게 적용됩니다. 
            한국인 영양소 섭취기준에 맞춘 정확한 분석을 제공합니다.
          </ThemedText>
        </View>
      </View>

      <Pressable
        onPress={handleComplete}
        style={[styles.startButton, { backgroundColor: theme.link }]}
      >
        <ThemedText type="body" style={styles.startButtonText}>
          시작하기
        </ThemedText>
        <Feather name="arrow-right" size={20} color="#FFFFFF" />
      </Pressable>
    </KeyboardAwareScrollViewCompat>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.xl,
  },
  header: {
    alignItems: "center",
    marginBottom: Spacing.xl * 2,
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  title: {
    marginBottom: Spacing.sm,
    textAlign: "center",
  },
  subtitle: {
    textAlign: "center",
  },
  form: {
    marginBottom: Spacing.xl,
  },
  field: {
    marginBottom: Spacing.xl,
  },
  label: {
    marginBottom: Spacing.sm,
  },
  textInput: {
    height: 56,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    paddingHorizontal: Spacing.lg,
    fontSize: 16,
  },
  ageContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  ageButton: {
    width: 56,
    height: 56,
    borderRadius: BorderRadius.lg,
    justifyContent: "center",
    alignItems: "center",
  },
  ageInput: {
    flex: 1,
    height: 56,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    fontSize: 24,
    fontWeight: "600",
  },
  genderContainer: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  genderOption: {
    flex: 1,
    height: 56,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  infoCard: {
    flexDirection: "row",
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.xl,
    gap: Spacing.md,
  },
  infoContent: {
    flex: 1,
  },
  startButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: 56,
    borderRadius: BorderRadius.full,
    gap: Spacing.sm,
  },
  startButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
});
