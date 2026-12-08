import { Ionicons } from '@expo/vector-icons'
import { useRef, useState } from 'react'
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

const QUICK_ACTIONS = ['Summarize', 'Key points', 'Reviewer mode']

export default function ChatScreen({
  activePdf,
  messages,
  onSendQuestion,
  onOpenSource,
  onSwitchFile,
}) {
  const [input, setInput] = useState('')
  const scrollRef = useRef(null)

  const submit = (text) => {
    const trimmed = (text ?? input).trim()
    if (!trimmed) return
    onSendQuestion(trimmed)
    setInput('')
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 80)
  }

  const lastAssistant = [...messages]
    .reverse()
    .find((m) => m.role === 'assistant' && m.followUps?.length > 0)

  const suggestions =
    lastAssistant?.followUps || activePdf?.suggestedQuestions || []

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Top File Header (matches guide screen 09) */}
      <View style={styles.header}>
        <View style={styles.fileLeft}>
          <View style={styles.fileIcon}>
            <Ionicons
              name="document-text-outline"
              size={18}
              color={COLORS.green}
            />
          </View>
          <View style={styles.fileTextWrap}>
            <Text style={styles.fileName} numberOfLines={1}>
              {activePdf?.name || 'sample-handbook.pdf'}
            </Text>
            <Text style={styles.fileMeta}>
              {activePdf?.pages || 24} pages · Tap any Page pill to view source
            </Text>
          </View>
        </View>

        <Pressable onPress={onSwitchFile} style={styles.switchPill}>
          <Text style={styles.switchText}>Palitan</Text>
        </Pressable>
      </View>

      {/* Messages + Overview */}
      <ScrollView
        ref={scrollRef}
        style={styles.chatArea}
        contentContainerStyle={styles.chatContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Auto-Overview & Quick Actions Card (aligned with our backend!) */}
        {activePdf?.overview && (
          <View style={styles.overviewCard}>
            <Text style={styles.overviewTag}>✓ Ready · Quick overview</Text>
            <Text style={styles.overviewText}>{activePdf.overview}</Text>
            <View style={styles.actionChips}>
              {QUICK_ACTIONS.map((action) => (
                <Pressable
                  key={action}
                  onPress={() => submit(action)}
                  style={styles.actionChip}
                >
                  <Text style={styles.actionChipText}>{action}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {messages.map((msg) => {
          const isUser = msg.role === 'user'
          return (
            <View
              key={msg.id}
              style={[
                styles.msgRow,
                isUser ? styles.msgRowRight : styles.msgRowLeft,
              ]}
            >
              <View
                style={[
                  styles.bubble,
                  isUser ? styles.userBubble : styles.aiBubble,
                ]}
              >
                <Text style={styles.bubbleText}>{msg.text}</Text>

                {!isUser && msg.page && (
                  <View style={styles.citationRow}>
                    <Text style={styles.sourceLabel}>Source:</Text>
                    <Pressable
                      onPress={() =>
                        onOpenSource({
                          page: msg.page,
                          quote: msg.quote,
                        })
                      }
                      style={styles.pagePill}
                    >
                      <Text style={styles.pagePillText}>
                        {msg.pageLabel || `Page ${msg.page}`} ↗
                      </Text>
                    </Pressable>
                  </View>
                )}

                {!isUser && msg.quote ? (
                  <View style={styles.quoteBox}>
                    <Text style={styles.quoteText}>“{msg.quote}”</Text>
                  </View>
                ) : null}
              </View>
            </View>
          )
        })}
      </ScrollView>

      {/* Follow-up Suggestion Chips */}
      {suggestions.length > 0 && (
        <View style={styles.suggestionsWrap}>
          <Text style={styles.subukanLabel}>Subukan din:</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.suggestionsRow}
          >
            {suggestions.map((q) => (
              <Pressable
                key={q}
                onPress={() => submit(q)}
                style={styles.suggestionChip}
              >
                <Text style={styles.suggestionText}>{q}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Bottom Ask Input Bar */}
      <View style={styles.inputBar}>
        <TextInput
          value={input}
          onChangeText={setInput}
          onSubmitEditing={() => submit()}
          placeholder="Magtanong tungkol sa file..."
          placeholderTextColor={COLORS.subtle}
          style={styles.input}
          returnKeyType="send"
        />
        <Pressable
          onPress={() => submit()}
          style={({ pressed }) => [
            styles.sendCircle,
            pressed && { backgroundColor: COLORS.orangePressed },
          ]}
        >
          <Ionicons name="arrow-forward" size={18} color={COLORS.ink} />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1.5,
    borderBottomColor: COLORS.borderSoft,
    backgroundColor: COLORS.bg,
    gap: 10,
  },
  fileLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  fileIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fileTextWrap: { flex: 1 },
  fileName: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.ink,
  },
  fileMeta: {
    fontSize: 11,
    color: COLORS.muted,
  },
  switchPill: {
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: RADII.pill,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    backgroundColor: COLORS.white,
  },
  switchText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.ink,
  },
  chatArea: { flex: 1 },
  chatContent: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
  },
  overviewCard: {
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.borderSoft,
    borderRadius: RADII.md,
    padding: 13,
    gap: 8,
  },
  overviewTag: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.green,
  },
  overviewText: {
    fontSize: 12,
    lineHeight: 18,
    color: COLORS.muted,
  },
  actionChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  actionChip: {
    backgroundColor: COLORS.green,
    borderRadius: RADII.pill,
    paddingHorizontal: 11,
    paddingVertical: 5,
  },
  actionChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.white,
  },
  msgRow: { flexDirection: 'row' },
  msgRowRight: { justifyContent: 'flex-end' },
  msgRowLeft: { justifyContent: 'flex-start' },
  bubble: {
    maxWidth: '88%',
    borderRadius: RADII.lg,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    paddingHorizontal: 14,
    paddingVertical: 11,
    gap: 8,
  },
  userBubble: {
    backgroundColor: COLORS.yellow,
    borderBottomRightRadius: 4,
  },
  aiBubble: {
    backgroundColor: COLORS.white,
    borderBottomLeftRadius: 4,
    ...hardShadow(3),
  },
  bubbleText: {
    fontSize: 13,
    lineHeight: 20,
    color: COLORS.ink,
  },
  citationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: 2,
  },
  sourceLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.muted,
  },
  pagePill: {
    backgroundColor: COLORS.green,
    borderRadius: RADII.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  pagePillText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.white,
  },
  quoteBox: {
    borderLeftWidth: 2.5,
    borderLeftColor: COLORS.green,
    paddingLeft: 9,
  },
  quoteText: {
    fontSize: 11,
    lineHeight: 16,
    fontStyle: 'italic',
    color: COLORS.muted,
  },
  suggestionsWrap: {
    paddingTop: 6,
    paddingBottom: 4,
    gap: 5,
  },
  subukanLabel: {
    paddingHorizontal: 16,
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.muted,
  },
  suggestionsRow: {
    paddingHorizontal: 16,
    gap: 8,
  },
  suggestionChip: {
    backgroundColor: COLORS.yellow,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    borderRadius: RADII.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  suggestionText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.ink,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 6,
  },
  input: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.ink,
    borderRadius: RADII.pill,
    paddingHorizontal: 15,
    paddingVertical: 10,
    fontSize: 13,
    color: COLORS.ink,
  },
  sendCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 2,
    borderColor: COLORS.ink,
    backgroundColor: COLORS.orange,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
