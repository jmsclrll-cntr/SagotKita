import { Platform } from 'react-native'

export const COLORS = {
  bg: '#FBF6EA',
  surface: '#FFFFFF',
  surfaceSoft: '#EFE6D2',
  borderSoft: '#E3D9BF',
  ink: '#1B1B18',
  muted: '#5C5A52',
  subtle: '#8A8371',
  orange: '#F5A623',
  orangePressed: '#E59819',
  yellow: '#FFE08A',
  green: '#1F5C4A',
  greenDark: '#174739',
  danger: '#B3261E',
  white: '#FFFFFF',
}

export const RADII = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  pill: 999,
}

export function hardShadow(offset = 4) {
  return Platform.select({
    ios: {
      shadowColor: '#1B1B18',
      shadowOffset: { width: offset, height: offset },
      shadowOpacity: 1,
      shadowRadius: 0,
    },
    android: {
      elevation: offset + 2,
      borderBottomWidth: 2 + Math.min(offset, 3),
      borderRightWidth: 2 + Math.min(offset, 2),
    },
    default: {
      boxShadow: `${offset}px ${offset}px 0px #1B1B18`,
    },
  })
}
