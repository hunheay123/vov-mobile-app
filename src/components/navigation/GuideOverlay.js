// src/components/navigation/GuideOverlay.js
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { angleToInstruction } from '../../utils/navigation/navigationUtils';

export function GuideOverlay({
  pointDescription,
  nextPointDistance,
  destinationDistance,
  relativeAngle,
  cameraReady,
  destination,
}) {
  return (
    <>
      {/* 상단 안내 텍스트 */}
      {pointDescription !== '' && (
        <View style={styles.topOverlay}>
          <Text style={styles.info}>{pointDescription}</Text>
          {nextPointDistance !== null && (
            <Text style={styles.next}>
              다음 안내까지 남은 거리: {nextPointDistance}m
            </Text>
          )}
          {destinationDistance !== null && (
            <Text style={styles.dest}>
              목적지까지 남은 거리: {destinationDistance}m
            </Text>
          )}
        </View>
      )}

      {/* 방위 화살표 */}
      {relativeAngle != null && (
        <View style={styles.directionContainer}>
          <View style={{ alignItems: 'center', transform: [{ rotate: `${relativeAngle}deg` }] }}>
            <View style={styles.arrow} />
            <View style={styles.arrowStem} />
          </View>
          <Text style={styles.directionText}>
            {angleToInstruction(relativeAngle)}
          </Text>
        </View>
      )}

      {/* 하단 오버레이 */}
      <View style={styles.bottomOverlay}>
        <Text style={styles.statusText}>
          {cameraReady ? '안내 중...' : '카메라 준비 중...'}
        </Text>
        {destination && (
          <Text style={styles.destinationText}>목적지: {destination}</Text>
        )}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  topOverlay: {
    position: 'absolute',
    top: 40,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 10,
  },
  info: {
    backgroundColor: 'rgba(0,0,0,0.7)',
    color: '#fff',
    fontSize: 22,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 5,
  },
  next: {
    backgroundColor: 'rgba(0,0,0,0.7)',
    color: '#FF8C42',
    fontSize: 16,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 6,
    marginBottom: 3,
  },
  dest: {
    backgroundColor: 'rgba(0,0,0,0.7)',
    color: '#4FC3F7',
    fontSize: 16,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 6,
  },
  directionContainer: {
    position: 'absolute',
    top: '45%',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 20,
  },
  arrow: {
    width: 0,
    height: 0,
    borderLeftWidth: 22,
    borderRightWidth: 22,
    borderBottomWidth: 30,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: '#FF8C42',
  },
  arrowStem: {
    width: 10,
    height: 64,
    backgroundColor: '#FF8C42',
    borderRadius: 5,
    marginTop: -2,
  },
  directionText: {
    color: '#FF8C42',
    marginTop: 8,
  },
  bottomOverlay: {
    position: 'absolute',
    bottom: 60,
    alignSelf: 'center',
    alignItems: 'center',
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 18,
    marginBottom: 5,
  },
  destinationText: {
    color: '#FF8C42',
    fontSize: 16,
    marginBottom: 10,
  },
});
