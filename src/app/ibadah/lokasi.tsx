import { FlashList } from '@shopify/flash-list';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { Row } from '../../components/Row';
import { goBack, Screen } from '../../components/Screen';
import { SearchField } from '../../components/SearchField';
import { searchCities, zoneName, type Place } from '../../domain/prayer/cities';
import { locate } from '../../services/location';
import { useSettings } from '../../stores/settings';
import { makeStyles, MAX_CONTENT, space, usePalette } from '../../theme';

const FAILURES = {
  ditolak: 'Izin lokasi tidak diberikan. Tidak apa-apa, cari kotamu di bawah.',
  gagal: 'Lokasi belum terbaca. Nyalakan GPS lalu coba lagi, atau cari kotamu di bawah.',
};

export default function PlaceScreen() {
  const styles = useStyles();
  const palette = usePalette();
  const current = useSettings((s) => s.place);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<'siap' | 'mencari' | keyof typeof FAILURES>('siap');
  const cities = useMemo(() => searchCities(query), [query]);

  const choose = (place: Place) => {
    useSettings.getState().update({ place });
    goBack();
  };
  const detect = async () => {
    setStatus('mencari');
    const result = await locate();
    if (result.ok) choose(result.place);
    else setStatus(result.reason);
  };

  return (
    <Screen title="Pilih kota" subtitle="Untuk waktu shalat dan kiblat" scroll={false}>
      <View style={styles.controls}>
        <Button
          label="Pakai lokasi perangkat"
          icon="locate"
          busy={status === 'mencari'}
          onPress={() => void detect()}
        />
        {(status === 'ditolak' || status === 'gagal') && (
          <AppText variant="small" tone="secang">
            {FAILURES[status]}
          </AppText>
        )}
        <SearchField value={query} onChange={setQuery} placeholder="Cari kabupaten atau kota" />
      </View>
      <FlashList
        data={cities}
        keyExtractor={(item) => `${item.detail}-${item.name}`}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => (
          <View style={styles.item}>
            <Row
              title={item.name}
              detail={`${item.detail}, ${zoneName(item.offset)}`}
              right={
                current?.name === item.name && current.detail === item.detail ? (
                  <Icon name="checkmark-circle" color={palette.daun} />
                ) : undefined
              }
              onPress={() => choose(item)}
            />
          </View>
        )}
        ListEmptyComponent={
          <AppText tone="muted" center style={styles.empty}>
            Kota itu tidak ditemukan. Coba nama kabupatennya.
          </AppText>
        }
      />
    </Screen>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    controls: {
      width: '100%',
      maxWidth: MAX_CONTENT,
      alignSelf: 'center',
      paddingHorizontal: space.lg,
      paddingBottom: space.sm,
      gap: space.md,
    },
    item: {
      width: '100%',
      maxWidth: MAX_CONTENT,
      alignSelf: 'center',
      paddingHorizontal: space.lg,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: c.line,
    },
    empty: { padding: space.xl },
  }),
);
