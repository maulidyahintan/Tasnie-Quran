import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { ProgressBar } from '../../components/ProgressBar';
import { Screen } from '../../components/Screen';
import { createQuiz, type QuizKind, type QuizQuestion } from '../../domain/quiz/generator';
import { QuestionCard } from '../../features/quiz/QuestionCard';
import { stopCue } from '../../services/audio/cue';
import { useProgress } from '../../stores/progress';
import { space } from '../../theme';
import { createRandom } from '../../utils/random';

const QUESTIONS = 10;
const ALL: readonly QuizKind[] = ['lanjutkan', 'lengkapi', 'surah', 'simak', 'sebelumnya'];

export default function PlayQuizScreen() {
  const { jenis, surah } = useLocalSearchParams<{ jenis?: string; surah?: string }>();
  const [seed, setSeed] = useState(() => Date.now());
  const questions = useMemo(() => buildQuiz(jenis, surah, seed), [jenis, seed, surah]);
  return <Quiz key={seed} questions={questions} onRestart={() => setSeed(Date.now())} />;
}

function buildQuiz(jenis: string | undefined, surah: string | undefined, seed: number): QuizQuestion[] {
  const kinds = ALL.includes(jenis as QuizKind) ? [jenis as QuizKind] : ALL;
  const numbers = (surah ?? '')
    .split('-')
    .map(Number)
    .filter((n) => Number.isInteger(n) && n >= 1 && n <= 114);
  const surahs = numbers.length > 0 ? numbers : [112, 113, 114];
  return createQuiz(kinds, surahs, QUESTIONS, createRandom(seed));
}

function Quiz({ questions, onRestart }: { questions: readonly QuizQuestion[]; onRestart: () => void }) {
  const recordQuiz = useProgress((s) => s.recordQuiz);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [correct, setCorrect] = useState(0);
  const question = questions[index];

  useEffect(() => stopCue, []);

  if (questions.length === 0) {
    return (
      <Screen title="Kuis hafalan">
        <AppText>
          Surah yang dipilih terlalu pendek untuk jenis soal ini. Pilih cakupan yang lebih luas.
        </AppText>
        <Button label="Kembali" style={styles.next} onPress={() => router.dismissTo('/kuis')} />
      </Screen>
    );
  }

  if (!question) {
    const percent = Math.round((correct / questions.length) * 100);
    return (
      <Screen title="Hasil kuis">
        <AppText variant="display">{`${correct} dari ${questions.length} benar`}</AppText>
        <AppText tone="muted" style={styles.result}>
          {comment(percent)}
        </AppText>
        <Button label="Main lagi" icon="refresh" onPress={onRestart} />
        <Button
          label="Kembali ke daftar kuis"
          kind="secondary"
          style={styles.next}
          onPress={() => router.dismissTo('/kuis')}
        />
      </Screen>
    );
  }

  const pick = (id: string) => {
    setPicked(id);
    if (id === question.answerId) setCorrect((n) => n + 1);
  };
  const next = () => {
    stopCue();
    if (index + 1 === questions.length) recordQuiz(Math.round((correct / questions.length) * 100));
    setPicked(null);
    setIndex((n) => n + 1);
  };

  return (
    <Screen title={`Soal ${index + 1} dari ${questions.length}`}>
      <ProgressBar value={index / questions.length} label="Kemajuan kuis" />
      <QuestionCard key={question.id} question={question} picked={picked} onPick={pick} />
      {picked !== null && (
        <View style={styles.next}>
          <Button label={index + 1 === questions.length ? 'Lihat hasil' : 'Soal berikutnya'} onPress={next} />
        </View>
      )}
    </Screen>
  );
}

function comment(percent: number): string {
  if (percent === 100) return 'Masyaallah, semuanya tepat. Coba cakupan yang lebih luas.';
  if (percent >= 70) return 'Alhamdulillah, sudah bagus. Ulangi surah yang tadi masih ragu.';
  return 'Dengarkan lagi surahnya bersama qori, lalu coba kembali.';
}

const styles = StyleSheet.create({ next: { marginTop: space.lg }, result: { marginVertical: space.lg } });
