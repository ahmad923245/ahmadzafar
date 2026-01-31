/**
 * ScanSafe - ScanOverlay Component
 * Camera overlay with scan frame and instructions
 */

import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  Animated,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { LAYOUT, TYPOGRAPHY } from '../constants';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const FRAME_SIZE = LAYOUT.scanFrameSize;
const CORNER_SIZE = 30;
const CORNER_WIDTH = 4;

interface ScanOverlayProps {
  isScanning?: boolean;
  message?: string;
}

export function ScanOverlay({
  isScanning = true,
  message = 'Position QR code within the frame',
}: ScanOverlayProps): React.JSX.Element {
  const { colors } = useTheme();
  const scanLineAnim = useRef(new Animated.Value(0)).current;

  // Animate scan line
  useEffect(() => {
    if (isScanning) {
      const animation = Animated.loop(
        Animated.sequence([
          Animated.timing(scanLineAnim, {
            toValue: 1,
            duration: 2000,
            useNativeDriver: true,
          }),
          Animated.timing(scanLineAnim, {
            toValue: 0,
            duration: 2000,
            useNativeDriver: true,
          }),
        ])
      );
      animation.start();
      return () => animation.stop();
    }
  }, [isScanning, scanLineAnim]);

  const scanLineTranslateY = scanLineAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, FRAME_SIZE - 4],
  });

  // Corner component
  const Corner = ({ position }: { position: 'tl' | 'tr' | 'bl' | 'br' }) => {
    const isTop = position.includes('t');
    const isLeft = position.includes('l');

    return (
      <View
        style={[
          styles.corner,
          {
            top: isTop ? -CORNER_WIDTH / 2 : undefined,
            bottom: !isTop ? -CORNER_WIDTH / 2 : undefined,
            left: isLeft ? -CORNER_WIDTH / 2 : undefined,
            right: !isLeft ? -CORNER_WIDTH / 2 : undefined,
            borderTopWidth: isTop ? CORNER_WIDTH : 0,
            borderBottomWidth: !isTop ? CORNER_WIDTH : 0,
            borderLeftWidth: isLeft ? CORNER_WIDTH : 0,
            borderRightWidth: !isLeft ? CORNER_WIDTH : 0,
            borderColor: colors.primary,
          },
        ]}
      />
    );
  };

  return (
    <View style={styles.container}>
      {/* Top overlay */}
      <View
        style={[
          styles.overlay,
          styles.overlayTop,
          { backgroundColor: colors.scanOverlay },
        ]}
      />

      {/* Middle row */}
      <View style={styles.middleRow}>
        {/* Left overlay */}
        <View
          style={[
            styles.overlay,
            styles.overlaySide,
            { backgroundColor: colors.scanOverlay },
          ]}
        />

        {/* Scan frame */}
        <View style={styles.frameContainer}>
          <View style={[styles.frame, { borderColor: colors.border + '40' }]}>
            {/* Corners */}
            <Corner position="tl" />
            <Corner position="tr" />
            <Corner position="bl" />
            <Corner position="br" />

            {/* Animated scan line */}
            {isScanning && (
              <Animated.View
                style={[
                  styles.scanLine,
                  {
                    backgroundColor: colors.primary,
                    transform: [{ translateY: scanLineTranslateY }],
                  },
                ]}
              />
            )}
          </View>
        </View>

        {/* Right overlay */}
        <View
          style={[
            styles.overlay,
            styles.overlaySide,
            { backgroundColor: colors.scanOverlay },
          ]}
        />
      </View>

      {/* Bottom overlay */}
      <View
        style={[
          styles.overlay,
          styles.overlayBottom,
          { backgroundColor: colors.scanOverlay },
        ]}
      >
        {/* Message */}
        <View style={styles.messageContainer}>
          <Text style={styles.message}>{message}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1,
  },
  overlay: {
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  overlayTop: {
    flex: 1,
    width: '100%',
  },
  overlayBottom: {
    flex: 1,
    width: '100%',
  },
  middleRow: {
    flexDirection: 'row',
    height: FRAME_SIZE,
  },
  overlaySide: {
    flex: 1,
    height: FRAME_SIZE,
  },
  frameContainer: {
    width: FRAME_SIZE,
    height: FRAME_SIZE,
  },
  frame: {
    width: FRAME_SIZE,
    height: FRAME_SIZE,
    borderWidth: 1,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: CORNER_SIZE,
    height: CORNER_SIZE,
  },
  scanLine: {
    position: 'absolute',
    left: 8,
    right: 8,
    height: 2,
    borderRadius: 1,
    opacity: 0.8,
  },
  messageContainer: {
    paddingTop: 32,
    alignItems: 'center',
  },
  message: {
    color: '#ffffff',
    fontSize: TYPOGRAPHY.body.fontSize,
    textAlign: 'center',
    opacity: 0.9,
  },
});

export default ScanOverlay;
