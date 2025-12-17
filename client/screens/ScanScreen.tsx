import React, { useState, useRef } from "react";
import {
  View,
  StyleSheet,
  Pressable,
  Platform,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { CameraView, useCameraPermissions, CameraType } from "expo-camera";
import * as ImagePicker from "expo-image-picker";
import { Feather } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { Colors, Spacing, BorderRadius, Shadows } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function ScanScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme, isDark } = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const cameraRef = useRef<CameraView>(null);

  const [permission, requestPermission] = useCameraPermissions();
  const [isCapturing, setIsCapturing] = useState(false);
  const [flashEnabled, setFlashEnabled] = useState(false);

  const handleCapture = async () => {
    if (!cameraRef.current || isCapturing) return;

    setIsCapturing(true);
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.9,
        base64: true,
      });
      if (photo?.uri && photo?.base64) {
        navigation.navigate("Processing", { imageUri: photo.uri, base64: photo.base64 });
      } else if (photo?.uri) {
        Alert.alert("오류", "이미지 인코딩에 실패했습니다. 다시 시도해주세요.");
      }
    } catch (error) {
      Alert.alert("오류", "사진 촬영에 실패했습니다. 다시 시도해주세요.");
    } finally {
      setIsCapturing(false);
    }
  };

  const handleGallery = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        quality: 0.9,
        base64: true,
      });

      if (!result.canceled && result.assets[0]?.uri && result.assets[0]?.base64) {
        navigation.navigate("Processing", { 
          imageUri: result.assets[0].uri, 
          base64: result.assets[0].base64 
        });
      } else if (!result.canceled && result.assets[0]?.uri) {
        Alert.alert("오류", "이미지 인코딩에 실패했습니다. 다시 시도해주세요.");
      }
    } catch (error) {
      Alert.alert("오류", "사진 선택에 실패했습니다. 다시 시도해주세요.");
    }
  };

  const toggleFlash = async () => {
    await Haptics.selectionAsync();
    setFlashEnabled(!flashEnabled);
  };

  if (!permission) {
    return (
      <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View
        style={[
          styles.container,
          styles.permissionContainer,
          {
            backgroundColor: theme.backgroundRoot,
            paddingTop: headerHeight + Spacing.xl,
            paddingBottom: tabBarHeight + Spacing.xl,
          },
        ]}
      >
        <View style={styles.permissionContent}>
          <View
            style={[
              styles.permissionIconContainer,
              { backgroundColor: theme.backgroundSecondary },
            ]}
          >
            <Feather name="camera-off" size={48} color={theme.textSecondary} />
          </View>
          <ThemedText type="h3" style={styles.permissionTitle}>
            카메라 권한이 필요합니다
          </ThemedText>
          <ThemedText
            type="body"
            style={[styles.permissionText, { color: theme.textSecondary }]}
          >
            Dr.vita가 영양제 라벨을 스캔하려면 카메라 권한이 필요합니다.
            계속하려면 카메라 권한을 허용해주세요.
          </ThemedText>
          <Button onPress={requestPermission} style={styles.permissionButton}>
            카메라 허용하기
          </Button>
          <Pressable onPress={handleGallery} style={styles.galleryLink}>
            <ThemedText type="link">또는 갤러리에서 선택</ThemedText>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <CameraView
        ref={cameraRef}
        style={StyleSheet.absoluteFill}
        facing="back"
        flash={flashEnabled ? "on" : "off"}
      />

      <View
        style={[
          styles.overlay,
          {
            paddingTop: headerHeight + Spacing.lg,
            paddingBottom: tabBarHeight + Spacing.xl,
          },
        ]}
      >
        <View style={styles.topControls}>
          <Pressable
            style={[
              styles.flashButton,
              {
                backgroundColor: flashEnabled
                  ? theme.primary
                  : "rgba(0,0,0,0.5)",
              },
            ]}
            onPress={toggleFlash}
          >
            <Feather
              name={flashEnabled ? "zap" : "zap-off"}
              size={20}
              color="#FFFFFF"
            />
          </Pressable>
        </View>

        <View style={styles.guideContainer}>
          <View style={[styles.guideFrame, { borderColor: "rgba(255,255,255,0.6)" }]}>
            <View style={[styles.guideCorner, styles.topLeft]} />
            <View style={[styles.guideCorner, styles.topRight]} />
            <View style={[styles.guideCorner, styles.bottomLeft]} />
            <View style={[styles.guideCorner, styles.bottomRight]} />
          </View>
          <ThemedText
            style={[styles.guideText, { color: "rgba(255,255,255,0.9)" }]}
          >
            영양성분표를 프레임 안에 맞춰주세요
          </ThemedText>
        </View>

        <View style={styles.bottomControls}>
          <Pressable
            style={[
              styles.galleryButton,
              { backgroundColor: "rgba(0,0,0,0.5)" },
            ]}
            onPress={handleGallery}
          >
            <Feather name="image" size={24} color="#FFFFFF" />
          </Pressable>

          <Pressable
            style={[
              styles.captureButton,
              { borderColor: "#FFFFFF" },
              isCapturing && styles.captureButtonDisabled,
            ]}
            onPress={handleCapture}
            disabled={isCapturing}
          >
            <View
              style={[
                styles.captureButtonInner,
                { backgroundColor: "#FFFFFF" },
                isCapturing && { opacity: 0.5 },
              ]}
            />
          </Pressable>

          <View style={styles.placeholderButton} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  permissionContainer: {
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: Spacing.xl,
  },
  permissionContent: {
    alignItems: "center",
    maxWidth: 320,
  },
  permissionIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  permissionTitle: {
    textAlign: "center",
    marginBottom: Spacing.md,
  },
  permissionText: {
    textAlign: "center",
    marginBottom: Spacing.xl,
  },
  permissionButton: {
    width: "100%",
    marginBottom: Spacing.md,
  },
  galleryLink: {
    padding: Spacing.sm,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "space-between",
  },
  topControls: {
    flexDirection: "row",
    justifyContent: "flex-end",
    paddingHorizontal: Spacing.lg,
  },
  flashButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
  },
  guideContainer: {
    alignItems: "center",
    paddingHorizontal: Spacing.xl,
  },
  guideFrame: {
    width: "100%",
    aspectRatio: 1.4,
    borderWidth: 2,
    borderStyle: "dashed",
    borderRadius: BorderRadius.md,
    position: "relative",
  },
  guideCorner: {
    position: "absolute",
    width: 20,
    height: 20,
    borderColor: "#FFFFFF",
  },
  topLeft: {
    top: -1,
    left: -1,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderTopLeftRadius: BorderRadius.md,
  },
  topRight: {
    top: -1,
    right: -1,
    borderTopWidth: 3,
    borderRightWidth: 3,
    borderTopRightRadius: BorderRadius.md,
  },
  bottomLeft: {
    bottom: -1,
    left: -1,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
    borderBottomLeftRadius: BorderRadius.md,
  },
  bottomRight: {
    bottom: -1,
    right: -1,
    borderBottomWidth: 3,
    borderRightWidth: 3,
    borderBottomRightRadius: BorderRadius.md,
  },
  guideText: {
    marginTop: Spacing.lg,
    fontSize: 14,
    textAlign: "center",
    textShadowColor: "rgba(0,0,0,0.5)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  bottomControls: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Spacing.xl,
  },
  galleryButton: {
    width: 54,
    height: 54,
    borderRadius: 27,
    justifyContent: "center",
    alignItems: "center",
  },
  captureButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 4,
    justifyContent: "center",
    alignItems: "center",
  },
  captureButtonInner: {
    width: 58,
    height: 58,
    borderRadius: 29,
  },
  captureButtonDisabled: {
    opacity: 0.5,
  },
  placeholderButton: {
    width: 54,
    height: 54,
  },
});
