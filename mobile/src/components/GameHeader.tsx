import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS, formatTime } from '../utils/config';

interface GameHeaderProps {
  round: number;
  maxRounds: number;
  myScore: number;
  opponentScore: number;
  timeRemaining: number;
  opponentName?: string;
}

export function GameHeader({
  round,
  maxRounds,
  myScore,
  opponentScore,
  timeRemaining,
  opponentName = 'Opponent',
}: GameHeaderProps) {
  const isLowTime = timeRemaining <= 30;
  const isCriticalTime = timeRemaining <= 10;

  return (
    <View style={styles.container}>
      {/* Round indicator */}
      <View style={styles.roundContainer}>
        <Text style={styles.roundLabel}>ROUND</Text>
        <Text style={styles.roundNumber}>{round}/{maxRounds}</Text>
      </View>

      {/* Timer */}
      <View style={[
        styles.timerContainer,
        isLowTime && styles.timerWarning,
        isCriticalTime && styles.timerCritical,
      ]}>
        <Text style={[
          styles.timer,
          isLowTime && styles.timerTextWarning,
          isCriticalTime && styles.timerTextCritical,
        ]}>
          {formatTime(timeRemaining)}
        </Text>
      </View>

      {/* Score */}
      <View style={styles.scoreContainer}>
        <View style={styles.scoreColumn}>
          <Text style={styles.scoreLabel}>YOU</Text>
          <Text style={[styles.score, styles.myScore]}>{myScore.toLocaleString()}</Text>
        </View>
        <Text style={styles.scoreDivider}>-</Text>
        <View style={styles.scoreColumn}>
          <Text style={styles.scoreLabel}>{opponentName.substring(0, 8).toUpperCase()}</Text>
          <Text style={[styles.score, styles.opponentScore]}>{opponentScore.toLocaleString()}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.backgroundCard,
    borderRadius: BORDER_RADIUS.lg,
    marginBottom: SPACING.md,
  },
  roundContainer: {
    alignItems: 'center',
  },
  roundLabel: {
    color: COLORS.textMuted,
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 1,
  },
  roundNumber: {
    color: COLORS.textPrimary,
    fontSize: 18,
    fontWeight: '700',
  },
  timerContainer: {
    backgroundColor: COLORS.backgroundLight,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.full,
    minWidth: 80,
    alignItems: 'center',
  },
  timerWarning: {
    backgroundColor: COLORS.warning + '30',
  },
  timerCritical: {
    backgroundColor: COLORS.error + '30',
  },
  timer: {
    color: COLORS.textPrimary,
    fontSize: 24,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  timerTextWarning: {
    color: COLORS.warning,
  },
  timerTextCritical: {
    color: COLORS.error,
  },
  scoreContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  scoreColumn: {
    alignItems: 'center',
    minWidth: 50,
  },
  scoreLabel: {
    color: COLORS.textMuted,
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  score: {
    fontSize: 16,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  myScore: {
    color: COLORS.primary,
  },
  opponentScore: {
    color: COLORS.error,
  },
  scoreDivider: {
    color: COLORS.textMuted,
    fontSize: 16,
    marginHorizontal: SPACING.xs,
  },
});

export default GameHeader;
