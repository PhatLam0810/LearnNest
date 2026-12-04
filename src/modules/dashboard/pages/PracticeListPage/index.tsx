'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Button,
  Empty,
  Input,
  Popconfirm,
  Select,
  Spin,
  Tabs,
  Tag,
} from 'antd';
import { SearchOutlined, ClockCircleOutlined } from '@components/AppIcon';
import { messageApi } from '@hooks';
import { dashboardQuery } from '~mdDashboard/redux';
import { PracticeSubject } from '~mdDashboard/types/practice';
import BookmarkButton from '@components/BookmarkButton';
import PremiumGate from '@components/PremiumGate';
import { usePremium } from '@/modules/premium/usePremium';
import './styles.scss';
import { tNow } from '@/i18n';

// Màu thanh tiến độ theo tỉ lệ đạt — khớp quy ước đỏ/vàng/xanh đã dùng ở
// LessonContentOverview (admin) cho cùng ý nghĩa "yếu/trung bình/tốt".
const weakSkillColor = (passRate: number) => {
  if (passRate >= 80) return '#15803d';
  if (passRate >= 40) return '#b45309';
  return '#c81e1e';
};

// Chuẩn hóa chuỗi trước khi so khớp tìm kiếm - bỏ dấu tiếng Việt để "bao
// cao" vẫn tìm ra "Báo cáo..." (gõ tiếng Việt không dấu là thói quen phổ
// biến khi tìm kiếm nhanh), lowercase để không phân biệt hoa/thường.
const normalize = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase();

const SUBJECT_TABS: {
  key: string;
  label: string;
  subject?: PracticeSubject;
}[] = [
  { key: 'all', label: tNow('learn.tatCa') },
  { key: 'excel', label: 'Excel', subject: 'Excel' },
  { key: 'word', label: 'Word', subject: 'Word' },
];

// Chưa có field độ khó riêng trên PracticeTask — độ khó hiện được ghi ngay
// trong title dạng hậu tố "(Trung bình)"/"(Nâng cao)", đề không có hậu tố
// nào mặc định là mức Dễ. Suy ra từ title thay vì thêm field/migration mới
// chỉ để phục vụ sắp xếp.
type Difficulty = 'Dễ' | 'Trung bình' | 'Nâng cao';
const DIFFICULTY_ORDER: Record<Difficulty, number> = {
  Dễ: 0,
  'Trung bình': 1,
  'Nâng cao': 2,
};
const getDifficulty = (title: string): Difficulty => {
  if (/\(Nâng cao\)\s*$/i.test(title)) return 'Nâng cao';
  if (/\(Trung bình\)\s*$/i.test(title)) return 'Trung bình';
  return 'Dễ';
};
// Độ khó là khóa dữ liệu (suy ra từ title tiếng Việt), chỉ dịch lúc hiển thị
const DIFFICULTY_LABEL_KEY: Record<Difficulty, string> = {
  Dễ: 'learn.diffEasy',
  'Trung bình': 'learn.diffMedium',
  'Nâng cao': 'learn.diffHard',
};
const DIFFICULTY_TAG_COLOR: Record<Difficulty, string> = {
  Dễ: 'success',
  'Trung bình': 'gold',
  'Nâng cao': 'red',
};

const SORT_OPTIONS = [
  {
    value: 'name',
    get label() {
      return tNow('learn.tenAZ');
    },
  },
  {
    value: 'difficulty',
    get label() {
      return tNow('learn.doKhoDeKho');
    },
  },
] as const;
type SortKey = (typeof SORT_OPTIONS)[number]['value'];

