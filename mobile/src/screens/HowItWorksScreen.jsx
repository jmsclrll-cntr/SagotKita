import { Ionicons } from '@expo/vector-icons'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import BrandLogo from '../components/BrandLogo'
import { COLORS, RADII, hardShadow } from '../theme/tokens'

const STEPS = [
  {
    num: '1',
    title: 'I-upload',
    desc: 'Pick a PDF or photo, up to 10 MB (100 pages for Free accounts).',
  },
  {
    num: '2',
    title: 'Magtanong',
    desc: 'Type in Tagalog, English, or Taglish — or tap a smart suggestion.',
  },
  {
    num: '3',
    title: 'Basahin ang sagot',
    desc: 'Answers come strictly from your file, with supporting quotes.',
  },
  {
    num: '4',
    title: 'Tingnan ang pahina',
    desc: 'Tap the Page pill to jump right to the highlighted source.',
  },
]

const PERKS = [
  'Exact page citations',
  'Suggested follow-ups',
  'Saved chat history',
  'Reviewer mode',
]

export default function HowItWorksScreen({ onBack, onStartUpload }) {
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.topRow}>
        <BrandLogo size={18} markSize={26} />
        <Pressable onPress={onBack} style={styles.closeBtn}>
          <Ionicons name="close" size={18} color={COLORS.ink} />
        </Pressable>
      </View>

      <Text style={styles.heading}>Apat na hakbang, tapos.</Text>

      <View style={styles.stepsList}>
        {STEPS.map((step) => (
          <View key={step.num} style={styles.stepCard}>
            <View style={styles.stepBadge}>
              <Text style={styles.stepNum}>{step.num}</Text>
            </View>
            <View style={styles.stepText}>
              <Text style={styles.stepTitle}>{step.title}</Text>
              <Text style={styles.stepDesc}>{step.desc}</Text>
            </View>
          </View>
        ))}
      </View>

      <Text style={styles.sectionLabel}>Para sa mag-aaral</Text>
      <View style={styles.perksGrid}>
        {PERKS.map((perk) => (
          <View key={perk} style={styles.perkChip}>
            <Text style={styles.perkText}>{perk}</Text>
          </View>
        ))}
      </View>

      <Pressable
        onPress={onStartUpload}
        style={({ pressed }) => [
          styles.ctaBtn,
          pressed && { backgroundColor: COLORS.orangePressed },
        ]}
      >
        <Text style={styles.ctaText}>Simulan na</Text>
      </Pressable>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 28,
    gap: 16,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    borderColor: COLORS.ink,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heading: {
    fontSize: 28,
    fontWeight: '900',
    color: COLORS.green,
    letterSpacing: -0.6,
  },
  stepsList: { gap: 11 },
  stepCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.ink,
    borderRadius: RADII.md,
    padding: 13,
    ...hardShadow(3),
  },
  stepBadge: {
    width: 32,
    height: 32,
    borderRadius: 9,
    backgroundColor: COLORS.green,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNum: {
    fontSize: 15,
    fontWeight: '900',
    color: COLORS.white,
  },
  stepText: { flex: 1, gap: 2 },
  stepTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.ink,
  },
  stepDesc: {
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.muted,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '900',
    color: COLORS.ink,
    marginTop: 4,
  },
  perksGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  perkChip: {
    width: '47.5%',
    backgroundColor: COLORS.yellow,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    borderRadius: RADII.md,
    paddingVertical: 11,
    paddingHorizontal: 12,
    alignItems: 'center',
  },
  perkText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.ink,
    textAlign: 'center',
  },
  ctaBtn: {
    marginTop: 6,
    backgroundColor: COLORS.orange,
    borderWidth: 2,
    borderColor: COLORS.ink,
    borderRadius: RADII.md,
    paddingVertical: 15,
    alignItems: 'center',
    ...hardShadow(4),
  },
  ctaText: {
    fontSize: 15,
    fontWeight: '900',
    color: COLORS.ink,
  },
})
