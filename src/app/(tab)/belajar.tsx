import { router } from 'expo-router';
import { AppText } from '../../components/AppText';
import { Icon } from '../../components/Icon';
import { IconBadge } from '../../components/IconTile';
import { Row } from '../../components/Row';
import { RowGroup } from '../../components/RowGroup';
import { Screen } from '../../components/Screen';
import { Section } from '../../components/Section';
import { TAHSIN_STEPS } from '../../content/tahsin';
import { TAJWID_LESSONS } from '../../content/tajwid';
import { useProgress } from '../../stores/progress';
import { usePalette } from '../../theme';

export default function LearnScreen() {
  const palette = usePalette();
  const lessons = useProgress((s) => s.lessons);
  const check = (id: string) =>
    lessons.includes(id) ? <Icon name="checkmark-circle" size={20} color={palette.daun} /> : undefined;

  return (
    <Screen root title="Belajar">
      <AppText tone="muted">
        Mulai dari huruf, lanjut membaca, lalu tajwid. Sentuh contoh mana pun untuk mendengarnya.
      </AppText>

      <Section title="Huruf">
        <RowGroup>
          <Row
            title="Huruf hijaiyah"
            left={<IconBadge icon="text" />}
            detail="28 huruf, cara membaca, dan kesalahan yang sering terjadi"
            chevron
            onPress={() => router.push('/belajar/huruf')}
          />
          <Row
            title="Makharijul huruf"
            left={<IconBadge icon="chatbubble-ellipses" tint="secang" />}
            detail="17 tempat keluar huruf dengan gambar"
            chevron
            onPress={() => router.push('/belajar/makhraj')}
          />
          <Row
            title="Sifat huruf"
            left={<IconBadge icon="options" tint="kunyit" />}
            detail="5 pasang berlawanan dan 7 tanpa lawan"
            chevron
            onPress={() => router.push('/belajar/sifat')}
          />
        </RowGroup>
      </Section>

      <Section title="Tahsin: belajar membaca">
        <RowGroup>
          {TAHSIN_STEPS.map((step, i) => (
            <Row
              key={step.id}
              title={`${i + 1}. ${step.title}`}
              detail={step.summary}
              chevron
              right={check(`tahsin-${step.id}`)}
              onPress={() => router.push({ pathname: '/belajar/tahsin/[id]', params: { id: step.id } })}
            />
          ))}
          <Row
            title="Memperbaiki Al-Fatihah"
            detail="Ayat demi ayat, kata yang sering keliru"
            chevron
            right={check('fatihah')}
            onPress={() => router.push('/belajar/fatihah')}
          />
        </RowGroup>
      </Section>

      <Section title="Hukum tajwid">
        <RowGroup>
          {TAJWID_LESSONS.map((lesson) => (
            <Row
              key={lesson.id}
              title={lesson.title}
              detail={lesson.summary}
              chevron
              right={check(`tajwid-${lesson.id}`)}
              onPress={() => router.push({ pathname: '/belajar/tajwid/[id]', params: { id: lesson.id } })}
            />
          ))}
        </RowGroup>
      </Section>
    </Screen>
  );
}
