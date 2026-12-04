'use client';
import React, { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAppSelector } from '@redux';
import { dashboardQuery } from '~mdDashboard/redux';
import {
  CloseOutlined,
  RobotOutlined,
  SendOutlined,
} from '@components/AppIcon';
import styles from './styles';
import { tNow } from '@/i18n';

// Chỉ hiện ở các trang học tập (home, khóa học, thư viện, lớp học của tôi,
// lộ trình) — tắt hẳn ở khu vực quản trị và trang cài đặt tài khoản.
const EXCLUDED_PREFIXES = ['/dashboard/admin', '/dashboard/profile'];

type CourseKey = 'word' | 'excel';

type RoadmapStep = {
  lessonName: string;
  action: string;
  suggestedDeadline?: string;
};

type CourseOverview = {
  title: string;
  totalModules: number;
  totalLessons: number;
  totalDurationMinutes: number;
  modules: { title: string; lessonCount: number }[];
};

type ChatMessage =
  | { role: 'user'; text: string }
  | { role: 'assistant-typing' }
  | { role: 'assistant-text'; text: string }
  | {
      role: 'assistant-course';
      summary: string;
      hasStarted?: boolean;
      roadmap?: RoadmapStep[];
      courseOverview?: CourseOverview;
      lessonId?: string;
    };

const COURSE_LABEL: Record<CourseKey, string> = {
  get word() {
    return tNow('comp.tuVanHocWord');
  },
  get excel() {
    return tNow('comp.tuVanHocExcel');
  },
};

