import { StatusBar } from 'expo-status-bar'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context'
import BottomNav from './src/components/BottomNav'
import UploadModal from './src/components/UploadModal'
import {
  MOCK_INITIAL_MESSAGES,
  MOCK_PDFS,
  MOCK_USER,
} from './src/data/mockData'
import AvatarsScreen from './src/screens/AvatarsScreen'
import ChatScreen from './src/screens/ChatScreen'
import ForgotPasswordScreen from './src/screens/ForgotPasswordScreen'
import HomeScreen from './src/screens/HomeScreen'
import HowItWorksScreen from './src/screens/HowItWorksScreen'
import MyPdfsScreen from './src/screens/MyPdfsScreen'
import ProfileScreen from './src/screens/ProfileScreen'
import ReadingScreen from './src/screens/ReadingScreen'
import SignInScreen from './src/screens/SignInScreen'
import SignUpScreen from './src/screens/SignUpScreen'
import SourceViewerScreen from './src/screens/SourceViewerScreen'
import SplashScreen from './src/screens/SplashScreen'
import { COLORS } from './src/theme/tokens'

function buildMockReply(question, activePdf, language) {
  const lower = question.toLowerCase()
  if (lower.includes('leave') || lower.includes('sick')) {
    return {
      text:
        language === 'English'
          ? 'Leave requests must be filed at least five working days in advance through the HR portal.'
          : 'Ayon sa file, kailangan mag-file ng leave nang hindi bababa sa 5 working days ahead sa HR portal.',
      page: 12,
      pageLabel: 'Page 12',
      quote:
        'Employees must file leave requests at least five working days in advance through the HR portal.',
      followUps: ['Anong oras ang pasok?', 'Summarize this file'],
    }
  }
  return {
    text:
      language === 'English'
        ? `Based on ${activePdf.name}, here is the key detail matching "${question}". (UI preview — live Gemini & Groq answers connect next.)`
        : `Ayon sa ${activePdf.name}, ito ang pangunahing detalye para sa "${question}". (UI preview muna — ikokonekta natin sa backend sa susunod na step.)`,
    page: 5,
    pageLabel: 'Page 5',
    quote:
      'Standard office hours run from 8:00 AM to 5:00 PM, Monday through Friday, with a one-hour lunch break.',
    followUps: ['Kailan dapat mag-file ng leave?', 'Key points'],
  }
}

