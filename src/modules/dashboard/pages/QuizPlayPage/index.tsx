'use client';
import React, {
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Text, View } from 'react-native-web';
import { Button, Checkbox, Modal, Radio, Skeleton } from 'antd';
import { useParams, useRouter } from 'next/navigation';
import AppButton from '@components/AppButton';
import { useResponsive } from '@/styles/responsive';
import { asButton } from '@/utils/asButton';
import { useExamExitGuard } from '~mdDashboard/utils/useExamExitGuard';
import ExamSidebar, {
  ExamItemState,
} from '~mdDashboard/components/ExamSidebar';
import { messageApi } from '@hooks';
import { dashboardQuery } from '~mdDashboard/redux';
import { usePremium } from '@/modules/premium/usePremium';
import type {
  PlayQuestion,
  QuestionResponse,
  QuizSubmitResult,
} from '~mdDashboard/redux/RTKQuery/types';
import DragDropQuestion from './DragDropQuestion';
import styles from './styles';

type Responses = Record<number, QuestionResponse>;

const fmt = (sec: number) =>
  `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

const isAnswered = (q: PlayQuestion, r?: QuestionResponse) =>
  q.type === 'dragdrop'
    ? Object.keys(r?.placements ?? {}).length === (q.blanks ?? 0)
    : (r?.selected?.length ?? 0) > 0;

const PART_LABEL: Record<number, string> = {
  1: 'Part 1 – Mô tả tranh',
  2: 'Part 2 – Hỏi và đáp',
  3: 'Part 3 – Hội thoại',
  4: 'Part 4 – Bài nói ngắn',
  5: 'Part 5 – Hoàn thành câu',
  6: 'Part 6 – Hoàn thành đoạn văn',
  7: 'Part 7 – Đọc hiểu',
};
const LISTENING = [1, 2, 3, 4];

const QuizPlayPage: React.FC = () => {
  const router = useRouter();
  const { quizId } = useParams<{ quizId: string }>();
  const {
    data: quiz,
    isFetching,
    isError,
    error,
    refetch,
  } = dashboardQuery.useGetPlayQuizQuery(quizId, {
    refetchOnMountOrArgChange: true,
  });
  const { openUpgrade } = usePremium();
  const [submitQuiz, { isLoading: isSubmitting }] =
    dashboardQuery.useSubmitPlayQuizMutation();
  const [responses, setResponses] = useState<Responses>({});
  const [result, setResult] = useState<QuizSubmitResult | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  // Bài không đặt giờ thì đếm lên thời gian đã làm.
  const [elapsed, setElapsed] = useState(0);
  const { isDesktop } = useResponsive();
  const submitted = useRef(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  // Đề nhiều Part (TOEIC): học viên chọn làm toàn bộ / Nghe / Đọc / từng Part
  // trước khi bắt đầu. null = chưa chọn.
  const [chosenParts, setChosenParts] = useState<number[] | null>(null);
  const [page, setPage] = useState(0);
  // Chiều cao thanh giờ/nộp bài (đổi khi mở danh sách câu) để đoạn đọc dính
  // ngay bên dưới, không bị che.
  const [barH, setBarH] = useState(110);
  useEffect(() => {
    const el = document.getElementById('quiz-top-bar');
    if (!el) return;
    const ro = new ResizeObserver(() => setBarH(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  });
  const [draftParts, setDraftParts] = useState<number[]>([]);
  const allParts = useMemo(
    () =>
      [
        ...new Set(
          (quiz?.questions ?? []).map(q => q.part).filter(Boolean) as number[],
        ),
      ].sort((a, b) => a - b),
    [quiz],
  );
  const needsChooser = allParts.length > 1;
  const started = !needsChooser || chosenParts !== null;
  const visibleQuestions = useMemo(
    () =>
      chosenParts
        ? (quiz?.questions ?? []).filter(
            q => q.part && chosenParts.includes(q.part),
          )
        : (quiz?.questions ?? []),
    [quiz, chosenParts],
  );

  const attemptsLeft = quiz?.maxAttempts
    ? quiz.maxAttempts - quiz.attemptsUsed
    : null;
  const outOfAttempts = attemptsLeft !== null && attemptsLeft <= 0;
  // Thoát bài thì về đúng tab Luyện tập của bài (TOEIC, AI...), không về MOS.
  const practiceUrl = quiz?.subject
    ? `/dashboard/practice?mode=${quiz.subject}`
    : '/dashboard/practice';
  // Đang làm bài (chưa nộp) thì rời trang phải xác nhận, giống đề thi thử MOS.
  const exitGuard = useExamExitGuard(
    !!quiz && started && !result && !outOfAttempts,
    quizId,
    practiceUrl,
  );
  // Bài nghe dùng 1 file audio dài cho cả bài: trình phát dính trên đầu để
  // tạm dừng/tua lại khi cuộn xuống câu dưới.
  const audioUrls = [
    ...new Set(visibleQuestions.map(q => q.audioUrl).filter(Boolean)),
  ];
  const sharedAudio = audioUrls.length === 1 ? audioUrls[0] : null;
  // Nút nhảy tới đầu từng Part nghe trong file audio dài.
  const partJumps = LISTENING.flatMap(p => {
    const first = visibleQuestions.find(
      q => q.part === p && q.audioStart !== undefined,
    );
    return first ? [{ part: p, at: first.audioStart as number }] : [];
  });
  const seekTo = (sec: number) => {
    const a = audioRef.current;
    if (!a) return;
    a.currentTime = sec;
    a.play().catch(() => undefined);
  };

  // Mỗi lần có đề mới (vào trang / làm lại) thì đặt lại bài làm + đồng hồ.
  useEffect(() => {
    if (!quiz) return;
    setResponses({});
    setResult(null);
    submitted.current = false;
    setChosenParts(null);
    setPage(0);
    setDraftParts(allParts);
    // Đề chọn Part: đồng hồ chỉ chạy sau khi bấm Bắt đầu (xem startExam).
    setSecondsLeft(
      quiz.timeLimitMinutes && !needsChooser
        ? quiz.timeLimitMinutes * 60
        : null,
    );
    setElapsed(0);
  }, [quiz?._id, quiz?.attemptsUsed]);

  const startExam = (parts: number[]) => {
    if (!quiz) return;
    setChosenParts(parts);
    setPage(0);
    const count = quiz.questions.filter(
      q => q.part && parts.includes(q.part),
    ).length;
    // Thời gian chia theo số câu đã chọn.
    if (quiz.timeLimitMinutes) {
      setSecondsLeft(
        Math.ceil((quiz.timeLimitMinutes * 60 * count) / quiz.questions.length),
      );
    }
    window.scrollTo({ top: 0 });
  };

  // Vào thẳng đoạn nghe của câu đầu tiên đang hiển thị (Part đã chọn, hoặc bài
  // ôn tập ngắn lấy từ giữa file audio dài của đề full).
  const firstAudioStart = visibleQuestions.find(
    q => q.audioStart !== undefined,
  )?.audioStart;
  useEffect(() => {
    if (chosenParts && firstAudioStart !== undefined && audioRef.current) {
      audioRef.current.currentTime = firstAudioStart;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chosenParts]);

  useEffect(() => {
    if (!quiz || quiz.timeLimitMinutes || result || !started) return;
    const t = setInterval(() => setElapsed(s => s + 1), 1000);
    return () => clearInterval(t);
  }, [quiz, result, started]);

  const setResponse = (index: number, patch: Partial<QuestionResponse>) =>
    setResponses(prev => ({
      ...prev,
      [index]: { ...prev[index], questionIndex: index, ...patch },
    }));

  const handleSubmit = async (auto = false) => {
    if (!quiz || submitted.current) return;
    submitted.current = true;
    try {
      const partial =
        chosenParts && chosenParts.length < allParts.length
          ? chosenParts
          : undefined;
      const res = await submitQuiz({
        id: quiz._id,
        responses: Object.values(responses).filter(r =>
          visibleQuestions.some(q => q.index === r.questionIndex),
        ),
        parts: partial,
      }).unwrap();
      setResult(res);
      if (auto) messageApi.info('Hết giờ, bài đã được nộp tự động');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e: unknown) {
      submitted.current = false;
      messageApi.error(
        (e as { data?: { message?: string } })?.data?.message ||
          'Nộp bài thất bại, thử lại nhé',
      );
    }
  };

  // Đồng hồ đếm ngược; hết giờ tự nộp phần đã làm.
  const submitRef = useRef(handleSubmit);
  submitRef.current = handleSubmit;
  useEffect(() => {
    if (secondsLeft === null || result || outOfAttempts) return;
    if (secondsLeft <= 0) {
      submitRef.current(true);
      return;
    }
    const t = setTimeout(() => setSecondsLeft(s => (s ?? 1) - 1), 1000);
    return () => clearTimeout(t);
  }, [secondsLeft, result, outOfAttempts]);

  const reviewByIndex = useMemo(
    () => new Map((result?.review ?? []).map(r => [r.index, r])),
    [result],
  );

  if (isFetching && !quiz) {
    return (
      <View style={styles.page}>
        <Skeleton active paragraph={{ rows: 8 }} />
      </View>
    );
  }
  if (isError || !quiz) {
    const premiumLocked = (error as { status?: number })?.status === 403;
    return (
      <View style={styles.page}>
        <View style={styles.centered}>
          <Text style={styles.meta}>
            {premiumLocked
              ? 'Đề này dành cho thành viên Premium.'
              : 'Không tải được bài tập này.'}
          </Text>
          <AppButton
            style={styles.button}
            onClick={() =>
              premiumLocked
                ? openUpgrade('Đề này dành cho thành viên Premium.')
                : refetch()
            }>
            {premiumLocked ? 'Nâng cấp Premium' : 'Thử lại'}
          </AppButton>
        </View>
      </View>
    );
  }

  const answeredCount = visibleQuestions.filter(q =>
    isAnswered(q, responses[q.index]),
  ).length;
  const countOf = (parts: number[]) =>
    quiz.questions.filter(q => q.part && parts.includes(q.part)).length;
  const draftMinutes = quiz.timeLimitMinutes
    ? Math.ceil(
        (quiz.timeLimitMinutes * countOf(draftParts)) / quiz.questions.length,
      )
    : null;
  const listeningParts = allParts.filter(p => LISTENING.includes(p));
  const readingParts = allParts.filter(p => !LISTENING.includes(p));

  const inProgress = !result && !outOfAttempts;
  // Bài có đoạn đọc (Part 6/7) trên màn rộng: đoạn đọc bên trái, câu hỏi bên
  // phải, khung giờ/nộp bài chuyển lên thanh dính phía trên.
  const hasPassages = visibleQuestions.some(q => q.passage);
  const split = isDesktop && hasPassages;
  type VQ = (typeof visibleQuestions)[number];
  // Trang = [đầu, cuối) trong visibleQuestions.
  const pages: [number, number][] = [];
  for (let i = 0; i < visibleQuestions.length;) {
    const p = visibleQuestions[i].passage;
    let j = i + 1;
    while (
      j < visibleQuestions.length &&
      (p ? visibleQuestions[j].passage === p : !visibleQuestions[j].passage)
    )
      j++;
    pages.push([i, j]);
    i = j;
  }
  const goPage = (n: number, then?: () => void) => {
    setPage(n);
    setTimeout(then ?? (() => window.scrollTo({ top: 0 })), 0);
  };
  const sidebarEl = (
    <ExamSidebar
      timerLabel={
        secondsLeft !== null ? 'Thời gian còn lại' : 'Thời gian đã làm'
      }
      timerText={fmt(secondsLeft !== null ? Math.max(secondsLeft, 0) : elapsed)}
      warn={secondsLeft !== null && secondsLeft <= 60 && !result}
      answeredCount={answeredCount}
      items={visibleQuestions.map((q): ExamItemState => {
        const review = reviewByIndex.get(q.index);
        if (review) return review.correct ? 'correct' : 'wrong';
        return isAnswered(q, responses[q.index]) ? 'answered' : 'idle';
      })}
      onJump={pos => {
        const scroll = () =>
          document
            .getElementById(`quiz-q-${pos}`)
            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        const n = pages.findIndex(([a, b]) => pos >= a && pos < b);
        if (hasPassages && n >= 0 && n !== page) goPage(n, scroll);
        else scroll();
      }}
      onSubmit={result ? undefined : () => handleSubmit()}
      submitting={isSubmitting}
      compact={!isDesktop || split}
      actions={
        hasPassages && pages.length > 1 ? (
          <>
            <Button disabled={page <= 0} onClick={() => goPage(page - 1)}>
              Bài đọc trước
            </Button>
            <Text style={styles.meta}>
              {`${Math.min(page, pages.length - 1) + 1}/${pages.length}`}
            </Text>
            <Button
              type="primary"
              ghost
              disabled={page >= pages.length - 1}
              onClick={() => goPage(page + 1)}>
              Tiếp tục
            </Button>
          </>
        ) : undefined
      }
    />
  );
  return (
    <View style={styles.page}>
      <Modal
        title="Thoát bài làm?"
        open={exitGuard.showExitWarning}
        okText="Thoát"
        cancelText="Tiếp tục làm bài"
        okButtonProps={{ danger: true }}
        onCancel={exitGuard.cancelExit}
        onOk={exitGuard.confirmExit}>
        <p>
          Bài làm đang trong tiến trình. Nếu thoát bây giờ,{' '}
          <strong>
            các câu đã chọn sẽ không được lưu và bài chưa được nộp
          </strong>
          .
        </p>
      </Modal>
      <View
        style={styles.backButton}
        {...asButton(
          inProgress ? exitGuard.requestExit : () => router.push(practiceUrl),
          inProgress ? 'Thoát bài làm' : 'Quay lại',
        )}>
        <Text style={styles.backButtonText}>
          {inProgress ? '← Thoát' : '← Quay lại'}
        </Text>
      </View>
      <Text role="heading" aria-level={1} style={styles.title}>
        {quiz.title}
      </Text>
      <Text style={styles.meta}>
        {visibleQuestions.length} câu · đạt từ {quiz.passThresholdPercent}%
        {attemptsLeft !== null
          ? ` · còn ${Math.max(attemptsLeft, 0)} lượt`
          : ''}
      </Text>

      {outOfAttempts && !result && (
        <View style={styles.scoreCard}>
          <Text style={styles.failed}>Bạn đã hết lượt làm bài này.</Text>
          <AppButton style={styles.button} onClick={() => router.back()}>
            Quay lại bài học
          </AppButton>
        </View>
      )}

      {result && (
        <View style={styles.scoreCard} role="status">
          <Text style={styles.scoreValue}>
            {result.correctCount}/{result.totalQuestions} câu đúng (
            {result.percent}%)
          </Text>
          <Text style={result.passed ? styles.passed : styles.failed}>
            {result.passed
              ? 'Chúc mừng, bạn đã đạt!'
              : `Chưa đạt (cần ${result.passThresholdPercent}%).`}
          </Text>
          <View style={styles.actions}>
            <AppButton style={styles.button} onClick={() => router.back()}>
              Quay lại bài học
            </AppButton>
            {(attemptsLeft === null || attemptsLeft > 1) && (
              <AppButton
                type="primary"
                style={styles.button}
                onClick={() => refetch()}>
                Làm lại
              </AppButton>
            )}
          </View>
        </View>
      )}

      {!started && !outOfAttempts && (
        <View style={styles.card}>
          <Text style={styles.chooserTitle}>Chọn phần thi</Text>
          <Text style={styles.meta}>
            Làm toàn bộ đề như thi thật, hoặc chỉ luyện phần Nghe, phần Đọc hay
            từng Part. Lượt làm 1 phần không tính vào điểm cao nhất của đề.
          </Text>
          <View style={styles.actions}>
            <Button
              type={
                draftParts.length === allParts.length ? 'primary' : 'default'
              }
              onClick={() => setDraftParts(allParts)}>
              Toàn bộ đề ({quiz.questions.length} câu)
            </Button>
            {!!listeningParts.length && (
              <Button onClick={() => setDraftParts(listeningParts)}>
                Phần Nghe ({countOf(listeningParts)} câu)
              </Button>
            )}
            {!!readingParts.length && (
              <Button onClick={() => setDraftParts(readingParts)}>
                Phần Đọc ({countOf(readingParts)} câu)
              </Button>
            )}
          </View>
          <View style={{ gap: 8 }}>
            {allParts.map(p => (
              <Checkbox
                key={p}
                checked={draftParts.includes(p)}
                onChange={e =>
                  setDraftParts(prev =>
                    e.target.checked
                      ? [...prev, p].sort((a, b) => a - b)
                      : prev.filter(x => x !== p),
                  )
                }>
                {`${PART_LABEL[p] ?? `Part ${p}`} · ${countOf([p])} câu`}
              </Checkbox>
            ))}
          </View>
          <Text style={styles.meta}>
            {`Đã chọn ${countOf(draftParts)} câu${draftMinutes ? ` · thời gian ${draftMinutes} phút` : ''}`}
          </Text>
          <View style={styles.actions}>
            <AppButton
              type="primary"
              style={styles.button}
              disabled={!draftParts.length}
              onClick={() => startExam(draftParts)}>
              Bắt đầu làm bài
            </AppButton>
          </View>
        </View>
      )}

      {started && (
        <View
          style={{
            ...styles.layout,
            ...(isDesktop ? null : styles.layoutStack),
          }}>
          <View style={styles.main}>
            {split && !outOfAttempts && (
              <View
                {...({ nativeID: 'quiz-top-bar' } as object)}
                style={styles.topBar}>
                {sidebarEl}
              </View>
            )}
            {sharedAudio && !outOfAttempts && (
              <View
                style={{
                  ...styles.audioBar,
                  ...(split ? { top: 72 + barH + 8 } : null),
                }}>
                <Text style={styles.audioBarLabel}>Bài nghe</Text>
                <audio
                  ref={audioRef}
                  controls
                  preload="metadata"
                  onLoadedMetadata={e => {
                    // Bài không có màn chọn Part: nhảy tới đoạn của câu đầu.
                    if (firstAudioStart)
                      e.currentTarget.currentTime = firstAudioStart;
                  }}
                  src={sharedAudio}
                  aria-label="Âm thanh bài nghe"
                  style={{ flex: 1, minWidth: 0, height: 40 }}
                />
                {partJumps.length > 1 &&
                  partJumps.map(j => (
                    <Button
                      key={j.part}
                      size="small"
                      onClick={() => seekTo(j.at)}>
                      {`Part ${j.part}`}
                    </Button>
                  ))}
              </View>
            )}
            {!outOfAttempts &&
              (() => {
                const renderQ = (q: VQ, pos: number) => {
                  const r = responses[q.index];
                  const review = reviewByIndex.get(q.index);
                  const locked = !!result;
                  // Nhóm câu (TOEIC Part 3/4/6/7...) dùng chung đoạn văn/âm thanh/
                  // hình: chỉ hiện ở câu đầu nhóm.
                  const prev = visibleQuestions[pos - 1];
                  const showPartHeader = q.part && q.part !== prev?.part;
                  const showPassage =
                    !split && q.passage && q.passage !== prev?.passage;
                  const showAudio =
                    q.audioUrl &&
                    q.audioUrl !== sharedAudio &&
                    q.audioUrl !== prev?.audioUrl;
                  const showImage = q.imageUrl && q.imageUrl !== prev?.imageUrl;
                  return (
                    <React.Fragment key={q.index}>
                      {showPartHeader && needsChooser && (
                        <Text style={styles.partHeader}>
                          {PART_LABEL[q.part as number] ?? `Part ${q.part}`}
                        </Text>
                      )}
                      <View
                        {...({ nativeID: `quiz-q-${pos}` } as object)}
                        style={{ ...styles.card, ...styles.cardAnchor }}>
                        {showImage && (
                          <img
                            src={q.imageUrl}
                            alt={`Hình cho câu ${pos + 1}`}
                            loading="lazy"
                            style={{
                              maxWidth: '100%',
                              maxHeight: 360,
                              borderRadius: 12,
                              alignSelf: 'flex-start',
                            }}
                          />
                        )}
                        {showAudio && (
                          <audio
                            controls
                            preload="none"
                            src={q.audioUrl}
                            aria-label={`Âm thanh cho câu ${pos + 1}`}
                            style={{ width: '100%' }}
                          />
                        )}
                        {showPassage && (
                          <Text style={styles.passage}>{q.passage}</Text>
                        )}
                        <View style={styles.qHeader}>
                          <Text style={styles.qIndex}>{pos + 1}</Text>
                          {q.type !== 'dragdrop' && (
                            <Text style={styles.qText}>{q.questionText}</Text>
                          )}
                          {q.type === 'dragdrop' && (
                            <Text style={styles.qText}>Điền vào ô trống</Text>
                          )}
                        </View>
                        {review && (
                          <Text
                            style={
                              review.correct ? styles.passed : styles.failed
                            }>
                            {review.correct ? 'Đúng' : 'Chưa đúng'}
                          </Text>
                        )}

                        {q.type === 'single' && (
                          <Radio.Group
                            disabled={locked}
                            value={r?.selected?.[0]}
                            onChange={e =>
                              setResponse(q.index, {
                                selected: [e.target.value],
                              })
                            }
                            style={{
                              display: 'flex',
                              flexDirection: 'column',
                              gap: 8,
                            }}>
                            {q.answers.map((a, i) => {
                              const on =
                                r?.selected?.includes(a.index) ?? false;
                              return (
                                <Radio
                                  key={a.index}
                                  value={a.index}
                                  className="quiz-option"
                                  style={{
                                    ...styles.option,
                                    ...(on ? styles.optionSelected : null),
                                    ...(review?.correctIndexes?.includes(
                                      a.index,
                                    )
                                      ? styles.optionCorrect
                                      : on && review
                                        ? styles.optionWrong
                                        : null),
                                  }}>
                                  <span
                                    style={{
                                      ...styles.letter,
                                      ...(on ? styles.letterSelected : null),
                                    }}>
                                    {String.fromCharCode(65 + i)}
                                  </span>
                                  <span style={styles.optionText}>
                                    {a.text}
                                  </span>
                                </Radio>
                              );
                            })}
                          </Radio.Group>
                        )}

                        {q.type === 'multiple' && (
                          <View style={{ gap: 8 }}>
                            <Text style={styles.qHint}>
                              Chọn tất cả đáp án đúng
                            </Text>
                            {q.answers.map(a => {
                              const on =
                                r?.selected?.includes(a.index) ?? false;
                              return (
                                <Checkbox
                                  key={a.index}
                                  disabled={locked}
                                  checked={on}
                                  className="quiz-option"
                                  style={{
                                    ...styles.option,
                                    ...(on ? styles.optionSelected : null),
                                    ...(review?.correctIndexes?.includes(
                                      a.index,
                                    )
                                      ? styles.optionCorrect
                                      : on && review
                                        ? styles.optionWrong
                                        : null),
                                  }}
                                  onChange={e => {
                                    const cur = r?.selected ?? [];
                                    setResponse(q.index, {
                                      selected: e.target.checked
                                        ? [...cur, a.index]
                                        : cur.filter(i => i !== a.index),
                                    });
                                  }}>
                                  <span style={styles.optionText}>
                                    {a.text}
                                  </span>
                                </Checkbox>
                              );
                            })}
                          </View>
                        )}

                        {q.type === 'dragdrop' && (
                          <DragDropQuestion
                            text={q.questionText}
                            answers={q.answers}
                            value={r?.placements ?? {}}
                            onChange={placements =>
                              setResponse(q.index, { placements })
                            }
                            review={review}
                          />
                        )}

                        {review?.explanation && (
                          <Text style={styles.explanation}>
                            {review.explanation}
                          </Text>
                        )}
                      </View>
                    </React.Fragment>
                  );
                };
                if (!hasPassages) return visibleQuestions.map(renderQ);
                // Mỗi bài đọc (đoạn + các câu của nó) là 1 trang; các câu không
                // có đoạn đọc liền nhau (Part 1-5) gom chung 1 trang.
                // Dưới thanh giờ (+ thanh audio nếu có, cao ~60px).
                const paneTop = 72 + barH + 12 + (sharedAudio ? 68 : 0);
                const cur = pages[Math.min(page, pages.length - 1)];
                const rows: ReactNode[] = [];
                {
                  const i = cur[0];
                  const q = visibleQuestions[i];
                  const group = visibleQuestions.slice(cur[0], cur[1]);
                  const start = i;
                  rows.push(
                    split && q.passage ? (
                      <View key={q.index} style={styles.splitRow}>
                        <View
                          style={{
                            ...styles.passagePane,
                            top: paneTop,
                            maxHeight: `calc(100vh - ${paneTop + 16}px)`,
                          }}>
                          <Text style={styles.passage}>{q.passage}</Text>
                        </View>
                        <View style={styles.splitQuestions}>
                          {group.map((g, k) => renderQ(g, start + k))}
                        </View>
                      </View>
                    ) : (
                      <React.Fragment key={q.index}>
                        {group.map((g, k) => renderQ(g, start + k))}
                      </React.Fragment>
                    ),
                  );
                }
                return rows;
              })()}
          </View>
          {!outOfAttempts && !split && (
            <View style={isDesktop ? styles.side : styles.sideStack}>
              {sidebarEl}
            </View>
          )}
        </View>
      )}
    </View>
  );
};

export default QuizPlayPage;
