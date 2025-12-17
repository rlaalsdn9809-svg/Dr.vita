import { Platform } from "react-native";
import { NativeStackNavigationOptions } from "@react-navigation/native-stack";
import { isLiquidGlassAvailable } from "expo-glass-effect";

import { useTheme } from "@/hooks/useTheme";

interface UseScreenOptionsParams {
  transparent?: boolean;
}

export function useScreenOptions({
  transparent = true,
}: UseScreenOptionsParams = {}): NativeStackNavigationOptions {
  const { theme, isDark } = useTheme();

  if (transparent) {
    return {
      headerTitleAlign: "center",
      headerTransparent: true,
      headerBlurEffect: isDark ? "dark" : "light",
      headerTintColor: theme.text,
      headerStyle: {
        backgroundColor: Platform.select({
          ios: undefined,
          android: theme.backgroundRoot,
          web: "transparent",
        }),
      },
      gestureEnabled: true,
      gestureDirection: "horizontal",
      fullScreenGestureEnabled: isLiquidGlassAvailable() ? false : true,
      contentStyle: {
        backgroundColor: theme.backgroundRoot,
      },
    };
  }

  return {
    headerTitleAlign: "center",
    headerTransparent: false,
    headerTintColor: theme.text,
    headerStyle: {
      backgroundColor: theme.backgroundRoot,
    },
    headerTitleStyle: {
      color: theme.text,
    },
    gestureEnabled: true,
    gestureDirection: "horizontal",
    fullScreenGestureEnabled: isLiquidGlassAvailable() ? false : true,
    contentStyle: {
      backgroundColor: theme.backgroundRoot,
    },
  };
}
