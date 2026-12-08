import { Ionicons } from '@expo/vector-icons'
import { useState } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { MOCK_SOURCE_PAGES } from '../data/mockData'
import { COLORS, RADII, hardShadow } from '../theme/tokens'

export default function SourceViewerScreen({
  fileName,
  totalPages = 24,
  initialPage = 5,
  quote,
  onBack,
}) {
  const [page, setPage] = useState(initialPage)
  const pageData = MOCK_SOURCE_PAGES[page] || {
    heading: `Page ${page}`,
    before:
      'Relevant context from this section of your uploaded PDF appears here for quick verification.',
    highlight:
      quote ||
      'Highlighted passage supporting the answer from your uploaded PDF.',
    after:
      'Additional details and notes continue below on the same page of the document.',
  }

  return (
    <View style={styles.container}>
      {/* Top Bar */}
      <View style={styles.header}>
        <Pressable onPress={onBack} style={styles.backCircle}>
          <Ionicons name="chevron-back" size={20} color={COLORS.ink} />
        </Pressable>
        <View style={styles.headerText}>
          <Text style={styles.fileName} numberOfLines={1}>
            {fileName}
          </Text>
          <Text style={styles.pageSub}>
            Page {page} of {totalPages}
          </Text>
        </View>
      </View>

      {/* PDF Page Canvas Card */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.pageCard}>
          <View style={styles.headingBar}>
            <Text style={styles.headingText}>{pageData.heading}</Text>
          </View>

          <Text style={styles.bodyText}>{pageData.before}</Text>

          {/* Highlighted Quote Block (matches guide screen 10) */}
          <View style={styles.sourceBox}>
            <Text style={styles.sourceTag}>SOURCE NG SAGOT</Text>
            <Text style={styles.highlightText}>
              {page === initialPage && quote ? quote : pageData.highlight}
            </Text>
          </View>

          <Text style={styles.bodyText}>{pageData.after}</Text>

          {/* Subtle placeholder lines below */}
          <View style={styles.skeletonBlock}>
            <View style={[styles.skel, { width: '92%' }]} />
            <View style={[styles.skel, { width: '78%' }]} />
            <View style={[styles.skel, { width: '84%' }]} />
          </View>
        </View>
      </ScrollView>

      {/* Page Pager + Back to Chat CTA */}
      <View style={styles.footer}>
        <View style={styles.pagerRow}>
          <Pressable
            onPress={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
            style={[styles.pagerBtn, page <= 1 && { opacity: 0.4 }]}
          >
            <Ionicons name="chevron-back" size={18} color={COLORS.ink} />
          </Pressable>
          <Text style={styles.pagerLabel}>Page {page}</Text>
          <Pressable
            onPress={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page >= totalPages}
            style={[styles.pagerBtn, page >= totalPages && { opacity: 0.4 }]}
          >
            <Ionicons name="chevron-forward" size={18} color={COLORS.ink} />
          </Pressable>
        </View>

        <Pressable
          onPress={onBack}
          style={({ pressed }) => [
            styles.backBtn,
            pressed && { backgroundColor: COLORS.orangePressed },
          ]}
        >
          <Text style={styles.backBtnText}>Bumalik sa chat</Text>
        </Pressable>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1.5,
    borderBottomColor: COLORS.borderSoft,
  },
  backCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: COLORS.ink,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: { flex: 1 },
  fileName: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.ink,
  },
  pageSub: {
    fontSize: 11,
    color: COLORS.muted,
  },
  scroll: { flex: 1 },
  scrollContent: {
    padding: 18,
  },
  pageCard: {
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.ink,
    borderRadius: RADII.lg,
    padding: 20,
    gap: 14,
    ...hardShadow(5),
  },
  headingBar: {
    borderBottomWidth: 2,
    borderBottomColor: COLORS.green,
    paddingBottom: 8,
  },
  headingText: {
    fontSize: 16,
    fontWeight: '900',
    color: COLORS.green,
  },
  bodyText: {
    fontSize: 13,
    lineHeight: 21,
    color: COLORS.ink,
  },
  sourceBox: {
    backgroundColor: COLORS.yellow,
    borderWidth: 2,
    borderColor: COLORS.orange,
    borderRadius: RADII.md,
    padding: 14,
    gap: 6,
  },
  sourceTag: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.7,
    color: COLORS.green,
  },
  highlightText: {
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '800',
    color: COLORS.ink,
  },
  skeletonBlock: {
    gap: 9,
    marginTop: 6,
  },
  skel: {
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.surfaceSoft,
  },
  footer: {
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 20,
    gap: 12,
  },
  pagerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pagerBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pagerLabel: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.ink,
  },
  backBtn: {
    backgroundColor: COLORS.orange,
    borderWidth: 2,
    borderColor: COLORS.ink,
    borderRadius: RADII.md,
    paddingVertical: 14,
    alignItems: 'center',
    ...hardShadow(4),
  },
  backBtnText: {
    fontSize: 15,
    fontWeight: '900',
    color: COLORS.ink,
  },
})
