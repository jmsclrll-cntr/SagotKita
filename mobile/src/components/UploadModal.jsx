import { Ionicons } from '@expo/vector-icons'
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native'
import { COLORS, RADII, hardShadow } from '../theme/tokens'

export default function UploadModal({ visible, onClose, onPickSample }) {
  const pickFile = (sampleName) => {
    onClose()
    onPickSample(sampleName)
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={() => {}}>
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Upload your PDF</Text>
              <Text style={styles.subtitle}>Pick a file, then ask away.</Text>
            </View>
            <Pressable onPress={onClose} style={styles.closeCircle}>
              <Ionicons name="close" size={18} color={COLORS.ink} />
            </Pressable>
          </View>

          {/* Dashed Dropbox */}
          <Pressable
            onPress={() => pickFile('sample-handbook.pdf')}
            style={styles.dropzone}
          >
            <View style={styles.uploadIconBox}>
              <Ionicons
                name="cloud-upload-outline"
                size={24}
                color={COLORS.green}
              />
            </View>
            <Text style={styles.dropTitle}>Tap to choose a file</Text>
            <View style={styles.browseBtn}>
              <Text style={styles.browseText}>Browse files</Text>
            </View>
          </Pressable>

          {/* Aligned real mobile sources (PDF + Camera + Gallery) */}
          <Text style={styles.divider}>o mag-upload gamit ang</Text>
          <View style={styles.sourceRow}>
            {[
              {
                label: 'Pick PDF',
                icon: 'document-text-outline',
                sample: 'sample-handbook.pdf',
              },
              {
                label: 'Take Photo',
                icon: 'camera-outline',
                sample: 'scanned-notes.jpg',
              },
              {
                label: 'Gallery',
                icon: 'images-outline',
                sample: 'handout-photo.png',
              },
            ].map((src) => (
              <Pressable
                key={src.label}
                onPress={() => pickFile(src.sample)}
                style={styles.sourceBtn}
              >
                <Ionicons name={src.icon} size={16} color={COLORS.ink} />
                <Text style={styles.sourceText}>{src.label}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.limitNote}>
            PDF or image, up to 10 MB (Free: up to 5 saved PDFs · 25 MB total).
          </Text>

          {/* Yellow Tip Card (matches guide screen 07) */}
          <View style={styles.tipCard}>
            <Text style={styles.tipText}>
              <Text style={{ fontWeight: '900' }}>Tip: </Text>
              Mas malinaw ang sagot kung text-based ang PDF. Kung scanned o
              photo, babasahin pa rin namin ito.
            </Text>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  )
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(27,27,24,0.55)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: COLORS.bg,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderRightWidth: 2,
    borderColor: COLORS.ink,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 28,
    gap: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.ink,
  },
  subtitle: {
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 2,
  },
  closeCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    borderColor: COLORS.ink,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dropzone: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: COLORS.green,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.white,
    paddingVertical: 22,
    paddingHorizontal: 16,
    alignItems: 'center',
    gap: 10,
  },
  uploadIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    backgroundColor: COLORS.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dropTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.ink,
  },
  browseBtn: {
    backgroundColor: COLORS.orange,
    borderWidth: 2,
    borderColor: COLORS.ink,
    borderRadius: RADII.md,
    paddingHorizontal: 22,
    paddingVertical: 10,
    ...hardShadow(3),
  },
  browseText: {
    fontSize: 13,
    fontWeight: '900',
    color: COLORS.ink,
  },
  divider: {
    textAlign: 'center',
    fontSize: 11,
    color: COLORS.muted,
  },
  sourceRow: {
    flexDirection: 'row',
    gap: 8,
  },
  sourceBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    borderRadius: RADII.md,
    paddingVertical: 10,
  },
  sourceText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.ink,
  },
  limitNote: {
    textAlign: 'center',
    fontSize: 11,
    color: COLORS.muted,
  },
  tipCard: {
    backgroundColor: COLORS.yellow,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    borderRadius: RADII.md,
    padding: 12,
  },
  tipText: {
    fontSize: 11,
    lineHeight: 16,
    color: COLORS.ink,
  },
})
