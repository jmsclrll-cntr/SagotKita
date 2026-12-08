import { Ionicons } from '@expo/vector-icons'
import { useState } from 'react'
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import { COLORS, RADII, hardShadow } from '../theme/tokens'

const FILTERS = ['Lahat', 'Recent', 'Naka-save']

export default function MyPdfsScreen({
  user,
  pdfs,
  onOpenUpload,
  onSelectPdf,
  onDeletePdf,
  onGoSignIn,
}) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('Lahat')

  const filtered = pdfs.filter((item) => {
    const matchesQuery = item.name
      .toLowerCase()
      .includes(query.trim().toLowerCase())
    if (!matchesQuery) return false
    if (filter === 'Recent') return item.when === 'Today'
    if (filter === 'Naka-save') return item.saved
    return true
  })

  const usedMb = user ? user.storageUsedMb : 0
  const limitMb = user ? user.storageLimitMb : 25
  const pct = Math.min(100, Math.round((usedMb / limitMb) * 100))

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>My PDFs</Text>
        <Pressable
          onPress={onOpenUpload}
          style={({ pressed }) => [
            styles.uploadPill,
            pressed && { backgroundColor: COLORS.orangePressed },
          ]}
        >
          <Ionicons name="add" size={16} color={COLORS.ink} />
          <Text style={styles.uploadPillText}>Upload</Text>
        </Pressable>
      </View>

      {/* Search */}
      <View style={styles.searchWrap}>
        <Ionicons name="search" size={17} color={COLORS.subtle} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Maghanap ng PDF..."
          placeholderTextColor={COLORS.subtle}
          style={styles.searchInput}
        />
      </View>

      {/* Filter Pills */}
      <View style={styles.filterRow}>
        {FILTERS.map((tab) => {
          const active = filter === tab
          return (
            <Pressable
              key={tab}
              onPress={() => setFilter(tab)}
              style={[styles.filterPill, active && styles.filterPillActive]}
            >
              <Text
                style={[styles.filterText, active && styles.filterTextActive]}
              >
                {tab}
              </Text>
            </Pressable>
          )
        })}
      </View>

      {/* Aligned Free-Tier Storage Bar */}
      {user && (
        <View style={styles.storageCard}>
          <View style={styles.storageTop}>
            <Text style={styles.storageLabel}>Storage</Text>
            <Text style={styles.storageValue}>
              {usedMb.toFixed(1)} MB of {limitMb} MB · {pdfs.length} of 5 PDFs
            </Text>
          </View>
          <View style={styles.storageTrack}>
            <View style={[styles.storageFill, { width: `${pct}%` }]} />
          </View>
        </View>
      )}

      {/* PDF Cards */}
      <View style={styles.list}>
        {filtered.map((item) => (
          <Pressable
            key={item.id}
            onPress={() => onSelectPdf(item)}
            style={({ pressed }) => [
              styles.pdfCard,
              pressed && { backgroundColor: COLORS.bg },
            ]}
          >
            <View style={styles.docIconBox}>
              <Ionicons
                name="document-text-outline"
                size={20}
                color={COLORS.green}
              />
            </View>
            <View style={styles.pdfInfo}>
              <Text style={styles.pdfName} numberOfLines={1}>
                {item.name}
              </Text>
              <Text style={styles.pdfMeta}>
                {item.pages} pages · {item.chatsCount} chats · {item.sizeLabel} ·{' '}
                {item.when}
              </Text>
            </View>
            <Pressable
              onPress={() => onDeletePdf(item.id)}
              hitSlop={8}
              style={styles.deleteIconBtn}
            >
              <Ionicons name="trash-outline" size={16} color={COLORS.danger} />
            </Pressable>
            <Ionicons name="chevron-forward" size={18} color={COLORS.ink} />
          </Pressable>
        ))}

        {filtered.length === 0 && (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>
              Walang nahanap na PDF. Mag-upload o subukan ang ibang keyword.
            </Text>
          </View>
        )}
      </View>

      {/* Guest Callout (matches guide screen 11) */}
      {!user && (
        <View style={styles.guestCard}>
          <Text style={styles.guestText}>
            Wala pa? Mag-sign in para ma-save ang mga PDF at chat history mo
            (hanggang 5 PDFs · 30 tanong/araw).
          </Text>
          <Pressable onPress={onGoSignIn}>
            <Text style={styles.guestLink}>Mag-sign in</Text>
          </Pressable>
        </View>
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 24,
    gap: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: COLORS.green,
    letterSpacing: -0.5,
  },
  uploadPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.orange,
    borderWidth: 2,
    borderColor: COLORS.ink,
    borderRadius: RADII.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
    ...hardShadow(3),
  },
  uploadPillText: {
    fontSize: 13,
    fontWeight: '900',
    color: COLORS.ink,
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.ink,
    borderRadius: RADII.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: COLORS.ink,
    padding: 0,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
  },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: RADII.pill,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    backgroundColor: COLORS.white,
  },
  filterPillActive: {
    backgroundColor: COLORS.ink,
  },
  filterText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.ink,
  },
  filterTextActive: {
    color: COLORS.white,
  },
  storageCard: {
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.borderSoft,
    borderRadius: RADII.md,
    padding: 12,
    gap: 7,
  },
  storageTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  storageLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.muted,
    textTransform: 'uppercase',
  },
  storageValue: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.ink,
  },
  storageTrack: {
    height: 7,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.surfaceSoft,
    overflow: 'hidden',
  },
  storageFill: {
    height: '100%',
    backgroundColor: COLORS.green,
    borderRadius: RADII.pill,
  },
  list: { gap: 11 },
  pdfCard: {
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
  docIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    backgroundColor: COLORS.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pdfInfo: { flex: 1, gap: 2 },
  pdfName: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.ink,
  },
  pdfMeta: {
    fontSize: 11,
    color: COLORS.muted,
  },
  deleteIconBtn: {
    padding: 4,
  },
  emptyBox: {
    padding: 20,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 13,
    color: COLORS.muted,
    textAlign: 'center',
  },
  guestCard: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: COLORS.subtle,
    borderRadius: RADII.md,
    padding: 16,
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.white,
  },
  guestText: {
    fontSize: 12,
    lineHeight: 18,
    color: COLORS.muted,
    textAlign: 'center',
  },
  guestLink: {
    fontSize: 13,
    fontWeight: '900',
    color: COLORS.green,
    textDecorationLine: 'underline',
  },
})
