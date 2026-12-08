import { useEffect, useRef } from 'react'
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native'
import { BrandMark } from '../components/BrandLogo'
import { COLORS, RADII, hardShadow } from '../theme/tokens'

export default function SplashScreen({ onContinue }) {
  const progress = useRef(new Animated.Value(0.15)).current

  useEffect(() => {
    Animated.timing(progress, {
      toValue: 1,
      duration: 1600,
      useNativeDriver: false,
    }).start()
  }, [progress])

  const barWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['15%', '100%'],
  })

  return (
    <View style={styles.container}>
      {/* Subtle decorative warm circles */}
      <View style={styles.circleTopRight} />
      <View style={styles.circleBottomLeft} />

      <View style={styles.center}>
        <BrandMark size={74} elevated />

        <Text style={styles.title}>
          <Text style={{ color: COLORS.ink }}>Sagot</Text>
          <Text style={{ color: COLORS.orange }}>Kita</Text>
        </Text>

        <Text style={styles.subtitle}>Tanong mo, sagot kita.</Text>
      </View>

      <View style={styles.bottom}>
        <View style={styles.progressTrack}>
          <Animated.View style={[styles.progressFill, { width: barWidth }]} />
        </View>
        <Text style={styles.loadingText}>Naglo-load…</Text>

        <Pressable
          onPress={onContinue}
          style={({ pressed }) => [
            styles.continueBtn,
            pressed && { opacity: 0.85 },
          ]}
        >
          <Text style={styles.continueText}>Magpatuloy</Text>
        </Pressable>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
    justifyContent: 'space-between',
    paddingHorizontal: 28,
    paddingTop: 80,
    paddingBottom: 48,
    overflow: 'hidden',
  },
  circleTopRight: {
    position: 'absolute',
    top: -50,
    right: -50,
    width: 210,
    height: 210,
    borderRadius: 105,
    backgroundColor: '#F4E8CD',
  },
  circleBottomLeft: {
    position: 'absolute',
    bottom: -70,
    left: -60,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: '#F4E8CD',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  title: {
    fontSize: 34,
    fontWeight: '900',
    letterSpacing: -0.8,
    marginTop: 4,
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.muted,
  },
  bottom: {
    alignItems: 'center',
    gap: 10,
  },
  progressTrack: {
    width: '100%',
    height: 10,
    borderRadius: RADII.pill,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    backgroundColor: COLORS.white,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.orange,
    borderRadius: RADII.pill,
  },
  loadingText: {
    fontSize: 12,
    color: COLORS.muted,
    marginBottom: 8,
  },
  continueBtn: {
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: RADII.pill,
    borderWidth: 2,
    borderColor: COLORS.ink,
    backgroundColor: COLORS.white,
    ...hardShadow(3),
  },
  continueText: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.ink,
  },
})