const AiAdvisorWidget: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { userProfile } =
    useAppSelector(state => state.authReducer.tokenInfo) || {};
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [adviseCourse, { isLoading: isAdvising }] =
    dashboardQuery.useAdviseCourseMutation();
  const [chatWithAdvisor, { isLoading: isChatting }] =
    dashboardQuery.useChatWithAdvisorMutation();
  const bodyRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [messages, open]);

  const isInsideApp = pathname?.startsWith('/dashboard');
  const isExcludedPage = EXCLUDED_PREFIXES.some(prefix =>
    pathname?.startsWith(prefix),
  );
  // Admin không dùng trợ lý tư vấn khóa học của học viên.
  const isAdmin = userProfile?.role?.level <= 2;
  if (!userProfile || !isInsideApp || isExcludedPage || isAdmin) return null;

  const isBusy =
    isAdvising ||
    isChatting ||
    messages.some(m => m.role === 'assistant-typing');

  const handleAskCourse = async (course: CourseKey) => {
    if (isBusy) return;
    setMessages(prev => [
      ...prev,
      { role: 'user', text: COURSE_LABEL[course] },
      { role: 'assistant-typing' },
    ]);
    try {
      const res = await adviseCourse(course).unwrap();
      setMessages(prev => [
        ...prev.filter(m => m.role !== 'assistant-typing'),
        (res as any).limited
          ? { role: 'assistant-text', text: res.summary }
          : {
              role: 'assistant-course',
              summary: res.summary,
              hasStarted: res.hasStarted,
              roadmap: res.roadmap,
              courseOverview: res.courseOverview,
              lessonId: res.lessonId,
            },
      ]);
    } catch (error) {
      setMessages(prev => [
        ...prev.filter(m => m.role !== 'assistant-typing'),
        {
          role: 'assistant-text',
          text: tNow('comp.xinLoiCoLoiXay'),
        },
      ]);
    }
  };

  const handleSendChat = async () => {
    const text = inputValue.trim();
    if (!text || isBusy) return;
    setInputValue('');
    // Gửi kèm vài tin gần nhất để AI hiểu câu hỏi nối tiếp.
    const history: { role: 'user' | 'ai'; text: string }[] = [];
    for (const m of messages) {
      if (m.role === 'user') history.push({ role: 'user', text: m.text });
      if (m.role === 'assistant-text')
        history.push({ role: 'ai', text: m.text });
    }
    setMessages(prev => [
      ...prev,
      { role: 'user', text },
      { role: 'assistant-typing' },
    ]);
    try {
      const res = await chatWithAdvisor({
        message: text,
        history: history.slice(-6),
      }).unwrap();
      setMessages(prev => [
        ...prev.filter(m => m.role !== 'assistant-typing'),
        { role: 'assistant-text', text: res.reply },
      ]);
    } catch (error) {
      // Hết lượt miễn phí: BE trả PREMIUM_REQUIRED (modal nâng cấp đã mở ở baseQuery).
      const data = (error as { data?: { code?: string; message?: string } })
        ?.data;
      setMessages(prev => [
        ...prev.filter(m => m.role !== 'assistant-typing'),
        {
          role: 'assistant-text',
          text:
            data?.code === 'PREMIUM_REQUIRED'
              ? data.message
              : tNow('comp.xinLoiCoLoiXay2'),
        },
      ]);
    }
  };

  const goToCourse = (lessonId: string) => {
    setOpen(false);
    router.push(`/dashboard/home/lesson/${lessonId}`);
  };

  return (
    <div style={styles.wrapper}>
      <style>{`
        @keyframes ai-advisor-bounce {
          0%, 60%, 100% { transform: translateY(0); opacity: 0.5; }
          30% { transform: translateY(-4px); opacity: 1; }
        }
        .ai-advisor-dot { animation: ai-advisor-bounce 1.1s infinite ease-in-out; }
        .ai-advisor-input::placeholder { color: #6b7280; }
        .ai-advisor-input:focus { border-color: var(--color-vhu-primary) !important; }
        @media (max-width: 600px) { .ai-advisor-fab-text { display: none; } }
      `}</style>
      {open && (
        <div style={styles.panel}>
          <div style={styles.header}>
            <div style={styles.headerAvatar}>
              <RobotOutlined />
            </div>
            <div style={styles.headerTextWrap}>
              <p style={styles.headerTitle}>{tNow('comp.aiTuVanHocTap')}</p>
              <p style={styles.headerSubtitle}>
                {tNow('comp.hoiMinhVeMosToeic')}
              </p>
            </div>
            <button
              type="button"
              aria-label={tNow('comp.dong')}
              style={styles.headerCloseBtn}
              onClick={() => setOpen(false)}>
              <CloseOutlined />
            </button>
          </div>

          <div ref={bodyRef} style={styles.body}>
            {messages.length === 0 && (
              <div style={styles.bubbleRowAssistant}>
                <div style={styles.bubbleAvatar}>
                  <RobotOutlined />
                </div>
                <div style={styles.bubbleAssistant}>
                  <div>{tNow('comp.chaoBanMinhLaTro')}</div>
                  <div style={styles.quickReplyRow}>
                    <button
                      type="button"
                      style={styles.quickReplyChip}
                      disabled={isBusy}
                      onClick={() => handleAskCourse('word')}>
                      {COURSE_LABEL.word}
                    </button>
                    <button
                      type="button"
                      style={styles.quickReplyChip}
                      disabled={isBusy}
                      onClick={() => handleAskCourse('excel')}>
                      {COURSE_LABEL.excel}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {messages.map((m, idx) => {
              if (m.role === 'user') {
                return (
                  <div key={idx} style={styles.bubbleRowUser}>
                    <div style={styles.bubbleUser}>{m.text}</div>
                  </div>
                );
              }
              if (m.role === 'assistant-typing') {
                return (
                  <div key={idx} style={styles.bubbleRowAssistant}>
                    <div style={styles.bubbleAvatar}>
                      <RobotOutlined />
                    </div>
                    <div style={styles.bubbleAssistant}>
                      <div style={styles.typingDots}>
                        <span
                          className="ai-advisor-dot"
                          style={{ ...styles.typingDot, animationDelay: '0s' }}
                        />
                        <span
                          className="ai-advisor-dot"
                          style={{
                            ...styles.typingDot,
                            animationDelay: '0.15s',
                          }}
                        />
                        <span
                          className="ai-advisor-dot"
                          style={{
                            ...styles.typingDot,
                            animationDelay: '0.3s',
                          }}
                        />
                      </div>
                    </div>
                  </div>
                );
              }
              if (m.role === 'assistant-text') {
                return (
                  <div key={idx} style={styles.bubbleRowAssistant}>
                    <div style={styles.bubbleAvatar}>
                      <RobotOutlined />
                    </div>
                    <div style={styles.bubbleAssistant}>{m.text}</div>
                  </div>
                );
              }
              return (
                <div key={idx} style={styles.bubbleRowAssistant}>
                  <div style={styles.bubbleAvatar}>
                    <RobotOutlined />
                  </div>
                  <div style={styles.bubbleAssistant}>
                    <div>{m.summary}</div>

                    {/* Đã học rồi -> hiện lộ trình gợi ý tiếp theo */}
                    {m.hasStarted && m.roadmap && m.roadmap.length > 0 && (
                      <div style={styles.roadmapList}>
                        {m.roadmap.map((step, sIdx) => (
                          <div key={sIdx} style={styles.roadmapStep}>
                            <div style={styles.roadmapStepIndex}>
                              {sIdx + 1}
                            </div>
                            <div style={styles.roadmapStepText}>
                              <strong>{step.lessonName}</strong>: {step.action}
                              {step.suggestedDeadline && (
                                <span style={styles.roadmapDeadline}>
                                  {' '}
                                  {tNow('comp.goiY')} {step.suggestedDeadline})
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Chưa học -> hiện tổng quan cấu trúc khóa học */}
                    {!m.hasStarted && m.courseOverview && (
                      <div style={styles.roadmapList}>
                        {m.courseOverview.modules.map((mod, mIdx) => (
                          <div key={mIdx} style={styles.roadmapStep}>
                            <div style={styles.roadmapStepIndex}>
                              {mIdx + 1}
                            </div>
                            <div style={styles.roadmapStepText}>
                              <strong>{mod.title}</strong> — {mod.lessonCount}{' '}
                              {tNow('comp.baiHoc')}
                            </div>
                          </div>
                        ))}
                        <div style={styles.courseOverviewTotal}>
                          {tNow('comp.tong')} {m.courseOverview.totalLessons}{' '}
                          {tNow('comp.baiHoc2')}{' '}
                          {m.courseOverview.totalDurationMinutes}{' '}
                          {tNow('comp.phut')}
                        </div>
                      </div>
                    )}

                    {m.lessonId && (
                      <button
                        type="button"
                        style={styles.ctaButton}
                        onClick={() => goToCourse(m.lessonId as string)}>
                        {m.hasStarted
                          ? tNow('comp.tiepTucHoc')
                          : tNow('comp.hocNgay')}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div style={styles.footer}>
            <div style={styles.inputRow}>
              <input
                ref={inputRef}
                className="ai-advisor-input"
                style={styles.input}
                placeholder={tNow('comp.hoiVeMosToeicAi')}
                value={inputValue}
                disabled={isBusy}
                maxLength={500}
                onChange={e => setInputValue(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleSendChat();
                  }
                }}
              />
              <button
                type="button"
                style={{
                  ...styles.sendButton,
                  ...(isBusy || !inputValue.trim()
                    ? styles.askButtonDisabled
                    : {}),
                }}
                disabled={isBusy || !inputValue.trim()}
                onClick={handleSendChat}>
                <SendOutlined />
              </button>
            </div>
          </div>
        </div>
      )}

      <button
        type="button"
        aria-label={open ? tNow('comp.dongAiTuVan') : tNow('comp.moAiTuVan')}
        aria-expanded={open}
        style={styles.fab}
        onClick={() => setOpen(o => !o)}>
        {/* View của react-native-web bỏ qua `color`, icon từng bị tối màu
            trên nền xanh đậm - đặt màu trực tiếp trên vòng tròn trắng. */}
        <span style={styles.fabIcon}>
          {open ? <CloseOutlined /> : <RobotOutlined />}
        </span>
        <span className="ai-advisor-fab-text" style={styles.fabText}>
          {tNow('comp.aiTuVan')}
        </span>
      </button>
    </div>
  );
};

export default AiAdvisorWidget;
