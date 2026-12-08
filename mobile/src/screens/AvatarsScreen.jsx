import { Ionicons } from '@expo/vector-icons'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import AvatarIcon from '../components/AvatarIcon'
import { AVATAR_LABELS } from '../data/mockData'
import { COLORS, RADII, hardShadow } from '../theme/tokens'

export default function AvatarsScreen({ selectedId, onSelect, onBack }) {
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Pressable onPress={onBack} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={20} color={COLORS.ink} />
        </Pressable>
        <Text style={styles.title}>Choose avatar</Text>
      </View>

      <Text style={styles.subtitle}>
        Pumili ng avatar para sa profile mo. Synced ito sa web at mobile.
      </Text>

      <View style={styles.grid}>
        {AVATAR_LABELS.map((label, idx) => {
          const isSelected = selectedId === idx
          return (
            <Pressable
              key={label}
              onPress={() => {
                onSelect(idx)
                onBack()
              }}
              style={[styles.card, isSelected && styles.cardActive]}
            >
              <AvatarIcon avatarId={idx} size={74} />
              <Text style={styles.label}>{label}</Text>
            </Pressable>
          )
        })}
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 32,
    gap: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 2,
    borderColor: COLORS.ink,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    color: COLORS.green,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.muted,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  card: {
    width: '47.5%',
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.borderSoft,
    borderRadius: RADII.lg,
    paddingVertical: 16,
    alignItems: 'center',
    gap: 8,
  },
  cardActive: {
    borderColor: COLORS.green,
    backgroundColor: COLORS.yellow,
    ...hardShadow(3),
  },
  label: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.ink,
  },
})
