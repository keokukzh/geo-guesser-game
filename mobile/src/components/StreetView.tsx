import React, { useRef, useState, memo } from 'react';
import { View, StyleSheet, Dimensions, Platform } from 'react-native';
import { WebView } from 'react-native-webview';
import { GOOGLE_MAPS_API_KEY, COLORS, BORDER_RADIUS } from '../utils/config';

const { width, height } = Dimensions.get('window');

interface StreetViewProps {
  latitude: number;
  longitude: number;
  heading?: number;
  pitch?: number;
  zoom?: number;
  style?: object;
}

export const StreetView = memo(({
  latitude,
  longitude,
  heading = 0,
  pitch = 0,
  zoom = 1,
  style,
}: StreetViewProps) => {
  const webViewRef = useRef<WebView>(null);
  const [isLoading, setIsLoading] = useState(true);

  // HTML content for Street View embed
  const streetViewHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        html, body { width: 100%; height: 100%; overflow: hidden; }
        #street-view { width: 100%; height: 100%; }
        .loading {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          color: white;
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 16px;
        }
      </style>
    </head>
    <body>
      <div id="street-view"></div>
      <script>
        let panorama;
        
        function initStreetView() {
          panorama = new google.maps.StreetViewPanorama(
            document.getElementById('street-view'),
            {
              position: { lat: ${latitude}, lng: ${longitude} },
              pov: {
                heading: ${heading},
                pitch: ${pitch}
              },
              zoom: ${zoom},
              addressControl: false,
              showRoadLabels: false,
              zoomControl: true,
              panControl: true,
              fullscreenControl: false,
              motionTracking: false,
              motionTrackingControl: false,
              linksControl: true,
              enableCloseButton: false,
              imageDateControl: false,
              imageDateControl: false,
            }
          );
          
          // Hide UI elements that could give hints
          panorama.addListener('pano_changed', function() {
            // Notify React Native that panorama loaded
            if (window.ReactNativeWebView) {
              window.ReactNativeWebView.postMessage(JSON.stringify({
                type: 'panorama_loaded',
                panoId: panorama.getPano()
              }));
            }
          });
        }
      </script>
      <script 
        src="https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}&callback=initStreetView"
        async 
        defer
      ></script>
    </body>
    </html>
  `;

  const handleMessage = (event: { nativeEvent: { data: string } }) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'panorama_loaded') {
        setIsLoading(false);
      }
    } catch (e) {
      console.error('Error parsing WebView message:', e);
    }
  };

  return (
    <View style={[styles.container, style]}>
      <WebView
        ref={webViewRef}
        source={{ html: streetViewHtml }}
        style={styles.webview}
        scrollEnabled={false}
        bounces={false}
        onMessage={handleMessage}
        onLoadEnd={() => setIsLoading(false)}
        originWhitelist={['*']}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        allowsInlineMediaPlayback={true}
        mediaPlaybackRequiresUserAction={false}
        startInLoadingState={true}
        renderLoading={() => (
          <View style={styles.loadingContainer}>
            <View style={styles.loadingPulse} />
          </View>
        )}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: height * 0.45,
    borderRadius: BORDER_RADIUS.lg,
    overflow: 'hidden',
    backgroundColor: COLORS.backgroundCard,
  },
  webview: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  loadingContainer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.backgroundCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingPulse: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.primary,
    opacity: 0.5,
  },
});

export default StreetView;
