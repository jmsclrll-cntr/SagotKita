import { Ionicons } from '@expo/vector-icons'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import AvatarIcon from '../components/AvatarIcon'
import BrandLogo from '../components/BrandLogo'
import { COLORS, RADII, hardShadow } from '../theme/tokens'

export default function HomeScreen({
  user,
  onOpenUpload,
  onOpenHowItWorks,
  onOpenSignIn,
  onOpenProfile,
  onQuickDemoChat,
}) {
  const remaining = user
    ? Math.max(0, user.questionsLimit - user.questionsToday)
    : 5

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Top Bar */}
      <View style={styles.header}>
        <BrandLogo size={20} markSize={28} />

        {user ? (
          <Pressable onPress={onOpenProfile} style={styles.userPill}>
            <View style={styles.avatarRing}>
              <AvatarIcon avatarId={user.avatar} size={24} />
            </View>
            <Text style={styles.userPillText} numberOfLines={1}>
              {remaining} left
            </Text>
          </Pressable>
        ) : (
          <Pressable onPress={onOpenSignIn} style={styles.signInPill}>
            <Text style={styles.signInText}>Sign in</Text>
          </Pressable>
        )}
      </View>

      {/* Hero */}
      <View style={styles.hero}>
        <Text style={styles.titleGreen}>Tanong mo,</Text>
        <Text style={styles.titleOrange}>sagot kita.</Text>
        <Text style={styles.subtitle}>
          Drop in a PDF or image and ask away. Answers come from your file, with
          the page number to prove it.
        </Text>

        <Pressable
          onPress={onOpenUpload}
          style={({ pressed }) => [
            styles.uploadBtn,
            pressed && { backgroundColor: COLORS.orangePressed },
          ]}
        >
          <Ionicons name="cloud-upload-outline" size={20} color={COLORS.ink} />
          <Text style={styles.uploadBtnText}>Upload your PDF</Text>
        </Pressable>

        <Text style={styles.caption}>
          PDF or image, up to 10 MB.{' '}
          {user
            ? `Signed in as ${user.email}.`
            : 'Sign in to unlock saved PDFs and chat history.'}
        </Text>
      </View>

      {/* Interactive Mini Preview Card (matches guide screen 05) */}
      <View style={styles.previewWrap}>
        <View style={styles.docCard}>
          <View style={styles.docHeader}>
            <Text style={styles.docName}>sample-handbook.pdf</Text>
            <View style={styles.pageTag}>
              <Text style={styles.pageTagText}>Page 5</Text>
            </View>
          </View>

          <View style={styles.barLong} />
          <View style={styles.barHighlight}>
            <Text style={styles.barHighlightText}>
              Standard office hours run from 8:00 AM to 5:00 PM daily.
            </Text>
          </View>
          <View style={styles.barShort} />
        </View>

        <View style={styles.qBubble}>
          <Text style={styles.qBubbleText}>Anong oras ang pasok?</Text>
        </View>

        <View style={styles.aBubble}>
          <Text style={styles.aBubbleText}>
            Ayon sa Page 5: 8:00 AM – 5:00 PM.
          </Text>
        </View>

        <View style={styles.quickChipsRow}>
          <Pressable
            onPress={() => onQuickDemoChat('What is this file about?')}
            style={styles.quickChip}
          >
            <Text style={styles.quickChipText}>What is this file about?</Text>
          </Pressable>
          <Pressable
            onPress={() => onQuickDemoChat('Key points')}
            style={styles.quickChip}
          >
            <Text style={styles.quickChipText}>Key points</Text>
          </Pressable>
        </View>
      </View>

      {/* Link to Screen 06: 4 Steps */}
      <Pressable onPress={onOpenHowItWorks} style={styles.howLinkWrap}>
        <Text style={styles.howLink}>
          Paano gumagana? Tingnan ang 4 na hakbang →
        </Text>
      </Pressable>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 24,
    gap: 18,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  signInPill: {
    backgroundColor: COLORS.orange,
    borderWidth: 2,
    borderColor: COLORS.ink,
    borderRadius: RADII.pill,
    paddingHorizontal: 16,
    paddingVertical: 7,
  },
  signInText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.ink,
  },
  userPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: COLORS.yellow,
    borderWidth: 2,
    borderColor: COLORS.ink,
    borderRadius: RADII.pill,
    paddingVertical: 4,
    paddingLeft: 4,
    paddingRight: 12,
  },
  avatarRing: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    overflow: 'hidden',
    backgroundColor: COLORS.orange,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userPillText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.ink,
  },
  hero: {
    marginTop: 6,
    gap: 6,
  },
  titleGreen: {
    fontSize: 38,
    lineHeight: 40,
    fontWeight: '900',
    color: COLORS.green,
    letterSpacing: -1,
  },
  titleOrange: {
    fontSize: 38,
    lineHeight: 40,
    fontWeight: '900',
    color: COLORS.orange,
    letterSpacing: -1,
  },
  subtitle: {
    marginTop: 6,
    fontSize: 14,
    lineHeight: 21,
    color: COLORS.ink,
  },
  uploadBtn: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.orange,
    borderWidth: 2,
    borderColor: COLORS.ink,
    borderRadius: RADII.md,
    paddingVertical: 15,
    ...hardShadow(5),
  },
  uploadBtnText: {
    fontSize: 15,
    fontWeight: '900',
    color: COLORS.ink,
  },
  caption: {
    marginTop: 4,
    fontSize: 11,
    lineHeight: 16,
    color: COLORS.muted,
  },
  previewWrap: {
    marginTop: 4,
    gap: 10,
  },
  docCard: {
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.ink,
    borderRadius: RADII.lg,
    padding: 16,
    gap: 9,
    transform: [{ rotate: '-1.5deg' }],
    ...hardShadow(5),
  },
  docHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  docName: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.ink,
  },
  pageTag: {
    backgroundColor: COLORS.ink,
    borderRadius: RADII.pill,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  pageTagText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.yellow,
  },
  barLong: {
    height: 8,
    width: '86%',
    borderRadius: 4,
    backgroundColor: COLORS.surfaceSoft,
  },
  barHighlight: {
    backgroundColor: COLORS.yellow,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderBottomWidth: 2,
    borderBottomColor: COLORS.orange,
  },
  barHighlightText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.ink,
  },
  barShort: {
    height: 8,
    width: '68%',
    borderRadius: 4,
    backgroundColor: COLORS.surfaceSoft,
  },
  qBubble: {
    alignSelf: 'flex-end',
    backgroundColor: COLORS.yellow,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    borderRadius: RADII.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  qBubbleText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.ink,
  },
  aBubble: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    borderRadius: RADII.md,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  aBubbleText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.ink,
  },
  quickChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 2,
  },
  quickChip: {
    backgroundColor: COLORS.yellow,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    borderRadius: RADII.pill,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  quickChipText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.ink,
  },
  howLinkWrap: {
    alignItems: 'center',
    paddingVertical: 6,
  },
  howLink: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.green,
    textDecorationLine: 'underline',
  },
})
