import React, { useState, useCallback } from "react";
import {
  View,
  StyleSheet,
  Pressable,
  TextInput,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useFocusEffect } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { store, UserProfile } from "@/lib/store";

type Gender = "male" | "female";

const GENDER_OPTIONS: { value: Gender; label: string }[] = [
  { value: "male", label: "남성" },
  { value: "female", label: "여성" },
];

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();

  const [displayName, setDisplayName] = useState("");
  const [age, setAge] = useState(30);
  const [gender, setGender] = useState<Gender>("male");
  const [saved, setSaved] = useState(false);

  useFocusEffect(
    useCallback(() => {
      const profile = store.getProfile();
      setDisplayName(profile.displayName);
      setAge(profile.age);
      setGender(profile.gender);
      setSaved(false);
    }, [])
  );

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

  const handleSave = async () => {
    const validAge = age < 1 ? 1 : age;
    store.setProfile({ displayName, age: validAge, gender });
    setAge(validAge);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <KeyboardAwareScrollViewCompat
      style={{ flex: 1, backgroundColor: theme.backgroundRoot }}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: Spacing.lg,
          paddingBottom: tabBarHeight + Spacing.xl,
        },
      ]}
      scrollIndicatorInsets={{ bottom: insets.bottom }}
    >
      <View style={styles.avatarContainer}>
        <View
          style={[
            styles.avatar,
            { backgroundColor: theme.backgroundSecondary },
          ]}
        >
          <Feather name="user" size={48} color={theme.primary} />
        </View>
      </View>

      <View style={styles.section}>
        <ThemedText type="label" style={[styles.label, { color: theme.textSecondary }]}>
          이름 (선택)
        </ThemedText>
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: theme.backgroundDefault,
              color: theme.text,
              borderColor: theme.border,
            },
          ]}
          value={displayName}
          onChangeText={setDisplayName}
          placeholder="이름을 입력하세요"
          placeholderTextColor={theme.textSecondary}
        />
      </View>

      <View style={styles.section}>
        <ThemedText type="label" style={[styles.label, { color: theme.textSecondary }]}>
          나이
        </ThemedText>
        <View style={styles.ageContainer}>
          <Pressable
            onPress={() => handleAgeChange(-1)}
            style={({ pressed }) => [
              styles.ageButton,
              { backgroundColor: theme.backgroundDefault, opacity: pressed ? 0.7 : 1 },
            ]}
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
            style={({ pressed }) => [
              styles.ageButton,
              { backgroundColor: theme.backgroundDefault, opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <Feather name="plus" size={24} color={theme.text} />
          </Pressable>
        </View>
      </View>

      <View style={styles.section}>
        <ThemedText type="label" style={[styles.label, { color: theme.textSecondary }]}>
          성별
        </ThemedText>
        <View style={styles.genderContainer}>
          {GENDER_OPTIONS.map((option) => (
            <Pressable
              key={option.value}
              onPress={() => handleGenderChange(option.value)}
              style={({ pressed }) => [
                styles.genderButton,
                {
                  backgroundColor:
                    gender === option.value
                      ? theme.primary
                      : theme.backgroundDefault,
                  borderColor:
                    gender === option.value ? theme.primary : theme.border,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <ThemedText
                type="body"
                style={{
                  color: gender === option.value ? "#FFFFFF" : theme.text,
                  fontWeight: gender === option.value ? "600" : "400",
                }}
              >
                {option.label}
              </ThemedText>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.infoCard}>
        <View style={styles.infoHeader}>
          <Feather name="info" size={18} color={theme.primary} />
          <ThemedText type="label" style={{ color: theme.primary, marginLeft: Spacing.sm }}>
            이 정보가 필요한 이유
          </ThemedText>
        </View>
        <ThemedText type="small" style={{ color: theme.textSecondary }}>
          나이와 성별에 따라 일일권장섭취량(RDA)이 다르게 적용됩니다.
          정확한 영양 분석을 위해 프로필을 설정해주세요.
        </ThemedText>
      </View>

      <Button onPress={handleSave} style={styles.saveButton}>
        {saved ? "저장 완료!" : "프로필 저장"}
      </Button>
    </KeyboardAwareScrollViewCompat>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: Spacing.lg,
  },
  avatarContainer: {
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: "center",
    alignItems: "center",
  },
  section: {
    marginBottom: Spacing.lg,
  },
  label: {
    marginBottom: Spacing.sm,
  },
  input: {
    height: Spacing.inputHeight,
    borderRadius: BorderRadius.md,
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
    width: 48,
    height: 48,
    borderRadius: BorderRadius.md,
    justifyContent: "center",
    alignItems: "center",
  },
  ageInput: {
    flex: 1,
    height: Spacing.inputHeight,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    fontSize: 20,
    fontWeight: "600",
  },
  genderContainer: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  genderButton: {
    flex: 1,
    height: Spacing.inputHeight,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  infoCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    backgroundColor: "rgba(74, 144, 226, 0.1)",
    marginBottom: Spacing.xl,
  },
  infoHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  saveButton: {
    marginTop: Spacing.md,
  },
});
