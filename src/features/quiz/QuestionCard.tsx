import { useCallback, useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { ArabicText } from '../../components/ArabicText';
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import type { QuizKind, QuizOption, QuizQuestion } from '../../domain/quiz/generator';
import { getAyah } from '../../domain/quran/repository';
import { getSurah } from '../../domain/quran/surahs';
import { playAyah } from '../../services/audio/cue';
import { useSettings } from '../../stores/settings';
import { makeStyles, radius, space, usePalette } from '../../theme';

const PROMPTS: Record<QuizKind, string> = {
  lanjutkan: 'Apa ayat sesudahnya?',
  simak: 'Dengarkan. Apa ayat sesudahnya?',
  sebelumnya: 'Apa ayat sebelumnya?',
  lengkapi: 'Kata apa yang hilang?',
  surah: 'Ayat ini ada di surah apa?',
};

interface Props {
  question: QuizQuestion;
  picked: string | null;
  onPick: (id: string) => void;
}

export function QuestionCard({ question, picked, onPick }: Props) {
  const styles = useStyles();
  const reciterId = useSettings((s) => s.reciterId);
  const ayah = getAyah(question.ayah);
  const answered = picked !== null;
  const correct = picked === question.answerId;
  const play = useCallback(() => void playAyah(reciterId, question.ayah), [question.ayah, reciterId]);

  useEffect(() => {
    if (question.kind === 'simak') play();
  }, [play, question.kind]);

  const place = `${getSurah(ayah.surah).name} ayat ${ayah.ayah}`;
  return (
    <View style={styles.card}>
      <AppText variant="title">{PROMPTS[question.kind]}</AppText>
      {/* Pada soal tebak surah, letak ayat baru dibuka setelah menjawab. */}
      {(question.kind !== 'surah' || answered) && (
        <AppText variant="small" tone="muted">
          {place}
        </AppText>
      )}

      <View style={styles.prompt}>
        {question.kind === 'simak' && !answered ? (
          <Button label="Putar lagi" icon="volume-high" kind="secondary" onPress={play} />
        ) : (
          <ArabicText size={27}>
            {question.blank === null || answered ? ayah.text : withBlank(ayah.words, question.blank)}
          </ArabicText>
        )}
      </View>

      <View style={styles.options}>
        {question.options.map((option) => (
          <Option
            key={option.id}
            option={option}
            answerId={question.answerId}
            picked={picked}
            onPick={onPick}
          />
        ))}
      </View>

      {answered && (
        <View style={styles.feedback} accessibilityLiveRegion="polite">
          <AppText variant="heading" tone={correct ? 'daun' : 'secang'}>
            {correct ? 'Benar' : 'Belum tepat. Jawaban yang benar ditandai hijau.'}
          </AppText>
          <Button
            label="Dengar jawabannya"
            icon="volume-medium"
            kind="secondary"
            onPress={() => void playAyah(reciterId, question.reveal)}
          />
        </View>
      )}
    </View>
  );
}

/** Titik-titik panjang menggantikan kata; teks ayat lainnya tidak diubah. */
const withBlank = (words: readonly string[], blank: number): string =>
  words.map((word, i) => (i === blank ? '\u2026\u2026\u2026' : word)).join(' ');

interface OptionProps {
  option: QuizOption;
  answerId: string;
  picked: string | null;
  onPick: (id: string) => void;
}

function Option({ option, answerId, picked, onPick }: OptionProps) {
  const styles = useStyles();
  const palette = usePalette();
  const answered = picked !== null;
  const right = answered && option.id === answerId;
  const wrong = answered && option.id === picked && !right;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: answered, selected: option.id === picked }}
      disabled={answered}
      onPress={() => onPick(option.id)}
      style={({ pressed }) => [
        styles.option,
        pressed && styles.pressed,
        right && styles.right,
        wrong && styles.wrong,
      ]}
    >
      <View style={styles.optionText}>
        {option.arabic ? (
          <ArabicText size={22}>{option.label}</ArabicText>
        ) : (
          <AppText variant="heading" style={styles.latin}>
            {option.label}
          </AppText>
        )}
      </View>
      {right && <Icon name="checkmark-circle" color={palette.daun} />}
      {wrong && <Icon name="close-circle" color={palette.secang} />}
    </Pressable>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    card: { marginTop: space.lg, gap: space.sm },
    prompt: { paddingVertical: space.sm },
    options: { gap: space.sm },
    option: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.sm,
      minHeight: 56,
      paddingHorizontal: space.md,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: c.line,
      backgroundColor: c.surface,
    },
    optionText: { flex: 1 },
    latin: { paddingVertical: space.sm },
    pressed: { backgroundColor: c.nilaSoft },
    right: { backgroundColor: c.daunSoft, borderColor: c.daun },
    wrong: { backgroundColor: c.secangSoft, borderColor: c.secang },
    feedback: { gap: space.sm, marginTop: space.sm },
  }),
);
