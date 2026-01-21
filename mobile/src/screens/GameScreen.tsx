import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  Alert,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { COLORS, SPACING, BORDER_RADIUS, GAME_CONFIG } from '../utils/config';
import { useGameStore } from '../store/gameStore';
import { useMultiplayer } from '../hooks/useMultiplayer';
import { StreetView } from '../components/StreetView';
import { GuessMap } from '../components/GuessMap';
import { GameHeader } from '../components/GameHeader';
import { Button } from '../components/Button';
import { GameStackParamList } from '../types';

type GameScreenProps = {
  navigation: NativeStackNavigationProp<GameStackParamList, 'Game'>;
  route: RouteProp<GameStackParamList, 'Game'>;
};

export function GameScreen({ navigation, route }: GameScreenProps) {
  const { matchId } = route.params;
  const [selectedGuess, setSelectedGuess] = useState<{ lat: number; lng: number } | null>(null);
  
  const {
    currentLocation,
    currentRound,
    timeRemaining,
    myScore,
    opponentScore,
    hasGuessed,
    opponentHasGuessed,
    matchComplete,
    tickTimer,
    setGuess,
  } = useGameStore();

  const { submitGuess, startRound } = useMultiplayer({
    onMatchReady: () => {
      // Start first round
      startRound(matchId, 1);
    },
    onOpponentDisconnected: (username) => {
      Alert.alert('Opponent Left', `${username} has disconnected from the match.`);
    },
  });

  // Timer effect
  useEffect(() => {
    if (timeRemaining > 0 && !hasGuessed) {
      const timer = setInterval(tickTimer, 1000);
      return () => clearInterval(timer);
    }
  }, [timeRemaining, hasGuessed]);

  // Auto-submit when time runs out
  useEffect(() => {
    if (timeRemaining === 0 && !hasGuessed && selectedGuess) {
      handleSubmitGuess();
    }
  }, [timeRemaining]);

  // Navigate to results when match complete
  useEffect(() => {
    if (matchComplete) {
      navigation.replace('Results', { matchId });
    }
  }, [matchComplete]);

  const handleSubmitGuess = useCallback(() => {
    if (!selectedGuess || hasGuessed) return;

    setGuess(selectedGuess.lat, selectedGuess.lng);
    submitGuess(matchId, currentRound, selectedGuess.lat, selectedGuess.lng);
  }, [selectedGuess, hasGuessed, matchId, currentRound]);

  if (!currentLocation) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar style="light" />
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingEmoji}>🌍</Text>
          <Text style={styles.loadingText}>Loading location...</Text>
          <Text style={styles.loadingSubtext}>Prepare to explore!</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      
      {/* Game Header */}
      <GameHeader
        round={currentRound}
        maxRounds={GAME_CONFIG.maxRounds}
        myScore={myScore}
        opponentScore={opponentScore}
        timeRemaining={timeRemaining}
      />

      {/* Street View */}
      <View style={styles.streetViewContainer}>
        <StreetView
          latitude={currentLocation.lat}
          longitude={currentLocation.lng}
        />
      </View>

      {/* Guess Map */}
      <View style={styles.mapSection}>
        <GuessMap
          selectedLocation={selectedGuess}
          onLocationSelect={setSelectedGuess}
          disabled={hasGuessed}
        />
      </View>

      {/* Status & Submit */}
      <View style={styles.footer}>
        {hasGuessed ? (
          <View style={styles.waitingContainer}>
            <Text style={styles.waitingText}>
              {opponentHasGuessed 
                ? '⏳ Calculating results...' 
                : '⏳ Waiting for opponent...'}
            </Text>
          </View>
        ) : (
          <Button
            title={selectedGuess ? 'Submit Guess 📍' : 'Select a location on the map'}
            onPress={handleSubmitGuess}
            disabled={!selectedGuess}
            size="large"
            fullWidth
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: SPACING.md,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingEmoji: {
    fontSize: 64,
    marginBottom: SPACING.md,
  },
  loadingText: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  loadingSubtext: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  streetViewContainer: {
    flex: 1,
    marginBottom: SPACING.md,
  },
  mapSection: {
    marginBottom: SPACING.md,
  },
  footer: {
    paddingBottom: SPACING.sm,
  },
  waitingContainer: {
    backgroundColor: COLORS.backgroundCard,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
  },
  waitingText: {
    fontSize: 16,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
});

export default GameScreen;
