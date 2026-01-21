import React, { memo } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE, LatLng } from 'react-native-maps';
import { COLORS, BORDER_RADIUS, GOOGLE_MAPS_API_KEY } from '../utils/config';
import { haptics } from '../utils/haptics';

const { width } = Dimensions.get('window');

interface GuessMapProps {
  selectedLocation: LatLng | null;
  onLocationSelect: (location: LatLng) => void;
  disabled?: boolean;
  showActualLocation?: boolean;
  actualLocation?: LatLng;
  opponentGuess?: LatLng;
  style?: object;
}

export const GuessMap = memo(({
  selectedLocation,
  onLocationSelect,
  disabled = false,
  showActualLocation = false,
  actualLocation,
  opponentGuess,
  style,
}: GuessMapProps) => {
  const handleMapPress = (event: { nativeEvent: { coordinate: LatLng } }) => {
    if (!disabled) {
      haptics.selectionFeedback();
      onLocationSelect(event.nativeEvent.coordinate);
    }
  };

  return (
    <View style={[styles.container, style]}>
      <MapView
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        initialRegion={{
          latitude: 20,
          longitude: 0,
          latitudeDelta: 100,
          longitudeDelta: 100,
        }}
        onPress={handleMapPress}
        mapType="standard"
        showsUserLocation={false}
        showsCompass={false}
        showsScale={true}
        rotateEnabled={false}
        pitchEnabled={false}
      >
        {/* Player's guess marker */}
        {selectedLocation && (
          <Marker
            coordinate={selectedLocation}
            title="Your Guess"
            pinColor={COLORS.primary}
          >
            <View style={styles.markerContainer}>
              <View style={[styles.marker, styles.playerMarker]}>
                <Text style={styles.markerText}>📍</Text>
              </View>
            </View>
          </Marker>
        )}

        {/* Actual location marker (shown after round complete) */}
        {showActualLocation && actualLocation && (
          <Marker
            coordinate={actualLocation}
            title="Actual Location"
          >
            <View style={styles.markerContainer}>
              <View style={[styles.marker, styles.actualMarker]}>
                <Text style={styles.markerText}>🎯</Text>
              </View>
            </View>
          </Marker>
        )}

        {/* Opponent's guess marker */}
        {showActualLocation && opponentGuess && (
          <Marker
            coordinate={opponentGuess}
            title="Opponent's Guess"
          >
            <View style={styles.markerContainer}>
              <View style={[styles.marker, styles.opponentMarker]}>
                <Text style={styles.markerText}>👤</Text>
              </View>
            </View>
          </Marker>
        )}
      </MapView>

      {/* Instructions overlay */}
      {!disabled && !selectedLocation && (
        <View style={styles.instructionOverlay}>
          <Text style={styles.instructionText}>Tap on the map to place your guess</Text>
        </View>
      )}

      {disabled && (
        <View style={styles.disabledOverlay} />
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: 250,
    borderRadius: BORDER_RADIUS.lg,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: COLORS.border,
  },
  map: {
    width: '100%',
    height: '100%',
  },
  markerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  marker: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  playerMarker: {
    backgroundColor: COLORS.primary,
  },
  actualMarker: {
    backgroundColor: COLORS.success,
  },
  opponentMarker: {
    backgroundColor: COLORS.error,
  },
  markerText: {
    fontSize: 20,
  },
  instructionOverlay: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    right: 10,
    backgroundColor: COLORS.overlay,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: BORDER_RADIUS.sm,
  },
  instructionText: {
    color: COLORS.white,
    fontSize: 14,
    textAlign: 'center',
  },
  disabledOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
});

export default GuessMap;
