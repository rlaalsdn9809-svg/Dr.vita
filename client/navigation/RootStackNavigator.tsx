import React, { useState, useCallback } from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import MainTabNavigator from "@/navigation/MainTabNavigator";
import ProcessingScreen from "@/screens/ProcessingScreen";
import OnboardingScreen from "@/screens/OnboardingScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";
import { store } from "@/lib/store";

export type RootStackParamList = {
  Onboarding: undefined;
  Main: undefined;
  Processing: { imageUri: string; base64: string };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootStackNavigator() {
  const screenOptions = useScreenOptions();
  const [showOnboarding, setShowOnboarding] = useState(!store.isOnboardingComplete());

  const handleOnboardingComplete = useCallback(() => {
    setShowOnboarding(false);
  }, []);

  if (showOnboarding) {
    return <OnboardingScreen onComplete={handleOnboardingComplete} />;
  }

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="Main"
        component={MainTabNavigator}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Processing"
        component={ProcessingScreen}
        options={{
          presentation: "modal",
          headerTitle: "분석 중",
        }}
      />
    </Stack.Navigator>
  );
}
