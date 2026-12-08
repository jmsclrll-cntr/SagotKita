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

export default function ForgotPasswordScreen({ onBack }) {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Pressable onPress={onBack} style={styles.backCircle}>
        <Ionicons name="chevron-back" size={20} color={COLORS.ink} />
      </Pressable>

      <View style={styles.iconCard}>
        <Ionicons name="mail-outline" size={28} color={COLORS.ink} />
      </View>

      <Text style={styles.title}>Nakalimutan ang password?</Text>
      <Text style={styles.subtitle}>
        Ilagay ang email mo at magpapadala kami ng link para makapagpalit ng
        bagong password.
      </Text>

      <View style={styles.field}>
        <Text style={styles.label}>Email</Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder="ikaw@example.com"
          placeholderTextColor={COLORS.subtle}
          keyboardType="email-address"
          autoCapitalize="none"
          style={styles.input}
        />
      </View>

      <Pressable
        onPress={() => setSent(true)}
        style={({ pressed }) => [
          styles.primaryBtn,
          pressed && { backgroundColor: COLORS.orangePressed },
        ]}
      >
        <Text style={styles.primaryText}>Magpadala ng reset link</Text>
      </Pressable>

      {sent && (
        <View style={styles.sentCard}>
          <Ionicons name="checkmark-circle" size={22} color={COLORS.green} />
          <Text style={styles.sentText}>
            <Text style={{ fontWeight: '800' }}>Naipadala na. </Text>
            Check ang inbox (or spam folder) para sa link. Valid ito sa loob ng
            isang oras.
          </Text>
        </View>
      )}

      <Pressable onPress={onBack} style={styles.backLinkWrap}>
        <Text style={styles.backLink}>Bumalik sa Sign in</Text>
      </Pressable>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: {
    paddingHorizontal: 24,
    paddingTop: 18,
    paddingBottom: 40,
    gap: 16,
  },
  backCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 2,
    borderColor: COLORS.ink,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCard: {
    width: 56,
    height: 56,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: COLORS.ink,
    backgroundColor: COLORS.orange,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    ...hardShadow(3),
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: COLORS.green,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 20,
    color: COLORS.muted,
    marginTop: -6,
  },
  field: { gap: 6, marginTop: 4 },
  label: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.ink,
  },
  input: {
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.ink,
    borderRadius: RADII.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: COLORS.ink,
  },
  primaryBtn: {
    backgroundColor: COLORS.orange,
    borderWidth: 2,
    borderColor: COLORS.ink,
    borderRadius: RADII.md,
    paddingVertical: 15,
    alignItems: 'center',
    ...hardShadow(4),
  },
  primaryText: {
    fontSize: 15,
    fontWeight: '900',
    color: COLORS.ink,
  },
  sentCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: '#EAF5F0',
    borderWidth: 2,
    borderColor: COLORS.green,
    borderRadius: RADII.md,
    padding: 14,
  },
  sentText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.ink,
  },
  backLinkWrap: {
    alignItems: 'center',
    marginTop: 8,
  },
  backLink: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.green,
    textDecorationLine: 'underline',
  },
})
