import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

/**
 * Haptic feedback utilities for the GeoGuessr Mobile App
 * Provides tactile feedback for enhanced user experience
 */

// Check if haptics are available
const isHapticsAvailable = Platform.OS === 'ios' || Platform.OS === 'android';

/**
 * Light impact - for UI selections, toggles
 */
export const lightImpact = async () => {
  if (isHapticsAvailable) {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }
};

/**
 * Medium impact - for button presses, confirmations
 */
export const mediumImpact = async () => {
  if (isHapticsAvailable) {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  }
};

/**
 * Heavy impact - for significant actions, errors
 */
export const heavyImpact = async () => {
  if (isHapticsAvailable) {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
  }
};

/**
 * Success notification - for completed actions, wins
 */
export const successNotification = async () => {
  if (isHapticsAvailable) {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }
};

/**
 * Warning notification - for alerts, timer warnings
 */
export const warningNotification = async () => {
  if (isHapticsAvailable) {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  }
};

/**
 * Error notification - for failures, losses
 */
export const errorNotification = async () => {
  if (isHapticsAvailable) {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
  }
};

/**
 * Selection feedback - for list selections, picker changes
 */
export const selectionFeedback = async () => {
  if (isHapticsAvailable) {
    await Haptics.selectionAsync();
  }
};

// Game-specific haptic patterns
export const haptics = {
  // UI interactions
  buttonPress: mediumImpact,
  tabSwitch: lightImpact,
  toggle: selectionFeedback,
  
  // Game events
  guessPlaced: mediumImpact,
  roundComplete: successNotification,
  matchStart: heavyImpact,
  matchWin: successNotification,
  matchLoss: errorNotification,
  
  // Timer events
  timerWarning: warningNotification,
  timerExpired: errorNotification,
  
  // Navigation
  screenTransition: lightImpact,
  selectionFeedback: selectionFeedback,
};

export default haptics;
