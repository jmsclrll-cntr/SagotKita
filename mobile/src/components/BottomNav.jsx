import { Ionicons } from '@expo/vector-icons'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { COLORS, RADII } from '../theme/tokens'

const TABS = [
  { id: 'home', label: 'Home', icon: 'home-outline', activeIcon: 'home' },
  {
    id: 'chat',
    label: 'Chat',
    icon: 'chatbubble-ellipses-outline',
    activeIcon: 'chatbubble-ellipses',
  },
  {
    id: 'pdfs',
    label: 'My PDFs',
    icon: 'document-text-outline',
    activeIcon: 'document-text',
  },
  {
    id: 'profile',
    label: 'Profile',
    icon: 'person-outline',
    activeIcon: 'person',
  },
]

export default function BottomNav({ activeTab, onSelectTab }) {
  return (
    <View style={styles.wrapper}>
      <View style={styles.pill}>
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id
          return (
            <Pressable
              key={tab.id}
              onPress={() => onSelectTab(tab.id)}
              style={[styles.tabItem, isActive && styles.tabItemActive]}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
            >
              <Ionicons
                name={isActive ? tab.activeIcon : tab.icon}
                size={19}
                color={isActive ? COLORS.ink : '#C7C1B2'}
              />
              <Text
                style={[styles.tabLabel, isActive && styles.tabLabelActive]}
                numberOfLines={1}
              >
                {tab.label}
              </Text>
            </Pressable>
          )
        })}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 14,
    backgroundColor: COLORS.bg,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.ink,
    borderRadius: RADII.pill,
    padding: 6,
  },
  tabItem: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRadius: RADII.pill,
    gap: 2,
  },
  tabItemActive: {
    backgroundColor: COLORS.orange,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#C7C1B2',
  },
  tabLabelActive: {
    color: COLORS.ink,
  },
})
