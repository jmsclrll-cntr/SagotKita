import { Ionicons } from '@expo/vector-icons'
import { useState } from 'react'
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native'
import AvatarIcon from '../components/AvatarIcon'
import { COLORS, RADII, hardShadow } from '../theme/tokens'

const LANGUAGES = ['Tagalog', 'English', 'Taglish']
const LENGTHS = ['Short', 'Detailed']

export default function ProfileScreen({
  user,
  onUpdateUser,
  onOpenAvatars,
  onSignOut,
  onGoSignIn,
}) {
  const [editing, setEditing] = useState(false)
  const [nameDraft, setNameDraft] = useState(user?.name || '')

  if (!user) {
    return (
      <View style={styles.guestWrap}>
        <View style={styles.guestCard}>
          <View style={styles.guestAvatar}>
            <AvatarIcon avatarId={null} size={42} />
          </View>
          <Text style={styles.guestTitle}>Bisita mode</Text>
          <Text style={styles.guestSub}>
            Mag-sign in para ma-save ang mga PDF, chat history, at preferences
            mo sa web at mobile.
          </Text>
          <Pressable onPress={onGoSignIn} style={styles.signInCta}>
            <Text style={styles.signInCtaText}>Mag-sign in</Text>
          </Pressable>
        </View>
      </View>
    )
  }

  const saveName = () => {
    const trimmed = nameDraft.trim()
    if (trimmed) onUpdateUser({ name: trimmed })
    setEditing(false)
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>Profile</Text>

      {/* User Card */}
      <View style={styles.userCard}>
        <Pressable onPress={onOpenAvatars} style={styles.avatarBtn}>
          <AvatarIcon avatarId={user.avatar} size={52} />
        </Pressable>

        <View style={styles.userInfo}>
          {editing ? (
            <TextInput
              value={nameDraft}
              onChangeText={setNameDraft}
              onSubmitEditing={saveName}
              style={styles.nameInput}
              autoFocus
            />
          ) : (
            <Text style={styles.userName} numberOfLines={1}>
              {user.name}
            </Text>
          )}
          <Text style={styles.userEmail} numberOfLines={1}>
            {user.email}
          </Text>
          <Text style={styles.quotaBadge}>
            {user.questionsToday} of {user.questionsLimit} questions today
          </Text>
        </View>

        <Pressable
          onPress={() => {
            if (editing) {
              saveName()
            } else {
              setNameDraft(user.name)
              setEditing(true)
            }
          }}
          style={styles.editPill}
        >
          <Text style={styles.editPillText}>{editing ? 'Save' : 'I-edit'}</Text>
        </Pressable>
      </View>

      {/* WIKA NG SAGOT */}
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>WIKA NG SAGOT</Text>
        <View style={styles.pillGroup}>
          {LANGUAGES.map((lang) => {
            const active = user.language === lang
            return (
              <Pressable
                key={lang}
                onPress={() => onUpdateUser({ language: lang })}
                style={[styles.choicePill, active && styles.choicePillActive]}
              >
                <Text
                  style={[
                    styles.choicePillText,
                    active && styles.choicePillTextActive,
                  ]}
                >
                  {lang}
                </Text>
              </Pressable>
            )
          })}
        </View>
      </View>

      {/* HABA NG SAGOT (aligned with backend profiles.answer_length) */}
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>HABA NG SAGOT</Text>
        <View style={styles.pillGroup}>
          {LENGTHS.map((len) => {
            const active = user.answerLength === len
            return (
              <Pressable
                key={len}
                onPress={() => onUpdateUser({ answerLength: len })}
                style={[styles.choicePill, active && styles.choicePillActive]}
              >
                <Text
                  style={[
                    styles.choicePillText,
                    active && styles.choicePillTextActive,
                  ]}
                >
                  {len}
                </Text>
              </Pressable>
            )
          })}
        </View>
      </View>

      {/* PREFERENCES */}
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>PREFERENCES</Text>
        <View style={styles.cardGroup}>
          <View style={styles.switchRow}>
            <Text style={styles.rowLabel}>Save chat history</Text>
            <Switch
              value={user.saveHistory}
              onValueChange={(v) => onUpdateUser({ saveHistory: v })}
              trackColor={{ false: '#D5CEBD', true: COLORS.green }}
              thumbColor={COLORS.white}
            />
          </View>
          <View style={styles.rowDivider} />
          <View style={styles.switchRow}>
            <Text style={styles.rowLabel}>Suggested follow-ups</Text>
            <Switch
              value={user.suggestedFollowUps}
              onValueChange={(v) => onUpdateUser({ suggestedFollowUps: v })}
              trackColor={{ false: '#D5CEBD', true: COLORS.green }}
              thumbColor={COLORS.white}
            />
          </View>
          <View style={styles.rowDivider} />
          <View style={styles.switchRow}>
            <Text style={styles.rowLabel}>Email updates</Text>
            <Switch
              value={user.emailUpdates}
              onValueChange={(v) => onUpdateUser({ emailUpdates: v })}
              trackColor={{ false: '#D5CEBD', true: COLORS.green }}
              thumbColor={COLORS.white}
            />
          </View>
        </View>
      </View>

      {/* ACCOUNT */}
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>ACCOUNT</Text>
        <View style={styles.cardGroup}>
          <Pressable onPress={onOpenAvatars} style={styles.actionRow}>
            <Text style={styles.rowLabel}>Choose avatar</Text>
            <Ionicons name="chevron-forward" size={18} color={COLORS.ink} />
          </Pressable>
          <View style={styles.rowDivider} />
          <Pressable
            onPress={() =>
              Alert.alert(
                'Change password',
                'Password updates will connect to Supabase Auth in the backend phase.',
              )
            }
            style={styles.actionRow}
          >
            <Text style={styles.rowLabel}>Palitan ang password</Text>
            <Ionicons name="chevron-forward" size={18} color={COLORS.ink} />
          </Pressable>
          <View style={styles.rowDivider} />
          <Pressable
            onPress={() =>
              Alert.alert(
                'Privacy & Storage',
                'Your PDFs are stored privately in Supabase Storage and auto-removed after 90 days of inactivity, or anytime you delete them.',
              )
            }
            style={styles.actionRow}
          >
            <Text style={styles.rowLabel}>Tulong at Privacy</Text>
            <Ionicons name="chevron-forward" size={18} color={COLORS.ink} />
          </Pressable>
        </View>
      </View>

      {/* Sign out */}
      <Pressable onPress={onSignOut} style={styles.signOutBtn}>
        <Text style={styles.signOutText}>Mag-sign out</Text>
      </Pressable>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 28,
    gap: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: COLORS.green,
    letterSpacing: -0.5,
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.ink,
    borderRadius: RADII.lg,
    padding: 14,
    ...hardShadow(3),
  },
  avatarBtn: {
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 2,
    borderColor: COLORS.ink,
    backgroundColor: COLORS.orange,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  userInfo: { flex: 1, gap: 2 },
  userName: {
    fontSize: 16,
    fontWeight: '900',
    color: COLORS.ink,
  },
  nameInput: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.ink,
    borderBottomWidth: 1.5,
    borderBottomColor: COLORS.green,
    paddingVertical: 2,
  },
  userEmail: {
    fontSize: 12,
    color: COLORS.muted,
  },
  quotaBadge: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.green,
    marginTop: 2,
  },
  editPill: {
    backgroundColor: COLORS.yellow,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    borderRadius: RADII.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  editPillText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.ink,
  },
  section: { gap: 8 },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.8,
    color: COLORS.muted,
  },
  pillGroup: {
    flexDirection: 'row',
    gap: 8,
  },
  choicePill: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: RADII.pill,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    backgroundColor: COLORS.white,
  },
  choicePillActive: {
    backgroundColor: COLORS.green,
    borderColor: COLORS.green,
  },
  choicePillText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.ink,
  },
  choicePillTextActive: {
    color: COLORS.white,
  },
  cardGroup: {
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.ink,
    borderRadius: RADII.md,
    overflow: 'hidden',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  rowLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.ink,
  },
  rowDivider: {
    height: 1,
    backgroundColor: COLORS.borderSoft,
  },
  signOutBtn: {
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.danger,
    borderRadius: RADII.md,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  signOutText: {
    fontSize: 14,
    fontWeight: '900',
    color: COLORS.danger,
  },
  guestWrap: {
    flex: 1,
    backgroundColor: COLORS.bg,
    justifyContent: 'center',
    padding: 24,
  },
  guestCard: {
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.ink,
    borderRadius: RADII.lg,
    padding: 24,
    alignItems: 'center',
    gap: 12,
    ...hardShadow(5),
  },
  guestAvatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 2,
    borderColor: COLORS.ink,
    backgroundColor: COLORS.orange,
    alignItems: 'center',
    justifyContent: 'center',
  },
  guestTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.ink,
  },
  guestSub: {
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.muted,
    textAlign: 'center',
  },
  signInCta: {
    marginTop: 6,
    width: '100%',
    backgroundColor: COLORS.orange,
    borderWidth: 2,
    borderColor: COLORS.ink,
    borderRadius: RADII.md,
    paddingVertical: 14,
    alignItems: 'center',
    ...hardShadow(4),
  },
  signInCtaText: {
    fontSize: 15,
    fontWeight: '900',
    color: COLORS.ink,
  },
})
