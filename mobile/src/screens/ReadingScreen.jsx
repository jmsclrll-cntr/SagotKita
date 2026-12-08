import { Ionicons } from '@expo/vector-icons'
import { useEffect, useRef, useState } from 'react'
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native'
import BrandLogo from '../components/BrandLogo'
import { COLORS, RADII, hardShadow } from '../theme/tokens'

export default function ReadingScreen({ fileName, pages = 24, onDone }) {
  const [stage, setStage] = useState(1)
  const progress = useRef(new Animated.Value(0.25)).current

  useEffect(() => {
    Animated.timing(progress, {
      toValue: 1,
      duration: 2400,
      useNativeDriver: false,
    }).start()

    const t1 = setTimeout(() => setStage(2), 1100)
    const t2 = setTimeout(() => setStage(3), 2200)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [progress])

  const barWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['25%', '100%'],
  })

  const steps = [
    { label: 'Uploaded', done: true, active: false },
    {
      label: `Reading pages (${stage >= 2 ? pages : Math.ceil(pages * 0.6)} of ${pages})`,
      done: stage >= 2,
      active: stage === 1,
    },
    {
      label: 'Preparing overview & suggested questions',
      done: stage >= 3,
      active: stage === 2,
    },
  ]

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <BrandLogo size={18} markSize={26} />
      </View>

      <View style={styles.center}>
        <View style={styles.card}>
          {/* Animated mini document card */}
          <View style={styles.docThumb}>
            <View style={styles.thumbLine} />
            <View style={[styles.thumbLine, { width: '100%' }]} />
            <View
              style={[
                styles.thumbLine,
                { width: '75%', backgroundColor: COLORS.orange },
              ]}
            />
            <View style={[styles.thumbLine, { width: '85%' }]} />
          </View>

          <Text style={styles.heading}>Binabasa na ng SagotKita…</Text>
          <Text style={styles.fileName} numberOfLines={1}>
            {fileName}
          </Text>

          <View style={styles.track}>
            <Animated.View style={[styles.fill, { width: barWidth }]} />
          </View>

          <View style={styles.steps}>
            {steps.map((s) => (
              <View key={s.label} style={styles.stepRow}>
                {s.done ? (
                  <Ionicons
                    name="checkmark-circle"
                    size={18}
                    color={COLORS.green}
                  />
                ) : s.active ? (
                  <Ionicons name="ellipse" size={16} color={COLORS.orange} />
                ) : (
                  <Ionicons
                    name="ellipse-outline"
                    size={16}
                    color={COLORS.subtle}
                  />
                )}
                <Text
                  style={[
                    styles.stepLabel,
                    s.done && styles.stepDone,
                    s.active && styles.stepActive,
                  ]}
                >
                  {s.label}
                </Text>
              </View>
            ))}
          </View>
        </View>

        <Text style={styles.note}>
          This usually takes a few seconds. You can open the chat as soon as it
          is ready.
        </Text>

        <Pressable onPress={onDone} style={styles.doneLinkWrap}>
          <Text style={styles.doneLink}>Tapos na! Buksan ang chat →</Text>
        </Pressable>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  card: {
    width: '100%',
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.ink,
    borderRadius: RADII.xl,
    padding: 24,
    alignItems: 'center',
    gap: 12,
    ...hardShadow(6),
  },
  docThumb: {
    width: 58,
    height: 70,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.ink,
    backgroundColor: COLORS.bg,
    padding: 9,
    justifyContent: 'space-between',
  },
  thumbLine: {
    height: 5,
    width: '65%',
    borderRadius: 3,
    backgroundColor: '#D8D0BC',
  },
  heading: {
    fontSize: 21,
    fontWeight: '900',
    color: COLORS.green,
    textAlign: 'center',
  },
  fileName: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.muted,
    marginTop: -6,
  },
  track: {
    width: '100%',
    height: 11,
    borderRadius: RADII.pill,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    backgroundColor: COLORS.bg,
    overflow: 'hidden',
    marginTop: 4,
  },
  fill: {
    height: '100%',
    backgroundColor: COLORS.yellow,
    borderRadius: RADII.pill,
  },
  steps: {
    width: '100%',
    gap: 10,
    marginTop: 6,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  stepLabel: {
    flex: 1,
    fontSize: 13,
    color: COLORS.subtle,
  },
  stepDone: {
    color: COLORS.ink,
    fontWeight: '700',
  },
  stepActive: {
    color: COLORS.ink,
    fontWeight: '800',
  },
  note: {
    fontSize: 12,
    lineHeight: 18,
    color: COLORS.muted,
    textAlign: 'center',
    paddingHorizontal: 14,
  },
  doneLinkWrap: {
    paddingVertical: 8,
  },
  doneLink: {
    fontSize: 14,
    fontWeight: '900',
    color: COLORS.green,
    textDecorationLine: 'underline',
  },
})