const PracticeListPage = () => {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('all');
  const [sortKey, setSortKey] = useState<SortKey>('name');
  // 82+ bài tập dồn hết vào 1 danh sách phẳng (xem allTasksFiltered) không
  // có cách nào tìm nhanh 1 bài cụ thể ngoài cuộn tay - ô tìm kiếm lọc ngay
  // trên dữ liệu đã tải sẵn ở client (không gọi API riêng), vì trang này
  // vốn đã tải toàn bộ đề 1 lần.
  const [keyword, setKeyword] = useState('');
  const subject = SUBJECT_TABS.find(t => t.key === activeTab)?.subject;

  const { data: allTasks, isFetching: isLoadingTasks } =
    dashboardQuery.useGetPracticeTasksStudentQuery();
  const { data: weakSkills } = dashboardQuery.useGetMyWeakSkillsQuery();
  const { isPremium, openUpgrade } = usePremium();
  const { data: retryQueue } = dashboardQuery.useGetMyRetryQueueQuery();
  const { data: bookmarkedTaskIds } =
    dashboardQuery.useGetBookmarkIdsQuery('practiceTask');
  const { data: mockExams, isFetching: isLoadingExams } =
    dashboardQuery.useGetMockExamsQuery();
  const [startMockExam] = dashboardQuery.useStartMockExamMutation();
  // Loading theo TỪNG đề (id đề đang bấm), không dùng chung isLoading của
  // mutation - nếu không mọi nút "Bắt đầu" cùng quay loading một lúc.
  const [startingExamId, setStartingExamId] = useState<string | null>(null);

  const handleStartExam = async (examId: string) => {
    setStartingExamId(examId);
    try {
      const attempt = await startMockExam(examId).unwrap();
      router.push(`/dashboard/mock-exam/${attempt._id}`);
    } catch (e: any) {
      // PREMIUM_REQUIRED đã mở modal nâng cấp ở baseQuery, khỏi báo lỗi thêm.
      if (e?.data?.code !== 'PREMIUM_REQUIRED') {
        messageApi.error(e?.data?.message || tNow('learn.khongBatDauDuocDe'));
      }
      setStartingExamId(null);
    }
  };

  const normalizedKeyword = normalize(keyword.trim());
  const matchesKeyword = (...texts: (string | undefined)[]) =>
    !normalizedKeyword ||
    texts.some(t => t && normalize(t).includes(normalizedKeyword));

  // Toàn bộ bài tập (kể cả bài gắn vào khóa học) — học viên có thể luyện
  // riêng lẻ bất kỳ bài nào, không cần phải học theo lộ trình mới làm được.
  const allTasksFiltered = [...(allTasks || [])]
    .filter(
      t =>
        (!subject || t.subject === subject) &&
        matchesKeyword(t.title, t.description),
    )
    .sort((a, b) =>
      sortKey === 'difficulty'
        ? DIFFICULTY_ORDER[getDifficulty(a.title)] -
            DIFFICULTY_ORDER[getDifficulty(b.title)] ||
          a.title.localeCompare(b.title)
        : a.title.localeCompare(b.title),
    );

  const isLoading = isLoadingTasks;

  return (
    <div className="practice-list-page">
      <h1 className="practice-list-heading">{tNow('learn.thucHanhMos')}</h1>
      <p className="practice-list-subheading">
        {tNow('learn.luyenTapCacBaiTap')}
      </p>

      {!!retryQueue?.length && (
        <div className="practice-retry-card">
          <h2 className="practice-retry-title">
            {tNow('learn.canLamLai')}
            {retryQueue.length})
          </h2>
          <p className="practice-retry-desc">
            {tNow('learn.nhungBaiBanDaNop')}
          </p>
          <div className="practice-retry-list">
            {retryQueue.map(item => (
              <div
                key={item.taskId}
                className="practice-retry-row"
                role="button"
                tabIndex={0}
                onClick={() =>
                  router.push(`/dashboard/practice/${item.taskId}`)
                }>
                <Tag color={item.subject === 'Excel' ? 'green' : 'blue'}>
                  {item.subject}
                </Tag>
                <span className="practice-retry-row-title">{item.title}</span>
                {item.fromMockExam && (
                  <Tag color="purple">{tNow('learn.tuDeThiThu')}</Tag>
                )}
                <span className="practice-retry-row-meta">
                  {tNow('learn.diemTotNhat')} {item.bestScore10}/10 ·{' '}
                  {item.attempts} {tNow('learn.lanThu')}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {!!weakSkills?.length && (
        <div className="practice-weak-skills-card">
          <h2 className="practice-weak-skills-title">
            {tNow('learn.diemYeuCuaBan')}
          </h2>
          <p className="practice-weak-skills-desc">
            {tNow('learn.tiLeLamDungQua')}
          </p>
          {weakSkills.slice(0, 5).map(w => (
            <div key={w.group} className="practice-weak-skill-row">
              <span className="practice-weak-skill-name">{w.group}</span>
              <div className="practice-weak-skill-bar-track">
                <div
                  className="practice-weak-skill-bar-fill"
                  style={{
                    width: `${w.passRate}%`,
                    backgroundColor: weakSkillColor(w.passRate),
                  }}
                />
              </div>
              <span
                className="practice-weak-skill-pct"
                style={{ color: weakSkillColor(w.passRate) }}>
                {w.passRate.toFixed(0)}% ({w.passed}/{w.attempts}{' '}
                {tNow('learn.lanDat')}
              </span>
            </div>
          ))}
          {!isPremium && weakSkills.length >= 3 && (
            <p className="practice-weak-skills-desc">
              {tNow('learn.goiMienPhiChiHien')}{' '}
              <button
                type="button"
                className="practice-link-btn"
                onClick={() => openUpgrade(tNow('learn.nangCapPremiumDeXem'))}>
                {tNow('learn.nangCapDeXemDay')}
              </button>
            </p>
          )}
        </div>
      )}

      {!isLoadingExams && !!mockExams?.length && (
        <>
          <div className="practice-section-head">
            <h2 className="practice-list-subheading-2">
              {tNow('learn.deThiThu')}
            </h2>
            <button
              type="button"
              className="practice-link-btn"
              onClick={() => router.push('/dashboard/mock-exam/history')}>
              {tNow('learn.lichSuThiThu')}
            </button>
          </div>
          <p className="practice-list-subheading">
            {tNow('learn.thiCoTinhGioMo')}
          </p>
          <div className="practice-task-grid" style={{ marginBottom: 24 }}>
            {mockExams.map(exam => (
              <PremiumGate
                key={exam._id}
                locked={!!exam.locked}
                message={tNow('learn.deThiThuNayDanh')}>
                <div className="practice-task-card">
                  <Tag
                    color={
                      exam.subject === 'Excel'
                        ? 'green'
                        : exam.subject === 'Word'
                          ? 'blue'
                          : 'purple'
                    }>
                    {exam.subject === 'Mixed' ? 'Word + Excel' : exam.subject}
                  </Tag>
                  <h3 className="practice-task-title">{exam.title}</h3>
                  <div className="practice-mock-exam-meta">
                    <span>
                      <ClockCircleOutlined /> {exam.durationMinutes}{' '}
                      {tNow('learn.phut2')}
                    </span>
                    <span>
                      {exam.taskCount} {tNow('learn.bai4')}
                    </span>
                  </div>
                  <Popconfirm
                    title={tNow('learn.batDauDeThiThu')}
                    description={tNow('learn.seTinhGioNgayTu')}
                    okText={tNow('learn.batDau')}
                    cancelText={tNow('learn.huy')}
                    onConfirm={() => handleStartExam(exam._id)}>
                    <Button
                      type="primary"
                      loading={startingExamId === exam._id}
                      disabled={!!startingExamId && startingExamId !== exam._id}
                      style={{ marginTop: 12 }}>
                      {tNow('learn.batDau')}
                    </Button>
                  </Popconfirm>
                </div>
              </PremiumGate>
            ))}
          </div>
        </>
      )}

      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        items={SUBJECT_TABS.map(t => ({ key: t.key, label: t.label }))}
      />

      <Input
        allowClear
        prefix={<SearchOutlined style={{ color: '#94a3b8' }} />}
        placeholder={tNow('learn.timBaiTapTheoTen')}
        value={keyword}
        onChange={e => setKeyword(e.target.value)}
        style={{ maxWidth: 360, marginBottom: 16 }}
      />

      {isLoading ? (
        <Spin />
      ) : allTasksFiltered.length === 0 ? (
        <Empty
          description={
            keyword.trim()
              ? tNow('learn.khongTimThayBaiTap', { p0: keyword.trim() })
              : tNow('learn.chuaCoDeThucHanh')
          }
        />
      ) : (
        <>
          {allTasksFiltered.length > 0 && (
            <>
              <div className="practice-list-toolbar">
                <h2 className="practice-list-subheading-2">
                  {tNow('learn.tatCaBaiTap')}
                  {allTasksFiltered.length})
                </h2>
                <Select
                  aria-label={tNow('learn.sapXepBaiTap')}
                  value={sortKey}
                  onChange={setSortKey}
                  options={
                    SORT_OPTIONS as unknown as {
                      value: string;
                      label: string;
                    }[]
                  }
                  style={{ width: 200 }}
                />
              </div>
              <div className="practice-task-grid">
                {allTasksFiltered.map(task => {
                  const difficulty = getDifficulty(task.title);
                  return (
                    <div
                      key={task._id}
                      className="practice-task-card"
                      onClick={() =>
                        router.push(`/dashboard/practice/${task._id}`)
                      }>
                      <div className="practice-task-card-topbar">
                        <Tag
                          color={task.subject === 'Excel' ? 'green' : 'blue'}>
                          {task.subject}
                        </Tag>
                        <Tag color={DIFFICULTY_TAG_COLOR[difficulty]}>
                          {tNow(DIFFICULTY_LABEL_KEY[difficulty])}
                        </Tag>
                        {task.hasPassed && (
                          <Tag color="success">{tNow('learn.dat')}</Tag>
                        )}
                        <span style={{ flex: 1 }} />
                        <BookmarkButton
                          itemType="practiceTask"
                          itemId={task._id}
                          bookmarked={(bookmarkedTaskIds || []).includes(
                            task._id,
                          )}
                        />
                      </div>
                      {/* Chỉ tiêu đề là nút focus được: cả thẻ còn chứa nút dấu trang. */}
                      <h3 className="practice-task-title">
                        <button
                          type="button"
                          className="practice-task-title-btn"
                          onClick={e => {
                            e.stopPropagation();
                            router.push(`/dashboard/practice/${task._id}`);
                          }}>
                          {task.title}
                        </button>
                      </h3>
                      {task.description && (
                        <p className="practice-task-desc">{task.description}</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
};

export default PracticeListPage;
