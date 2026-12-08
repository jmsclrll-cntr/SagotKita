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
import BrandLogo from '../components/BrandLogo'
import { COLORS, RADII, hardShadow } from '../theme/tokens'

export default function SignInScreen({
  onSignIn,
  onContinueGuest,
  onGoSignUp,
  onGoForgot,
}) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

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
        {/* Forest Green Header */}
        <View style={styles.hero}>
          <BrandLogo light size={18} markSize={24} />

          <Text style={styles.headline}>Welcome back.</Text>
          <Text style={styles.headlineAccent}>May tanong ka?</Text>
          <Text style={styles.heroSub}>
            Sagot mula sa file mo, kasama ang page para ma-check.
          </Text>
        </View>

        {/* Form Body */}
        <View style={styles.body}>
          <Pressable
            onPress={() => onSignIn({ email: email || 'cantrejames33@gmail.com' })}
            style={({ pressed }) => [
              styles.googleBtn,
              pressed && { backgroundColor: COLORS.surfaceSoft },
            ]}
          >
            <Ionicons name="logo-google" size={18} color={COLORS.ink} />
            <Text style={styles.googleText}>Magpatuloy gamit ang Google</Text>
          </Pressable>

          <Text style={styles.divider}>o gamitin ang email</Text>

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
              placeholder="Ilagay ang password"
              placeholderTextColor={COLORS.subtle}
              secureTextEntry
              style={styles.input}
            />
          </View>

          <Pressable onPress={onGoForgot} style={styles.forgotWrap}>
            <Text style={styles.forgotText}>Nakalimutan ang password?</Text>
          </Pressable>

          <Pressable
            onPress={() => onSignIn({ email: email || 'cantrejames33@gmail.com' })}
            style={({ pressed }) => [
              styles.primaryBtn,
              pressed && { backgroundColor: COLORS.orangePressed },
            ]}
          >
            <Text style={styles.primaryText}>Sign in</Text>
          </Pressable>

          <View style={styles.footerLinks}>
            <Text style={styles.footerText}>
              Wala pang account?{' '}
              <Text style={styles.linkText} onPress={onGoSignUp}>
                Mag-sign up
              </Text>
            </Text>

            <Pressable onPress={onContinueGuest}>
              <Text style={styles.guestText}>
                Magpatuloy bilang bisita (5 questions/day)
              </Text>
            </Pressable>
          </View>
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
    paddingTop: 22,
    paddingBottom: 28,
    gap: 6,
  },
  headline: {
    marginTop: 18,
    fontSize: 30,
    fontWeight: '900',
    color: COLORS.white,
    letterSpacing: -0.5,
  },
  headlineAccent: {
    fontSize: 30,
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
    paddingTop: 24,
    paddingBottom: 32,
    gap: 14,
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
    marginVertical: 2,
  },
  field: {
    gap: 6,
  },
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
  forgotWrap: {
    alignSelf: 'flex-end',
  },
  forgotText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.green,
    textDecorationLine: 'underline',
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
  footerLinks: {
    alignItems: 'center',
    gap: 12,
    marginTop: 10,
  },
  footerText: {
    fontSize: 13,
    color: COLORS.ink,
  },
  linkText: {
    fontWeight: '800',
    color: COLORS.green,
    textDecorationLine: 'underline',
  },
  guestText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.muted,
    textDecorationLine: 'underline',
  },
})
