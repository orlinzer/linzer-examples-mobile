import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

export async function triggerSelectionHaptic(): Promise<void> {
  if (Platform.OS === "web") {
    return;
  }
  try {
    await Haptics.selectionAsync();
  } catch {
    // Ignore unsupported devices or simulator environments.
  }
}

export async function triggerSuccessHaptic(): Promise<void> {
  if (Platform.OS === "web") {
    return;
  }
  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  } catch {
    // Ignore unsupported devices or simulator environments.
  }
}
