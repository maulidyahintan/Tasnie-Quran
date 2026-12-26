import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { ArabicText } from '../../components/ArabicText';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { ayahOfDay } from '../../content/dailyAyah';
import { getAyah } from '../../domain/quran/repository';
import { getSurah } from '../../domain/quran/surahs';
import { ayahAsText, canShareImage, shareText } from '../../services/share';
import { space } from '../../theme';
import { ShareImageSheet } from '../ayah/ShareCard';

export function AyahOfDay({ today }: { today: number }) {
  const ayah = getAyah(ayahOfDay(today));
  const [sharing, setSharing] = useState(false);
  return (
    <Card>
      <ArabicText size={26} center>
        {ayah.text}
      </ArabicText>
      <AppText center>{ayah.translation}</AppText>
      <AppText variant="label" tone="kunyit" center>
        QS. {getSurah(ayah.surah).name}: {ayah.ayah}
      </AppText>
      <View style={styles.actions}>
        <Button
          label="Buka ayat"
          icon="book-outline"
          kind="quiet"
          style={styles.grow}
          onPress={() =>
            router.push({ pathname: '/surah/[id]', params: { id: ayah.surah, ayat: ayah.ayah } })
          }
        />
        <Button
          label="Bagikan"
          icon="share-social-outline"
          kind="quiet"
          style={styles.grow}
          onPress={() =>
            canShareImage ? setSharing(true) : void shareText(ayahAsText(ayah)).catch(() => undefined)
          }
        />
      </View>
      <ShareImageSheet ayah={ayah} visible={sharing} onClose={() => setSharing(false)} />
    </Card>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', marginTop: space.xs },
  grow: { flex: 1 },
});
