import { fireEvent, render, screen } from '@testing-library/react-native';
import PlayQuizScreen from '../../app/kuis/main';
import { createQuiz } from '../../domain/quiz/generator';
import { useProgress } from '../../stores/progress';
import { createRandom } from '../../utils/random';

jest.mock('expo-router', () => ({
  router: { push: jest.fn(), dismissTo: jest.fn(), canGoBack: () => true },
  useLocalSearchParams: () => ({ jenis: 'surah', surah: '105-106-107-108-109-110-111-112-113-114' }),
}));

const SEED = 1_766_000_000_000;

it('menjawab sepuluh soal menghasilkan nilai dan menyimpannya', async () => {
  jest.spyOn(Date, 'now').mockReturnValue(SEED);
  useProgress.setState({ quizBest: 0 });
  const surahs = [105, 106, 107, 108, 109, 110, 111, 112, 113, 114];
  const questions = createQuiz(['surah'], surahs, 10, createRandom(SEED));

  await render(<PlayQuizScreen />);
  for (const [i, question] of questions.entries()) {
    expect(screen.getByText(`Soal ${i + 1} dari 10`)).toBeTruthy();
    const wanted =
      i === 0
        ? question.options.find((o) => o.id !== question.answerId)! // sengaja salah satu kali
        : question.options.find((o) => o.id === question.answerId)!;
    await fireEvent.press(screen.getByText(wanted.label));
    expect(screen.getByText(i === 0 ? /Belum tepat/ : 'Benar')).toBeTruthy();
    await fireEvent.press(screen.getByText(i === 9 ? 'Lihat hasil' : 'Soal berikutnya'));
  }
  expect(screen.getByText('9 dari 10 benar')).toBeTruthy();
  expect(useProgress.getState().quizBest).toBe(90);
});
