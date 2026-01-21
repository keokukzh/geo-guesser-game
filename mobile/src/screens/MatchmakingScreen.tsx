import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  Animated,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, BORDER_RADIUS } from '../utils/config';
import { useAuthStore } from '../store/authStore';
import { Button } from '../components/Button';
import * as api from '../services/api';
import { GameStackParamList, User } from '../types';

type MatchmakingScreenProps = {
  navigation: NativeStackNavigationProp<GameStackParamList, 'Matchmaking'>;
};

export function MatchmakingScreen({ navigation }: MatchmakingScreenProps) {
  const { user } = useAuthStore();
  const [status, setStatus] = useState<'searching' | 'found' | 'error'>('searching');
  const [opponent, setOpponent] = useState<User | null>(null);
  const [matchId, setMatchId] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(3);
  
  // Animation values
  const pulseAnim = new Animated.Value(1);
  const rotateAnim = new Animated.Value(0);

  useEffect(() => {
    // Start pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Start rotation animation
    Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 3000,
        useNativeDriver: true,
      })
    ).start();

    // Simulate matchmaking (in production, this would use WebSocket)
    const findMatch = async () => {
      try {
        // In a real app, this would be a matchmaking queue via WebSocket
        // For demo, we'll try to find a random opponent
        const leaderboard = await api.getLeaderboard(50);
        const otherPlayers = leaderboard.filter(p => p.id !== user?.id);
        
        if (otherPlayers.length > 0) {
          // Found potential opponent
          const randomOpponent = otherPlayers[Math.floor(Math.random() * otherPlayers.length)];
          
          setTimeout(() => {
            setOpponent(randomOpponent as unknown as User);
            setStatus('found');
            
            // Start countdown
            let count = 3;
            const countdownInterval = setInterval(() => {
              count--;
              setCountdown(count);
              if (count === 0) {
                clearInterval(countdownInterval);
                // Create match and navigate
                createMatchAndStart(randomOpponent.id);
              }
            }, 1000);
          }, 2000 + Math.random() * 3000); // Random delay 2-5 seconds
        } else {
          // No opponents found - show error after timeout
          setTimeout(() => {
            setStatus('error');
          }, 10000);
        }
      } catch (error) {
        console.error('Matchmaking error:', error);
        setStatus('error');
      }
    };

    findMatch();
  }, []);

  const createMatchAndStart = async (opponentId: string) => {
    try {
      const match = await api.createMatch(opponentId);
      setMatchId(match.id);
      navigation.replace('Game', { matchId: match.id });
    } catch (error) {
      console.error('Error creating match:', error);
      setStatus('error');
    }
  };

  const handleCancel = () => {
    navigation.goBack();
  };

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <LinearGradient
      colors={[COLORS.background, '#1a1a2e', COLORS.background]}
      style={styles.gradient}
    >
      <SafeAreaView style={styles.container}>
        <StatusBar style="light" />
        
        <View style={styles.content}>
          {status === 'searching' && (
            <>
              <Animated.View
                style={[
                  styles.searchingCircle,
                  {
                    transform: [{ scale: pulseAnim }],
                  },
                ]}
              >
                <Animated.Text
                  style={[
                    styles.searchingEmoji,
                    { transform: [{ rotate: spin }] },
                  ]}
                >
                  🌍
                </Animated.Text>
              </Animated.View>
              
              <Text style={styles.title}>Finding Opponent...</Text>
              <Text style={styles.subtitle}>
                Searching for players near your skill level
              </Text>
              
              <View style={styles.statsCard}>
                <View style={styles.statRow}>
                  <Text style={styles.statLabel}>Your ELO</Text>
                  <Text style={styles.statValue}>{user?.elo_rating || 1200}</Text>
                </View>
                <View style={styles.statRow}>
                  <Text style={styles.statLabel}>Search Range</Text>
                  <Text style={styles.statValue}>±200</Text>
                </View>
              </View>

              <ActivityIndicator size="large" color={COLORS.primary} style={styles.loader} />
            </>
          )}

          {status === 'found' && opponent && (
            <>
              <Text style={styles.foundEmoji}>⚔️</Text>
              
              <Text style={styles.title}>Opponent Found!</Text>
              
              <View style={styles.matchupContainer}>
                <View style={styles.playerCard}>
                  <Text style={styles.playerEmoji}>👤</Text>
                  <Text style={styles.playerName}>{user?.username}</Text>
                  <Text style={styles.playerElo}>{user?.elo_rating}</Text>
                </View>
                
                <Text style={styles.vs}>VS</Text>
                
                <View style={styles.playerCard}>
                  <Text style={styles.playerEmoji}>👤</Text>
                  <Text style={styles.playerName}>{opponent.username}</Text>
                  <Text style={styles.playerElo}>{opponent.elo_rating}</Text>
                </View>
              </View>

              <Text style={styles.countdown}>
                Starting in {countdown}...
              </Text>
            </>
          )}

          {status === 'error' && (
            <>
              <Text style={styles.errorEmoji}>😕</Text>
              <Text style={styles.title}>No Opponents Found</Text>
              <Text style={styles.subtitle}>
                Try again later or invite a friend to play
              </Text>
              <Button
                title="Try Again"
                onPress={() => {
                  setStatus('searching');
                }}
                style={styles.retryButton}
              />
            </>
          )}
        </View>

        {status === 'searching' && (
          <View style={styles.footer}>
            <Button
              title="Cancel"
              onPress={handleCancel}
              variant="ghost"
            />
          </View>
        )}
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
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.xl,
  },
  searchingCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: COLORS.primary + '20',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xl,
    borderWidth: 3,
    borderColor: COLORS.primary + '40',
  },
  searchingEmoji: {
    fontSize: 64,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.sm,
  },
  statsCard: {
    backgroundColor: COLORS.backgroundCard,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    marginTop: SPACING.xl,
    width: '100%',
    maxWidth: 280,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  statLabel: {
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  statValue: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  loader: {
    marginTop: SPACING.xl,
  },
  foundEmoji: {
    fontSize: 72,
    marginBottom: SPACING.lg,
  },
  matchupContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.xl,
    gap: SPACING.md,
  },
  playerCard: {
    backgroundColor: COLORS.backgroundCard,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    minWidth: 120,
  },
  playerEmoji: {
    fontSize: 36,
    marginBottom: SPACING.sm,
  },
  playerName: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '600',
  },
  playerElo: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: '700',
    marginTop: SPACING.xs,
  },
  vs: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.warning,
  },
  countdown: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.primary,
    marginTop: SPACING.xl,
  },
  errorEmoji: {
    fontSize: 72,
    marginBottom: SPACING.lg,
  },
  retryButton: {
    marginTop: SPACING.xl,
  },
  footer: {
    paddingHorizontal: SPACING.xl,
    paddingBottom: SPACING.lg,
  },
});

export default MatchmakingScreen;
