import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import ScanScreen from "@/screens/ScanScreen";
import ResultsScreen from "@/screens/ResultsScreen";
import SolutionScreen from "@/screens/SolutionScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";
import { HeaderTitle } from "@/components/HeaderTitle";

export type ScanStackParamList = {
  Scan: undefined;
  Results: { scanId: string };
  Solution: { scanId: string };
};

const Stack = createNativeStackNavigator<ScanStackParamList>();

export default function ScanStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="Scan"
        component={ScanScreen}
        options={{
          headerTitle: () => <HeaderTitle />,
        }}
      />
      <Stack.Screen
        name="Results"
        component={ResultsScreen}
        options={{
          headerTitle: "분석 결과",
        }}
      />
      <Stack.Screen
        name="Solution"
        component={SolutionScreen}
        options={{
          headerTitle: "솔루션",
        }}
      />
    </Stack.Navigator>
  );
}
