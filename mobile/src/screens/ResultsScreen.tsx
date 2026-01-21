import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, BORDER_RADIUS, formatDistance, getRankColor } from '../utils/config';
import { useAuthStore } from '../store/authStore';
import { useGameStore } from '../store/gameStore';
import { Button } from '../components/Button';
import { GameStackParamList } from '../types';

type ResultsScreenProps = {
  navigation: NativeStackNavigationProp<GameStackParamList, 'Results'>;
  route: RouteProp<GameStackParamList, 'Results'>;
};

export function ResultsScreen({ navigation, route }: ResultsScreenProps) {
  const { user } = useAuthStore();
  const {
    myScore,
    opponentScore,
    roundResults,
    winnerId,
    currentMatch,
    resetGame,
  } = useGameStore();

  const isWinner = winnerId === user?.id;
  const isDraw = myScore === opponentScore;

  const handlePlayAgain = () => {
    resetGame();
    navigation.replace('Matchmaking');
  };

  const handleGoHome = () => {
    resetGame();
    navigation.getParent()?.goBack();
  };

  return (
    <LinearGradient
      colors={isWinner ? ['#059669', '#1a1a2e', COLORS.background] : ['#DC2626', '#1a1a2e', COLORS.background]}
      style={styles.gradient}
    >
      <SafeAreaView style={styles.container}>
        <StatusBar style="light" />
        
        <ScrollView 
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Result Banner */}
          <View style={styles.resultBanner}>
            <Text style={styles.resultEmoji}>
              {isDraw ? '🤝' : isWinner ? '🏆' : '😔'}
            </Text>
            <Text style={styles.resultText}>
              {isDraw ? 'DRAW!' : isWinner ? 'VICTORY!' : 'DEFEAT'}
            </Text>
            <Text style={styles.resultSubtext}>
              {isDraw 
                ? 'Great minds think alike!' 
                : isWinner 
                  ? 'You outplayed your opponent!' 
                  : 'Better luck next time!'
              }
            </Text>
          </View>

          {/* Final Score */}
          <View style={styles.scoreCard}>
            <View style={styles.scorePlayer}>
              <Text style={styles.scoreLabel}>YOU</Text>
              <Text style={[styles.scoreValue, isWinner && styles.winnerScore]}>
                {myScore.toLocaleString()}
              </Text>
            </View>
            <View style={styles.scoreDivider}>
              <Text style={styles.scoreDividerText}>-</Text>
            </View>
            <View style={styles.scorePlayer}>
              <Text style={styles.scoreLabel}>OPPONENT</Text>
              <Text style={[styles.scoreValue, !isWinner && !isDraw && styles.winnerScore]}>
                {opponentScore.toLocaleString()}
              </Text>
            </View>
          </View>

          {/* Round Breakdown */}
          <View style={styles.roundsSection}>
            <Text style={styles.sectionTitle}>Round Breakdown</Text>
            
            {roundResults.map((round, index) => (
              <View key={index} style={styles.roundCard}>
                <View style={styles.roundHeader}>
                  <Text style={styles.roundNumber}>Round {round.roundNumber}</Text>
                  <Text style={[
                    styles.roundWinner,
                    round.myScore > round.opponentScore 
                      ? styles.roundWin 
                      : round.myScore < round.opponentScore 
                        ? styles.roundLoss 
                        : styles.roundDraw
                  ]}>
                    {round.myScore > round.opponentScore 
                      ? '+' + (round.myScore - round.opponentScore)
                      : round.myScore < round.opponentScore
                        ? (round.myScore - round.opponentScore)
                        : 'TIED'
                    }
                  </Text>
                </View>
                
                <View style={styles.roundDetails}>
                  <View style={styles.roundPlayer}>
                    <Text style={styles.roundPlayerLabel}>You</Text>
                    <Text style={styles.roundDistance}>{formatDistance(round.myDistance)}</Text>
                    <Text style={[styles.roundScore, round.myScore >= round.opponentScore && styles.highlight]}>
                      {round.myScore} pts
                    </Text>
                  </View>
                  
                  <View style={styles.roundPlayer}>
                    <Text style={styles.roundPlayerLabel}>Opponent</Text>
                    <Text style={styles.roundDistance}>{formatDistance(round.opponentDistance)}</Text>
                    <Text style={[styles.roundScore, round.opponentScore > round.myScore && styles.highlight]}>
                      {round.opponentScore} pts
                    </Text>
                  </View>
                </View>
              </View>
            ))}
          </View>

          {/* ELO Change (placeholder) */}
          <View style={styles.eloSection}>
            <Text style={styles.sectionTitle}>Rating Change</Text>
            <View style={styles.eloCard}>
              <Text style={[styles.eloChange, isWinner ? styles.eloUp : styles.eloDown]}>
                {isWinner ? '+25' : isDraw ? '+0' : '-20'}
              </Text>
              <Text style={styles.eloLabel}>ELO</Text>
            </View>
          </View>

          {/* Actions */}
          <View style={styles.actions}>
            <Button
              title="🎮 Play Again"
              onPress={handlePlayAgain}
              size="large"
              fullWidth
              style={styles.playAgainButton}
            />
            <Button
              title="Back to Home"
              onPress={handleGoHome}
              variant="outline"
              fullWidth
            />
          </View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },
  resultBanner: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
  resultEmoji: {
    fontSize: 80,
    marginBottom: SPACING.md,
  },
  resultText: {
    fontSize: 40,
    fontWeight: '900',
    color: COLORS.white,
    letterSpacing: 2,
  },
  resultSubtext: {
    fontSize: 16,
    color: COLORS.textSecondary,
    marginTop: SPACING.sm,
  },
  scoreCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.backgroundCard,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  scorePlayer: {
    flex: 1,
    alignItems: 'center',
  },
  scoreLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
    letterSpacing: 1,
  },
  scoreValue: {
    fontSize: 36,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginTop: SPACING.sm,
  },
  winnerScore: {
    color: COLORS.success,
  },
  scoreDivider: {
    justifyContent: 'center',
    paddingHorizontal: SPACING.md,
  },
  scoreDividerText: {
    fontSize: 24,
    color: COLORS.textMuted,
  },
  roundsSection: {
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
  },
  roundCard: {
    backgroundColor: COLORS.backgroundCard,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  roundHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
    paddingBottom: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border + '40',
  },
  roundNumber: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  roundWinner: {
    fontSize: 14,
    fontWeight: '700',
  },
  roundWin: {
    color: COLORS.success,
  },
  roundLoss: {
    color: COLORS.error,
  },
  roundDraw: {
    color: COLORS.textMuted,
  },
  roundDetails: {
    flexDirection: 'row',
  },
  roundPlayer: {
    flex: 1,
    alignItems: 'center',
  },
  roundPlayerLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginBottom: SPACING.xs,
  },
  roundDistance: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  roundScore: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  highlight: {
    color: COLORS.primary,
  },
  eloSection: {
    marginBottom: SPACING.xl,
  },
  eloCard: {
    backgroundColor: COLORS.backgroundCard,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
  },
  eloChange: {
    fontSize: 32,
    fontWeight: '800',
  },
  eloUp: {
    color: COLORS.success,
  },
  eloDown: {
    color: COLORS.error,
  },
  eloLabel: {
    fontSize: 18,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  actions: {
    gap: SPACING.sm,
  },
  playAgainButton: {
    marginBottom: SPACING.sm,
  },
});

export default ResultsScreen;
