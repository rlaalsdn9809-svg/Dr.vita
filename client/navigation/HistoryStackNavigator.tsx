import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import HistoryScreen from "@/screens/HistoryScreen";
import ResultsScreen from "@/screens/ResultsScreen";
import SolutionScreen from "@/screens/SolutionScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";

export type HistoryStackParamList = {
  History: undefined;
  Results: { scanId: string };
  Solution: { scanId: string };
};

const Stack = createNativeStackNavigator<HistoryStackParamList>();

export default function HistoryStackNavigator() {
  const screenOptions = useScreenOptions({ transparent: false });

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="History"
        component={HistoryScreen}
        options={{
          headerTitle: "기록",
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
