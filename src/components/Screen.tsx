import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { makeStyles, MAX_CONTENT, space } from '../theme';
import { AppText } from './AppText';
import { IconButton } from './Button';

interface Props {
  title?: string;
  /** Gambar kepala selebar layar pengganti judul, misalnya langit di beranda. */
  hero?: ReactNode;
  subtitle?: string;
  /** Layar tab tidak punya tombol kembali. */
  root?: boolean;
  actions?: ReactNode;
  footer?: ReactNode;
  /** false bila isi mengatur gulirannya sendiri, misalnya FlashList. */
  scroll?: boolean;
  children: ReactNode;
}

export function Screen({ title, hero, subtitle, root, actions, footer, scroll = true, children }: Props) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.screen, { paddingTop: hero ? 0 : insets.top }]}>
      {title !== undefined && (
        <View style={[styles.header, styles.column]}>
          {!root && <IconButton icon="arrow-back" label="Kembali" onPress={goBack} />}
          <View style={styles.titles}>
            <AppText variant={root ? 'display' : 'title'} numberOfLines={1} accessibilityRole="header">
              {title}
            </AppText>
            {subtitle ? (
              <AppText variant="small" tone="muted" numberOfLines={1}>
                {subtitle}
              </AppText>
            ) : null}
          </View>
          {actions}
        </View>
      )}
      {scroll ? (
        <ScrollView keyboardShouldPersistTaps="handled">
          {hero}
          <View style={[styles.content, styles.column]}>{children}</View>
        </ScrollView>
      ) : (
        <View style={styles.fill}>{children}</View>
      )}
      {footer ? <View style={{ paddingBottom: root ? 0 : insets.bottom }}>{footer}</View> : null}
    </View>
  );
}

/** Tautan langsung (web/deep link) tidak punya riwayat, jadi kembali ke beranda. */
export function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: c.paper },
    column: { width: '100%', maxWidth: MAX_CONTENT, alignSelf: 'center' },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: space.sm,
      paddingVertical: space.sm,
      minHeight: 60,
    },
    titles: { flex: 1, paddingHorizontal: space.sm },
    content: { paddingHorizontal: space.lg, paddingBottom: space.xxl, paddingTop: space.xs },
    fill: { flex: 1 },
  }),
);
