import { StyleSheet, Text, View } from 'react-native'
import Svg, { Path, Rect } from 'react-native-svg'
import { COLORS, hardShadow } from '../theme/tokens'

export function BrandMark({ size = 32, elevated = false }) {
  const radius = Math.round(size * 0.25)
  return (
    <View
      style={[
        styles.markBox,
        {
          width: size,
          height: size,
          borderRadius: radius,
        },
        elevated && hardShadow(4),
      ]}
    >
      <Svg width={size * 0.62} height={size * 0.62} viewBox="0 0 24 24">
        <Path
          d="M4 5.5C4 4.67 4.67 4 5.5 4h13C19.33 4 20 4.67 20 5.5v10c0 .83-.67 1.5-1.5 1.5H10l-4.2 3.2c-.5.38-1.2.02-1.2-.6V17H5.5C4.67 17 4 16.33 4 15.5v-10Z"
          fill={COLORS.ink}
        />
        <Rect x="7.5" y="7.8" width="9" height="2" rx="1" fill={COLORS.white} />
        <Rect x="7.5" y="11.5" width="6" height="2" rx="1" fill={COLORS.white} />
      </Svg>
    </View>
  )
}

export default function BrandLogo({
  size = 22,
  light = false,
  markSize = 28,
}) {
  return (
    <View style={styles.row}>
      <BrandMark size={markSize} />
      <Text style={[styles.wordmark, { fontSize: size }]}>
        <Text style={{ color: light ? COLORS.white : COLORS.ink }}>Sagot</Text>
        <Text style={{ color: light ? COLORS.yellow : COLORS.orange }}>
          Kita
        </Text>
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  markBox: {
    backgroundColor: COLORS.orange,
    borderWidth: 2,
    borderColor: COLORS.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wordmark: {
    fontWeight: '900',
    letterSpacing: -0.5,
  },
})
