import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { makeStyles, MAX_CONTENT, space } from '../theme';
import { AppText } from './AppText';
import { IconButton } from './Button';

interface Props {
  title: string;
  visible: boolean;
  onClose: () => void;
  /** false bila isinya daftar panjang yang menggulir sendiri; lembarnya jadi setinggi layar. */
  scroll?: boolean;
  children: ReactNode;
}

export function Sheet({ title, visible, onClose, scroll = true, children }: Props) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Tutup" />
        <View style={[styles.sheet, !scroll && styles.tall, { paddingBottom: insets.bottom + space.lg }]}>
          <View style={styles.grabber} />
          <View style={styles.header}>
            <AppText variant="title" style={styles.title}>
              {title}
            </AppText>
            <IconButton icon="close" label="Tutup" onPress={onClose} />
          </View>
          {scroll ? (
            <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
              {children}
            </ScrollView>
          ) : (
            <View style={styles.fill}>{children}</View>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    root: { flex: 1, justifyContent: 'flex-end', backgroundColor: c.scrim },
    sheet: {
      width: '100%',
      maxWidth: MAX_CONTENT,
      maxHeight: '88%',
      alignSelf: 'center',
      backgroundColor: c.paper,
      borderTopLeftRadius: 28,
      borderTopRightRadius: 28,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingLeft: space.lg,
      paddingRight: space.sm,
      paddingTop: space.xs,
    },
    grabber: {
      width: 40,
      height: 4,
      borderRadius: 2,
      alignSelf: 'center',
      marginTop: space.sm,
      backgroundColor: c.line,
    },
    title: { flex: 1 },
    tall: { height: '88%' },
    fill: { flex: 1 },
    body: { paddingHorizontal: space.lg, paddingTop: space.sm, gap: space.md },
  }),
);
