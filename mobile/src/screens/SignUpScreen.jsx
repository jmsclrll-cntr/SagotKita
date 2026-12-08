import { Ionicons } from '@expo/vector-icons'
import { useState } from 'react'
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import { COLORS, RADII, hardShadow } from '../theme/tokens'

export default function SignUpScreen({ onSignUp, onGoSignIn }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [agreed, setAgreed] = useState(true)

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.hero}>
          <Pressable onPress={onGoSignIn} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={20} color={COLORS.white} />
          </Pressable>

          <Text style={styles.headline}>Gumawa ng account.</Text>
          <Text style={styles.headlineAccent}>Libre, saglit lang.</Text>
          <Text style={styles.heroSub}>
            I-save ang mga PDF at chat history mo (hanggang 5 PDFs · 30 tanong/araw).
          </Text>
        </View>

        <View style={styles.body}>
          <Pressable
            onPress={() =>
              onSignUp({
                name: name || 'James Cantre',
                email: email || 'cantrejames33@gmail.com',
              })
            }
            style={styles.googleBtn}
          >
            <Ionicons name="logo-google" size={18} color={COLORS.ink} />
            <Text style={styles.googleText}>Mag-sign up gamit ang Google</Text>
          </Pressable>

          <Text style={styles.divider}>o gamitin ang email</Text>

          <View style={styles.field}>
            <Text style={styles.label}>Pangalan</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Buong pangalan"
              placeholderTextColor={COLORS.subtle}
              style={styles.input}
            />
          </View>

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

          <View style={styles.field}>
            <Text style={styles.label}>Password</Text>
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Hindi bababa sa 8 characters"
              placeholderTextColor={COLORS.subtle}
              secureTextEntry
              style={styles.input}
            />
          </View>

          <Pressable
            onPress={() => setAgreed((v) => !v)}
            style={styles.checkboxRow}
          >
            <View style={[styles.checkbox, agreed && styles.checkboxChecked]}>
              {agreed && (
                <Ionicons name="checkmark" size={14} color={COLORS.white} />
              )}
            </View>
            <Text style={styles.checkboxLabel}>
              Sumasang-ayon ako sa Terms at Privacy Policy
            </Text>
          </Pressable>

          <Pressable
            onPress={() =>
              onSignUp({
                name: name || 'James Cantre',
                email: email || 'cantrejames33@gmail.com',
              })
            }
            style={({ pressed }) => [
              styles.primaryBtn,
              pressed && { backgroundColor: COLORS.orangePressed },
            ]}
          >
            <Text style={styles.primaryText}>Gumawa ng account</Text>
          </Pressable>

          <Text style={styles.footerText}>
            May account na?{' '}
            <Text style={styles.linkText} onPress={onGoSignIn}>
              Mag-sign in
            </Text>
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: COLORS.bg },
  container: { flex: 1, backgroundColor: COLORS.bg },
  scrollContent: { flexGrow: 1 },
  hero: {
    backgroundColor: COLORS.green,
    paddingHorizontal: 24,
    paddingTop: 18,
    paddingBottom: 26,
    gap: 5,
  },
  backBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.14)',
    marginBottom: 8,
  },
  headline: {
    fontSize: 28,
    fontWeight: '900',
    color: COLORS.white,
    letterSpacing: -0.5,
  },
  headlineAccent: {
    fontSize: 28,
    fontWeight: '900',
    color: COLORS.yellow,
    letterSpacing: -0.5,
  },
  heroSub: {
    marginTop: 4,
    fontSize: 13,
    lineHeight: 19,
    color: '#DDECE6',
  },
  body: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 22,
    paddingBottom: 32,
    gap: 13,
  },
  googleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.ink,
    borderRadius: RADII.pill,
    paddingVertical: 13,
  },
  googleText: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.ink,
  },
  divider: {
    textAlign: 'center',
    fontSize: 12,
    color: COLORS.muted,
  },
  field: { gap: 5 },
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
    paddingVertical: 11,
    fontSize: 14,
    color: COLORS.ink,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 2,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: COLORS.ink,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: COLORS.green,
    borderColor: COLORS.green,
  },
  checkboxLabel: {
    flex: 1,
    fontSize: 12,
    color: COLORS.ink,
  },
  primaryBtn: {
    backgroundColor: COLORS.orange,
    borderWidth: 2,
    borderColor: COLORS.ink,
    borderRadius: RADII.md,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 4,
    ...hardShadow(4),
  },
  primaryText: {
    fontSize: 15,
    fontWeight: '900',
    color: COLORS.ink,
  },
  footerText: {
    textAlign: 'center',
    fontSize: 13,
    color: COLORS.ink,
    marginTop: 8,
  },
  linkText: {
    fontWeight: '800',
    color: COLORS.green,
    textDecorationLine: 'underline',
  },
})
