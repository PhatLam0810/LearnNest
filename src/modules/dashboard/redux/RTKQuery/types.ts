export interface LessonRecommendRes {
  today: Today;
  recommend: Recommend[];
  popularCategories: Category[];
}

export interface Today {
  _id: string;
  title: string;
  description: string;
  thumbnail: string;
  learnedSkills: string[];
  categories: string[];
  createdAt: string;
  updatedAt: string;
  isPremium: boolean;
  price: number;
  __v: number;
}

export interface Recommend {
  _id: string;
  title: string;
  description: string;
  thumbnail: string;
  learnedSkills: string[];
  categories: string[];
  createdAt: string;
  updatedAt: string;
  isPremium: boolean;
  price: number;
  averageRating?: number;
  ratingCount?: number;
  __v: number;
}

export interface Category {
  _id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export interface LibraryType {
  _id: string;
  name: string;
  filter?: {
    collection: string;
    query?: any;
  };
  __v: number;
}
export interface LessonProgressResponse {
  lastPosition: number;
  progress: number;
  completed: boolean;
  duration: number;
  subLessonId?: string;
  // Câu hỏi giữa video (Library.questionList) đã trả lời ĐÚNG ở lần xem
  // trước - dùng để không hiện lại đúng câu này nữa, xem LibraryDetailItem.
  correctlyAnsweredQuestionIds?: string[];
}
export interface GetLessonProgressParams {
  userId: string;
  subLessonId: string;
  lessonId?: string;
}

export interface RoadmapStep {
  lessonName: string;
  action: string;
  suggestedDeadline?: string;
}

export interface AnalyzedCourse {
  lessonId: string;
  lessonName: string;
  progress: number;
  daysSinceLastWatched: number;
}

export interface LearningInsight {
  _id: string;
  generatedAt: string;
  coursesAnalyzed: AnalyzedCourse[];
  summary: string;
  roadmap: RoadmapStep[];
  reminderSubject: string;
  reminderBody: string;
  emailSent: boolean;
}

// Trang Chủ - 3 thẻ thống kê (giờ học tuần này, bài đã hoàn thành, chuỗi
// ngày học). Xem LessonService.getStudyStats (BE).
export interface StudyStats {
  weeklyMinutes: number;
  weeklyMinutesLastWeek: number;
  completedLessonsCount: number;
  streakDays: number;
}

// Trang "Tổng Quan" (/dashboard/my-courses). Xem LessonService.getMyOverview
// (BE).
export interface WeeklyStudyHour {
  label: string;
  hours: number;
}

export interface RecentTestResult {
  _id: string;
  name: string;
  score: number;
  isPass: boolean;
  createdAt: string;
  // 'mock_exam' - 1 dòng TỔNG cho cả đề thi thử đã nộp/hết giờ (không phải
  // từng bài lẻ trong đề) - xem LessonService.getMergedResults (BE).
  type: 'quiz' | 'practice' | 'mock_exam';
  // Đường dẫn để làm lại bài này - null nếu không tra được (VD library mồ
  // côi, không gắn module nào). Xem LessonService.getMergedResults (BE).
  lessonId: string | null;
  link: string | null;
}

export interface MyOverview {
  weeklyHours: WeeklyStudyHour[];
  totalHours: number;
  recentResults: RecentTestResult[];
}

// Trang Chủ / Header / "Khóa học của tôi" - tiến độ các khóa đang học. Xem
// LessonService.getMyCoursesProgress (BE).
export interface MyCourseItem {
  lessonId: string;
  lessonName?: string;
  thumbnail?: string;
  progress: number;
  lastStudiedAt: string;
  lastSubLessonId: string;
  totalItems?: number;
  completedItems?: number;
  lastSubLessonTitle?: string;
  lastSubLessonRemainingSeconds?: number;
}

// ChatboxAi - trợ lý AI hỏi đáp về khóa học. Xem GeminiController.askGemini
// (BE).
export interface AskAiParams {
  question: string;
  userId: string;
  lessonId?: string;
}

export interface AskAiResponse {
  response: string;
  lessonInfo: {
    _id: string;
    title: string;
    thumbnail?: string;
    price?: number;
    isPremium: boolean;
  } | null;
}

// CommentSection - bình luận/hỏi đáp dưới bài học. Xem CommentController
// (BE, module gateway/comment).
export type CommentUser = {
  _id: string;
  fullName?: string;
  avatar?: string;
  role?: { level?: number; name?: string };
};

export type CommentItem = {
  _id: string;
  postId: string;
  type: string;
  commentText: string;
  user: CommentUser;
  parentCommentId: string | null;
  images?: string[];
  likes?: string[];
  createdAt: string;
};

// API trả tối đa pageSize bình luận; totalRecords là tổng có trên server.
export interface CommentListResponse {
  items: CommentItem[];
  totalRecords: number;
}

export interface DeleteCommentResponse {
  deletedIds: string[];
}

export interface ToggleCommentLikeResponse {
  _id: string;
  likes: string[];
  [key: string]: unknown;
}

export interface ReportCommentParams {
  commentId: string;
  reason: string;
  note?: string;
}

// Trang "Toàn bộ lịch sử kiểm tra" (/dashboard/results). Xem
// LessonService.getMyResults (BE).
export interface MyResultsResponse {
  items: RecentTestResult[];
  total: number;
  page: number;
  limit: number;
}

export interface MyResultsParams {
  page?: number;
  limit?: number;
  type?: 'quiz' | 'practice' | 'mock_exam';
  isPass?: boolean;
  lessonId?: string;
}

// Báo cáo tỉ lệ đạt/chưa đạt cho admin. Xem LessonService.getPassRateReport
// (BE).
export interface PassRateReportRow {
  id: string;
  name: string;
  type: 'quiz' | 'practice';
  attempts: number;
  passCount: number;
  passRate: number;
  avgScore: number;
}

export interface PassRateReport {
  rows: PassRateReportRow[];
  summary: {
    totalAttempts: number;
    overallPassRate: number;
    currentThresholdPct: number;
  };
}

// 1 lượt làm bài trắc nghiệm, cho modal "Kết quả trắc nghiệm" (admin). Xem
// LessonService.getResultsForLibrary (BE) - `user` là null nếu không tra
// được (dữ liệu rác/tài khoản đã xoá).
export interface QuizResultAdminItem {
  _id: string;
  libraryId: string;
  userId: string;
  userName: string;
  name: string;
  correctCount: number;
  totalQuestions: number;
  score: number;
  isPass: boolean;
  createdAt: string;
  user: {
    _id: string;
    fullName?: string;
    email?: string;
    studentId?: string;
    class?: string;
  } | null;
}

export interface CourseRatingUser {
  _id: string;
  fullName?: string;
  avatar?: string;
}

export interface CourseRatingItem {
  _id: string;
  lessonId: string;
  userId: string | CourseRatingUser;
  stars: number;
  comment?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CourseRatingSummary {
  averageRating: number;
  ratingCount: number;
  myRating: CourseRatingItem | null;
  breakdown?: Record<'5' | '4' | '3' | '2' | '1', number>;
}

// Thông báo chuông trên HeaderLayout - dùng chung cho học viên lẫn admin,
// chỉ khác `type`/nội dung theo vai trò người nhận. Xem BE
// notification.schema.ts.
export type NotificationType =
  | 'COMMENT_REPLY'
  | 'NEW_QUESTION'
  | 'FEEDBACK_REPLIED'
  | 'VIOLATION_REPORT'
  | 'NEW_COURSE'
  | 'COURSE_COMPLETED'
  | 'STUDY_REMINDER'
  | 'RETRY_REMINDER'
  | 'FEEDBACK_NEW';

export interface NotificationItem {
  _id: string;
  recipientId: string;
  actorId?: string;
  type: NotificationType;
  title: string;
  body?: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
}

export interface NotificationListResponse {
  items: NotificationItem[];
  unreadCount: number;
  hasMore: boolean;
  total: number;
}

// ---- Ghi chú cá nhân theo mốc thời gian video ----
export interface LessonNote {
  _id: string;
  userId: string;
  // Khi lấy qua /lesson-notes/mine, subLessonId được populate thành object
  // { _id, title, type }; khi lấy theo bài học thì vẫn là string id.
  subLessonId: string | { _id: string; title: string; type: string };
  lessonId?: string;
  videoTimeSec: number;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface LessonNoteListResponse {
  items: LessonNote[];
  totalRecords: number;
  totalPages: number;
  pageNum: number;
  pageSize: number;
}

// ---- Cần làm lại (bài thực hành chưa đạt) ----
export interface RetryQueueItem {
  taskId: string;
  title: string;
  subject: 'Word' | 'Excel';
  bestScore10: number;
  attempts: number;
  lastAttemptAt: string;
  fromMockExam: boolean;
}

// ---- Tìm kiếm toàn hệ thống ----
export interface SearchResultItem {
  _id: string;
  title: string;
  snippet: string;
  link: string;
  meta?: string;
}

export interface SearchResults {
  lessons: SearchResultItem[];
  libraries: SearchResultItem[];
  tasks: SearchResultItem[];
}

// ---- Bài được giao (admin giao qua lớp thực hành) ----
export interface MyAssignmentItem {
  assignmentId: string;
  assignmentType: 'practice' | 'quiz' | 'mockExam';
  // Chỉ 1 trong 3 id có giá trị, tùy assignmentType. lessonId chỉ có với quiz.
  taskId: string | null;
  quizId: string | null;
  mockExamId: string | null;
  lessonId: string | null;
  taskTitle: string;
  subject?: 'Word' | 'Excel';
  dueDate: string;
  className?: string;
  status: 'not_submitted' | 'passed' | 'failed';
  isOverdue: boolean;
  isLate: boolean;
}

// ---- Hỏi đáp của tôi ----
export interface MyQuestionItem {
  _id: string;
  postId: string;
  type: string;
  commentText: string;
  images: string[];
  createdAt: string;
  isAnswered: boolean;
  replyCount: number;
  latestReplyPreview: string | null;
  latestReplyAt: string | null;
  contextTitle: string;
  link: string;
}

export interface MyQuestionListResponse {
  items: MyQuestionItem[];
  totalRecords: number;
  totalPages: number;
  pageNum: number;
  pageSize: number;
}

// ---- Huy hiệu / thành tích ----
export interface AchievementItem {
  code: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt: string | null;
  progress?: [number, number];
}

export interface AchievementsResponse {
  items: AchievementItem[];
  newlyUnlocked: { code: string; title: string }[];
}

// ---- Bảng xếp hạng ----
export interface LeaderboardRow {
  rank: number;
  name: string;
  passedCount: number;
  isMe: boolean;
}

export interface LeaderboardResponse {
  total: number;
  me: { rank: number | null; passedCount: number };
  top: LeaderboardRow[];
}

// ---- Lịch sử thi thử ----
export interface MockExamAttemptHistoryItem {
  attemptId: string;
  examId: string;
  title: string;
  subject: string;
  status: 'submitted' | 'expired';
  submittedAt: string;
  overallScore: number;
  overallIsPass: boolean;
  attemptedTasks: number;
  totalTasks: number;
}

// ---- Bookmark / Đã lưu ----
export type BookmarkItemType =
  'sublesson' | 'library' | 'practiceTask' | 'lesson';

export interface BookmarkItem {
  _id: string;
  itemType: BookmarkItemType;
  itemId: string;
  lessonId?: string;
  title: string;
  subject?: string;
  link: string;
  createdAt: string;
}

// ---- Màn kết quả quiz của học viên (GET /lesson/results/:id) ----
export interface MyQuizResultQuestion {
  _id: string;
  question: string;
  answerList: string[];
  // null với câu học viên bỏ trống (server không lộ đáp án của câu đó).
  correctAnswer: string | null;
  selected: string | null;
  isCorrect: boolean | null;
}

export interface MyQuizResultDetail {
  _id: string;
  quizTitle: string;
  correctCount: number;
  totalQuestions: number;
  score: number;
  isPass: boolean;
  feedback?: string;
  createdAt: string;
  // false với bài nộp cũ chưa lưu đáp án từng câu -> questions không có selected.
  hasAnswers: boolean;
  questions: MyQuizResultQuestion[];
}

// "Lớp của tôi" (BE GET classes/mine): lớp đang hoạt động học viên thuộc, kèm
// khóa được phân và tiến độ của riêng mình ở từng khóa.
export interface MyClassCourse {
  lessonId: string;
  title: string;
  thumbnail: string;
  startAt: string | null;
  endAt: string | null;
  percent: number;
  doneItems: number;
  totalItems: number;
}

export interface MyClassItem {
  classId: string;
  code: string;
  name: string;
  termLabel: string;
  courses: MyClassCourse[];
}

// ---- Bài tập trắc nghiệm 3 dạng (BE: /quiz-play) ----
export type PlayQuestionType = 'single' | 'multiple' | 'dragdrop';

export interface PlayAnswer {
  // Chỉ số gốc của đáp án trong câu hỏi - bài nộp trỏ theo đó (đáp án có thể bị trộn thứ tự).
  index: number;
  text: string;
}

export interface PlayQuestion {
  index: number;
  type: PlayQuestionType;
  questionText: string;
  passage?: string;
  audioUrl?: string;
  imageUrl?: string;
  // TOEIC: Part 1-7 và giây bắt đầu trong file audio dài.
  part?: number;
  audioStart?: number;
  blanks?: number;
  answers: PlayAnswer[];
}

export interface PlayQuiz {
  _id: string;
  title: string;
  // Mục luyện tập (toeic, ai...) - thoát bài thì về đúng tab đó.
  subject?: string | null;
  timeLimitMinutes: number | null;
  passThresholdPercent: number;
  maxAttempts: number | null;
  attemptsUsed: number;
  questions: PlayQuestion[];
}

export interface PlayQuizSummary {
  _id: string;
  title: string;
  questionCount: number;
  timeLimitMinutes: number | null;
  passThresholdPercent: number;
  maxAttempts: number | null;
  attemptsUsed: number;
  bestPercent: number | null;
  passed: boolean;
  isPremium?: boolean;
  // Đề Premium với tài khoản miễn phí (BE vẫn chặn khi mở/nộp).
  locked?: boolean;
}

export interface QuestionResponse {
  questionIndex: number;
  selected?: number[];
  placements?: Record<string, number>;
}

export interface QuestionReview {
  index: number;
  type: PlayQuestionType;
  correct: boolean;
  correctIndexes?: number[];
  correctPlacements?: Record<string, number>;
  explanation: string | null;
}

export interface QuizSubmitResult {
  correctCount: number;
  totalQuestions: number;
  percent: number;
  passed: boolean;
  passThresholdPercent: number;
  review: QuestionReview[];
}
