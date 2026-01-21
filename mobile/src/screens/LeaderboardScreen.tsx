import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  RefreshControl,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, BORDER_RADIUS, getRankColor } from '../utils/config';
import { useAuthStore } from '../store/authStore';
import * as api from '../services/api';
import { LeaderboardEntry } from '../types';

export function LeaderboardScreen() {
  const { user } = useAuthStore();
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    loadLeaderboard();
  }, []);

  const loadLeaderboard = async () => {
    try {
      const data = await api.getLeaderboard(100);
      setLeaderboard(data);
    } catch (error) {
      console.error('Error loading leaderboard:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadLeaderboard();
    setIsRefreshing(false);
  };

  const getRankEmoji = (rank: number): string => {
    switch (rank) {
      case 1: return '🥇';
      case 2: return '🥈';
      case 3: return '🥉';
      default: return '';
    }
  };

  const renderItem = ({ item }: { item: LeaderboardEntry }) => {
    const isCurrentUser = item.id === user?.id;
    
    return (
      <View style={[styles.row, isCurrentUser && styles.currentUserRow]}>
        <View style={styles.rankContainer}>
          {item.rank <= 3 ? (
            <Text style={styles.rankEmoji}>{getRankEmoji(item.rank)}</Text>
          ) : (
            <Text style={[styles.rank, { color: getRankColor(item.rank) }]}>
              #{item.rank}
            </Text>
          )}
        </View>
        
        <View style={styles.userInfo}>
          <Text style={[styles.username, isCurrentUser && styles.currentUserText]}>
            {item.username}
            {isCurrentUser && ' (You)'}
          </Text>
          <Text style={styles.country}>{item.country || '🌍'}</Text>
        </View>
        
        <View style={styles.statsContainer}>
          <Text style={styles.elo}>{item.elo_rating}</Text>
          <Text style={styles.winRate}>{item.win_rate}% WR</Text>
        </View>
      </View>
    );
  };

  const ListHeader = () => (
    <View style={styles.header}>
      <LinearGradient
        colors={['#6366F1', '#4F46E5']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.headerGradient}
      >
        <Text style={styles.headerEmoji}>🏆</Text>
        <Text style={styles.headerTitle}>Global Leaderboard</Text>
        <Text style={styles.headerSubtitle}>Top 100 Players</Text>
      </LinearGradient>

      {/* Column Headers */}
      <View style={styles.columnHeaders}>
        <Text style={styles.columnHeader}>RANK</Text>
        <Text style={[styles.columnHeader, { flex: 1, textAlign: 'left', marginLeft: SPACING.md }]}>
          PLAYER
        </Text>
        <Text style={styles.columnHeader}>ELO</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      
      <FlatList
        data={leaderboard}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={ListHeader}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={COLORS.primary}
          />
        }
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  listContent: {
    paddingBottom: SPACING.xxl,
  },
  header: {
    marginBottom: SPACING.md,
  },
  headerGradient: {
    margin: SPACING.md,
    padding: SPACING.xl,
    borderRadius: BORDER_RADIUS.xl,
    alignItems: 'center',
  },
  headerEmoji: {
    fontSize: 48,
    marginBottom: SPACING.sm,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.white,
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginTop: SPACING.xs,
  },
  columnHeaders: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  columnHeader: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
    letterSpacing: 1,
    width: 60,
    textAlign: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border + '40',
  },
  currentUserRow: {
    backgroundColor: COLORS.primary + '20',
  },
  rankContainer: {
    width: 50,
    alignItems: 'center',
  },
  rank: {
    fontSize: 14,
    fontWeight: '700',
  },
  rankEmoji: {
    fontSize: 24,
  },
  userInfo: {
    flex: 1,
    marginLeft: SPACING.sm,
  },
  username: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  currentUserText: {
    color: COLORS.primary,
  },
  country: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  statsContainer: {
    alignItems: 'flex-end',
  },
  elo: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.primary,
  },
  winRate: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
});

export default LeaderboardScreen;
