import React from 'react';
import { View, StyleSheet } from 'react-native';

export default function WarningOverlay() {
  return <View style={styles.warningOverlay} pointerEvents="none" />;
}

const styles = StyleSheet.create({
  warningOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 0, 0, 0.5)',
    zIndex: 1000,
  },
});
