import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, SPACING, BORDER_RADIUS } from '../utils/config';
import { useAuthStore } from '../store/authStore';
import { Button } from '../components/Button';
import * as api from '../services/api';
import { Match } from '../types';

type RootNavigation = NativeStackNavigationProp<{ Main: undefined; Game: undefined }>;

export function HomeScreen() {
  const navigation = useNavigation<RootNavigation>();
  const { user, refreshUser } = useAuthStore();
  const [recentMatches, setRecentMatches] = useState<Match[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      await refreshUser();
      const matches = await api.getMatchHistory(5);
      setRecentMatches(matches);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadData();
    setIsRefreshing(false);
  };

  const winRate = user && user.total_games > 0
    ? Math.round((user.wins / user.total_games) * 100)
    : 0;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={COLORS.primary}
          />
        }
      >
        {/* Welcome Header */}
        <View style={styles.header}>
          <Text style={styles.greeting}>Welcome back,</Text>
          <Text style={styles.username}>{user?.username || 'Player'} 👋</Text>
        </View>

        {/* Stats Cards */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <LinearGradient
              colors={['#6366F1', '#4F46E5']}
              style={styles.statGradient}
            >
              <Text style={styles.statValue}>{user?.elo_rating || 1200}</Text>
              <Text style={styles.statLabel}>ELO Rating</Text>
            </LinearGradient>
          </View>

          <View style={styles.statCard}>
            <LinearGradient
              colors={['#10B981', '#059669']}
              style={styles.statGradient}
            >
              <Text style={styles.statValue}>{winRate}%</Text>
              <Text style={styles.statLabel}>Win Rate</Text>
            </LinearGradient>
          </View>

          <View style={styles.statCard}>
            <LinearGradient
              colors={['#F59E0B', '#D97706']}
              style={styles.statGradient}
            >
              <Text style={styles.statValue}>{user?.total_games || 0}</Text>
              <Text style={styles.statLabel}>Games</Text>
            </LinearGradient>
          </View>
        </View>

        {/* Play Button */}
        <View style={styles.playSection}>
          <LinearGradient
            colors={[COLORS.backgroundCard, COLORS.backgroundLight]}
            style={styles.playCard}
          >
            <Text style={styles.playTitle}>Ready for a challenge?</Text>
            <Text style={styles.playSubtitle}>
              Compete against players worldwide
            </Text>
            <Button
              title="🎮 Start Game"
              onPress={() => navigation.navigate('Game')}
              size="large"
              fullWidth
              style={styles.playButton}
            />
            <Button
              title="🎯 Practice Mode"
              onPress={() => navigation.navigate('Game')}
              variant="outline"
              size="medium"
              fullWidth
              style={styles.practiceButton}
            />
          </LinearGradient>
        </View>

        {/* Quick Stats Row */}
        <View style={styles.quickStats}>
          <View style={styles.quickStatItem}>
            <Text style={styles.quickStatValue}>{user?.wins || 0}</Text>
            <Text style={styles.quickStatLabel}>Wins</Text>
          </View>
          <View style={styles.quickStatDivider} />
          <View style={styles.quickStatItem}>
            <Text style={styles.quickStatValue}>{(user?.total_games || 0) - (user?.wins || 0)}</Text>
            <Text style={styles.quickStatLabel}>Losses</Text>
          </View>
          <View style={styles.quickStatDivider} />
          <View style={styles.quickStatItem}>
            <Text style={styles.quickStatValue}>{user?.country || '🌍'}</Text>
            <Text style={styles.quickStatLabel}>Country</Text>
          </View>
        </View>

        {/* Recent Matches */}
        <View style={styles.recentSection}>
          <Text style={styles.sectionTitle}>Recent Matches</Text>
          {recentMatches.length > 0 ? (
            recentMatches.map((match, index) => (
              <TouchableOpacity key={match.id || index} style={styles.matchCard}>
                <View style={styles.matchInfo}>
                  <Text style={styles.matchOpponent}>
                    vs {match.player1_id === user?.id ? 'Player 2' : 'Player 1'}
                  </Text>
                  <Text style={styles.matchDate}>
                    {new Date(match.ended_at || match.started_at).toLocaleDateString()}
                  </Text>
                </View>
                <View style={styles.matchResult}>
                  <Text style={[
                    styles.matchScore,
                    match.winner_id === user?.id ? styles.matchWin : styles.matchLoss,
                  ]}>
                    {match.winner_id === user?.id ? 'WIN' : 'LOSS'}
                  </Text>
                  <Text style={styles.matchPoints}>
                    {match.player1_id === user?.id 
                      ? match.player1_score 
                      : match.player2_score} pts
                  </Text>
                </View>
              </TouchableOpacity>
            ))
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>🎮</Text>
              <Text style={styles.emptyText}>No matches yet</Text>
              <Text style={styles.emptySubtext}>Start playing to see your history</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: SPACING.xxl,
  },
  header: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  greeting: {
    fontSize: 16,
    color: COLORS.textSecondary,
  },
  username: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: SPACING.xs,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.lg,
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  statCard: {
    flex: 1,
    borderRadius: BORDER_RADIUS.lg,
    overflow: 'hidden',
  },
  statGradient: {
    padding: SPACING.md,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.white,
  },
  statLabel: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.8)',
    marginTop: SPACING.xs,
    fontWeight: '500',
  },
  playSection: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  playCard: {
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  playTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  playSubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.xs,
    marginBottom: SPACING.lg,
  },
  playButton: {
    marginBottom: SPACING.sm,
  },
  practiceButton: {},
  quickStats: {
    flexDirection: 'row',
    marginHorizontal: SPACING.lg,
    backgroundColor: COLORS.backgroundCard,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
  },
  quickStatItem: {
    flex: 1,
    alignItems: 'center',
  },
  quickStatValue: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  quickStatLabel: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: SPACING.xs,
  },
  quickStatDivider: {
    width: 1,
    backgroundColor: COLORS.border,
    marginVertical: SPACING.xs,
  },
  recentSection: {
    paddingHorizontal: SPACING.lg,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
  },
  matchCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.backgroundCard,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  matchInfo: {},
  matchOpponent: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  matchDate: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: SPACING.xs,
  },
  matchResult: {
    alignItems: 'flex-end',
  },
  matchScore: {
    fontSize: 14,
    fontWeight: '700',
  },
  matchWin: {
    color: COLORS.success,
  },
  matchLoss: {
    color: COLORS.error,
  },
  matchPoints: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  emptyState: {
    alignItems: 'center',
    padding: SPACING.xl,
    backgroundColor: COLORS.backgroundCard,
    borderRadius: BORDER_RADIUS.lg,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: SPACING.md,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  emptySubtext: {
    fontSize: 14,
    color: COLORS.textMuted,
    marginTop: SPACING.xs,
  },
});

export default HomeScreen;