function SagotKitaMobile() {
  // Screens: splash | signin | signup | forgot | main | how | reading | source | avatars
  const [screen, setScreen] = useState('splash')
  const [tab, setTab] = useState('home')
  const [user, setUser] = useState(null)
  const [pdfs, setPdfs] = useState(MOCK_PDFS)
  const [activePdf, setActivePdf] = useState(MOCK_PDFS[0])
  const [messages, setMessages] = useState(MOCK_INITIAL_MESSAGES)
  const [uploadVisible, setUploadVisible] = useState(false)
  const [sourceInfo, setSourceInfo] = useState({ page: 5, quote: '' })

  const handleSignIn = ({ name, email } = {}) => {
    setUser({
      ...MOCK_USER,
      name: name || MOCK_USER.name,
      email: email || MOCK_USER.email,
    })
    setTab('home')
    setScreen('main')
  }

  const handleContinueGuest = () => {
    setUser(null)
    setTab('home')
    setScreen('main')
  }

  const handlePickSample = (fileName) => {
    const existing = pdfs.find((p) => p.name === fileName)
    const chosen = existing || {
      id: `pdf-${Date.now()}`,
      name: fileName,
      pages: fileName.endsWith('.pdf') ? 16 : 1,
      sizeLabel: '1.2 MB',
      chatsCount: 1,
      when: 'Just now',
      saved: Boolean(user),
      overview: `Ready to answer questions from ${fileName} with exact citations.`,
      suggestedQuestions: [
        'What is this file about?',
        'List the key points',
        'Reviewer mode',
      ],
    }
    if (!existing) setPdfs((prev) => [chosen, ...prev])
    setActivePdf(chosen)
    setScreen('reading')
  }

  const handleSendQuestion = (questionText) => {
    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: questionText,
    }
    const reply = buildMockReply(
      questionText,
      activePdf,
      user?.language || 'Taglish',
    )
    const aiMsg = {
      id: `a-${Date.now() + 1}`,
      role: 'assistant',
      ...reply,
    }
    setMessages((prev) => [...prev, userMsg, aiMsg])
    if (user) {
      setUser((prev) =>
        prev
          ? {
              ...prev,
              questionsToday: Math.min(
                prev.questionsLimit,
                prev.questionsToday + 1,
              ),
            }
          : prev,
      )
    }
  }

  const isGreenHeader = screen === 'signin' || screen === 'signup'

  return (
    <SafeAreaView
      style={[
        styles.safe,
        { backgroundColor: isGreenHeader ? COLORS.green : COLORS.bg },
      ]}
      edges={['top', 'bottom']}
    >
      <StatusBar style={isGreenHeader ? 'light' : 'dark'} />

      {screen === 'splash' && (
        <SplashScreen onContinue={() => setScreen('signin')} />
      )}

      {screen === 'signin' && (
        <SignInScreen
          onSignIn={handleSignIn}
          onContinueGuest={handleContinueGuest}
          onGoSignUp={() => setScreen('signup')}
          onGoForgot={() => setScreen('forgot')}
        />
      )}

      {screen === 'signup' && (
        <SignUpScreen
          onSignUp={handleSignIn}
          onGoSignIn={() => setScreen('signin')}
        />
      )}

      {screen === 'forgot' && (
        <ForgotPasswordScreen onBack={() => setScreen('signin')} />
      )}

      {screen === 'how' && (
        <HowItWorksScreen
          onBack={() => setScreen('main')}
          onStartUpload={() => {
            setScreen('main')
            setUploadVisible(true)
          }}
        />
      )}

      {screen === 'reading' && (
        <ReadingScreen
          fileName={activePdf.name}
          pages={activePdf.pages}
          onDone={() => {
            setTab('chat')
            setScreen('main')
          }}
        />
      )}

      {screen === 'source' && (
        <SourceViewerScreen
          fileName={activePdf.name}
          totalPages={activePdf.pages}
          initialPage={sourceInfo.page}
          quote={sourceInfo.quote}
          onBack={() => {
            setTab('chat')
            setScreen('main')
          }}
        />
      )}

      {screen === 'avatars' && (
        <AvatarsScreen
          selectedId={user?.avatar ?? null}
          onSelect={(avatarId) =>
            setUser((prev) => (prev ? { ...prev, avatar: avatarId } : prev))
          }
          onBack={() => {
            setTab('profile')
            setScreen('main')
          }}
        />
      )}

      {screen === 'main' && (
        <View style={styles.mainShell}>
          <View style={styles.tabBody}>
            {tab === 'home' && (
              <HomeScreen
                user={user}
                onOpenUpload={() => setUploadVisible(true)}
                onOpenHowItWorks={() => setScreen('how')}
                onOpenSignIn={() => setScreen('signin')}
                onOpenProfile={() => setTab('profile')}
                onQuickDemoChat={(q) => {
                  setTab('chat')
                  handleSendQuestion(q)
                }}
              />
            )}

            {tab === 'chat' && (
              <ChatScreen
                activePdf={activePdf}
                messages={messages}
                onSendQuestion={handleSendQuestion}
                onOpenSource={(info) => {
                  setSourceInfo(info)
                  setScreen('source')
                }}
                onSwitchFile={() => setUploadVisible(true)}
              />
            )}

            {tab === 'pdfs' && (
              <MyPdfsScreen
                user={user}
                pdfs={pdfs}
                onOpenUpload={() => setUploadVisible(true)}
                onSelectPdf={(pdf) => {
                  setActivePdf(pdf)
                  setTab('chat')
                }}
                onDeletePdf={(id) =>
                  setPdfs((prev) => prev.filter((p) => p.id !== id))
                }
                onGoSignIn={() => setScreen('signin')}
              />
            )}

            {tab === 'profile' && (
              <ProfileScreen
                user={user}
                onUpdateUser={(patch) =>
                  setUser((prev) => (prev ? { ...prev, ...patch } : prev))
                }
                onOpenAvatars={() => setScreen('avatars')}
                onSignOut={() => {
                  setUser(null)
                  setScreen('signin')
                }}
                onGoSignIn={() => setScreen('signin')}
              />
            )}
          </View>

          <BottomNav activeTab={tab} onSelectTab={setTab} />
        </View>
      )}

      <UploadModal
        visible={uploadVisible}
        onClose={() => setUploadVisible(false)}
        onPickSample={handlePickSample}
      />
    </SafeAreaView>
  )
}

export default function App() {
  return (
    <SafeAreaProvider>
      <SagotKitaMobile />
    </SafeAreaProvider>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  mainShell: { flex: 1, backgroundColor: COLORS.bg },
  tabBody: { flex: 1 },
})
