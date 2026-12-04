import i18next, { type TFunction } from 'i18next';

// Bản dịch trang chủ (vi/en). Chuỗi có `...` được render thành <code> bởi
// withCode() trong component. Ngôn ngữ chọn ở page.tsx theo Accept-Language.
export type Lang = 'vi' | 'en';

const vi = {
  header: {
    logoAlt: 'LearnNest - Đại học Văn Hiến',
    school: 'Đại học Văn Hiến',
    login: 'Đăng nhập',
    signup: 'Tạo tài khoản',
  },
  hero: {
    title: 'Học MOS, TOEIC và AI trên một nền tảng',
    lead: 'Dành cho sinh viên Văn Hiến: làm đề, máy chấm ngay, trợ lý AI giải thích từng lỗi bằng tiếng Việt.',
    cta: 'Tạo tài khoản miễn phí',
  },
  chapters: {
    heading: 'Ba môn, một tài khoản.',
    items: [
      {
        label: 'MOS Word, Excel',
        title: 'Làm đề MOS ngay trên web',
        text: 'Đề dạng project như Certiport. Nộp file, máy chấm theo từng tiêu chí và chỉ rõ task nào chưa đạt.',
      },
      {
        label: 'TOEIC 450–750',
        title: 'Đề TOEIC đủ 200 câu có audio',
        text: 'Nghe trực tiếp trên web, làm đủ 7 Part, xem đáp án và giải thích từng câu bằng tiếng Việt.',
      },
      {
        label: 'Trợ lý AI',
        title: 'Hỏi AI khi bí',
        text: 'Trợ lý AI trả lời theo đúng bài đang làm: vì sao sai, sửa thế nào, nên luyện gì tiếp.',
      },
    ],
    mosBar: 'Phòng thi MOS Excel · Đề 01',
    task1: 'Task 1: Chèn hàm tính toán',
    task2: 'Task 2: Định dạng bảng',
    task3: 'Task 3: Biểu đồ cột 3-D',
    ok: 'Đạt',
    doing: 'Đang làm',
    toeicBar: 'TOEIC Đề 4 · Listening Part 3',
    aiBar: 'AI Tư Vấn',
    me1: 'Câu 32 sao chọn B?',
    ai1: 'Người nữ nói lịch giao hàng đổi sang thứ Sáu, nên người nam sẽ cập nhật lịch. Từ khóa: "schedule".',
    me2: 'Ô D6 báo #N/A là sao?',
    ai2: 'Mã KH-0418 không có trong RateTable. Kiểm tra dấu cách thừa cuối mã.',
  },
  showcase: {
    heading: 'Phòng thi MOS ngay trên trình duyệt.',
    headingSub: 'Đề dạng project như Certiport, chấm theo từng tiêu chí.',
    badge: 'PHÒNG THI MÔ PHỎNG REAL-TIME',
    project: 'Dự án 3/7: Quản Lý Doanh Thu & Điểm Thưởng Khách Hàng',
    tabExam: 'Đề bài & Nhiệm vụ',
    tabAi: 'AI Chấm Điểm',
    tasksTitle: 'Nhiệm vụ cần thực hiện (Tasks)',
    tasksDone: '3 / 5 hoàn thành',
    done: 'Đã hoàn thành',
    doing: 'Đang làm',
    t1: 'Task 1: Chèn hàm tính toán',
    t1d: 'Tại ô `G5:G25`, sử dụng hàm `VLOOKUP` kết hợp với bảng dữ liệu `RateTable` để xác định tỷ lệ chiết khấu theo phân loại hội viên.',
    t2: 'Task 2: Định dạng bảng biểu',
    t2d: 'Áp dụng kiểu bảng `Table Style Medium 9` cho toàn bộ vùng `A4:H25`. Bật tùy chọn Total Row.',
    t3: 'Task 3: Vẽ biểu đồ cột 3-D Clustered Column',
    t3d: 'Tạo biểu đồ cột thể hiện Doanh thu theo từng Quý, đặt tiêu đề biểu đồ là `Q1-Q4 Revenue Summary` và di chuyển sang Sheet mới.',
    colId: 'Mã KH',
    colName: 'Họ và Tên',
    colRevenue: 'Doanh Thu',
    colDiscount: 'Chiết Khấu',
    coach:
      '"Công thức VLOOKUP của bạn đã khóa tuyệt đối vùng tham chiếu `$A$2:$C$10` rất chính xác! Hãy lưu ý tiếp tục định dạng cột Chiết Khấu sang kiểu Percentage."',
    verdict: 'XẾP LOẠI: XUẤT SẮC (PASS)',
    certTitle: 'Chứng Chỉ Tin Học Văn Phòng MOS Excel 2019',
    scoreDesc: 'Vượt ngưỡng chuẩn đầu ra VHU (Yêu cầu tối thiểu 700/1000 điểm)',
    c1: 'Cấu trúc bảng & Total Row (ExcelJS AST)',
    c2: 'Độ chính xác công thức VLOOKUP & SUMIFS',
    c3: 'Định dạng Number Format & Conditional Formatting',
    c4: 'Biểu đồ 3-D Column Chart & Data Labels',
    footer:
      '💡 Hệ thống chấm tự động phân tích sâu từng cell XML, trả kết quả tức thì trong 3 giây.',
    cta: 'Trải nghiệm thi thử miễn phí ngay',
  },
  features: {
    heading: 'Lộ trình và chuỗi ngày học.',
    headingSub: 'Biết mình đang ở đâu trước ngày thi.',
    roadTitle: 'Lộ trình tới ngày thi',
    roadText: 'Thấy rõ kỹ năng nào đã vững, kỹ năng nào cần luyện thêm.',
    ready: 'Sẵn sàng thi MOS Excel',
    needMore: 'Cần luyện thêm: PivotTable',
    lessons3: '3 bài',
    streakTitle: 'Chuỗi ngày học và bảng xếp hạng',
    streakText: 'Mỗi ngày làm bài được cộng XP và lên bảng xếp hạng VHU.',
    streakDays: 'Chuỗi 14 ngày liên tiếp',
    rank: 'Hạng trong lớp',
  },
  band: {
    heading: 'Sinh viên Văn Hiến đang luyện ở đây.',
    lessons: 'khóa học',
    videos: 'bài giảng video',
    tasks: 'bài thực hành chấm tự động',
    users: 'sinh viên đã đăng ký',
    video: 'Sinh viên Đại học Văn Hiến chia sẻ kinh nghiệm thi MOS',
  },
  courses: {
    heading: 'Các khóa học.',
    headingSub: 'Miễn phí phần cơ bản.',
    list: [
      { t: 'MOS Word và Excel', s: 'Đề project theo chuẩn Certiport' },
      { t: 'Luyện thi TOEIC 450–750', s: 'Chiến thuật từng Part, đề có audio' },
      { t: 'Chuyên gia AI', s: 'ChatGPT, Copilot, Gemini, NotebookLM' },
      { t: 'Word nâng cao', s: 'Mục lục, trích dẫn, Track Changes' },
      { t: 'React và Mobile', s: 'Component, state, ứng dụng Android' },
    ],
    free: 'Miễn phí',
    freeItems: [
      'Bài giảng video',
      'Bài thực hành chấm tự động',
      'Đề TOEIC miễn phí',
      'Trợ lý AI Tư Vấn',
    ],
    premium: 'Premium',
    premiumItems: [
      'Tất cả phần miễn phí',
      'Đề thi thử MOS đầy đủ',
      'Đề TOEIC Premium',
      'AI không giới hạn',
    ],
  },
  close: {
    title: 'Tạo tài khoản và làm đề đầu tiên',
    text: 'Miễn phí cho sinh viên VHU, đăng nhập bằng Google được.',
    cta: 'Tạo tài khoản',
  },
};

const en: typeof vi = {
  header: {
    logoAlt: 'LearnNest - Van Hien University',
    school: 'Van Hien University',
    login: 'Log in',
    signup: 'Sign up',
  },
  hero: {
    title: 'Learn MOS, TOEIC and AI on one platform',
    lead: 'Built for Van Hien University students: take practice tests, get graded instantly, and let the AI assistant explain every mistake.',
    cta: 'Create a free account',
  },
  chapters: {
    heading: 'Three subjects, one account.',
    items: [
      {
        label: 'MOS Word, Excel',
        title: 'Take MOS tests right in the browser',
        text: 'Project-style tasks like Certiport. Submit your file, get graded on every criterion and see exactly which task failed.',
      },
      {
        label: 'TOEIC 450–750',
        title: 'Full 200-question TOEIC tests with audio',
        text: 'Listen on the web, work through all 7 Parts, then review answers with an explanation for every question.',
      },
      {
        label: 'AI assistant',
        title: 'Ask the AI when you are stuck',
        text: 'The AI assistant answers about the task you are on: why it is wrong, how to fix it, what to practise next.',
      },
    ],
    mosBar: 'MOS Excel exam room · Test 01',
    task1: 'Task 1: Insert a formula',
    task2: 'Task 2: Format the table',
    task3: 'Task 3: 3-D column chart',
    ok: 'Passed',
    doing: 'In progress',
    toeicBar: 'TOEIC Test 4 · Listening Part 3',
    aiBar: 'AI Advisor',
    me1: 'Why is question 32 B?',
    ai1: 'The woman says delivery moved to Friday, so the man will update the schedule. Keyword: "schedule".',
    me2: 'Why does D6 show #N/A?',
    ai2: 'ID KH-0418 is not in RateTable. Check for a trailing space at the end of the ID.',
  },
  showcase: {
    heading: 'A MOS exam room in your browser.',
    headingSub:
      'Project-style tests like Certiport, graded criterion by criterion.',
    badge: 'LIVE MOCK EXAM ROOM',
    project: 'Project 3/7: Customer Revenue & Reward Points',
    tabExam: 'Brief & Tasks',
    tabAi: 'AI Grading',
    tasksTitle: 'Tasks to complete',
    tasksDone: '3 / 5 done',
    done: 'Done',
    doing: 'In progress',
    t1: 'Task 1: Insert a formula',
    t1d: 'In cells `G5:G25`, use `VLOOKUP` with the `RateTable` data table to find the discount rate for each membership tier.',
    t2: 'Task 2: Format the table',
    t2d: 'Apply `Table Style Medium 9` to the whole range `A4:H25`. Turn on the Total Row option.',
    t3: 'Task 3: Draw a 3-D Clustered Column chart',
    t3d: 'Create a column chart of revenue by quarter, title it `Q1-Q4 Revenue Summary` and move it to a new sheet.',
    colId: 'Customer ID',
    colName: 'Full name',
    colRevenue: 'Revenue',
    colDiscount: 'Discount',
    coach:
      '"Your VLOOKUP locks the lookup range `$A$2:$C$10` with absolute references. Well done! Next, format the Discount column as Percentage."',
    verdict: 'RESULT: EXCELLENT (PASS)',
    certTitle: 'MOS Excel 2019 Office Certification',
    scoreDesc: 'Above the VHU graduation requirement (minimum 700/1000)',
    c1: 'Table structure & Total Row (ExcelJS AST)',
    c2: 'VLOOKUP & SUMIFS formula accuracy',
    c3: 'Number Format & Conditional Formatting',
    c4: '3-D Column Chart & Data Labels',
    footer:
      '💡 The auto-grader inspects every cell in the file XML and returns results in 3 seconds.',
    cta: 'Try a free mock exam now',
  },
  features: {
    heading: 'Study plan and streaks.',
    headingSub: 'Know where you stand before exam day.',
    roadTitle: 'A plan up to exam day',
    roadText: 'See which skills are solid and which need more practice.',
    ready: 'Ready for MOS Excel',
    needMore: 'Practise more: PivotTable',
    lessons3: '3 lessons',
    streakTitle: 'Study streaks and leaderboard',
    streakText:
      'Every day you practise earns XP and moves you up the VHU leaderboard.',
    streakDays: '14-day streak',
    rank: 'Class rank',
  },
  band: {
    heading: 'Van Hien students practise here.',
    lessons: 'courses',
    videos: 'video lessons',
    tasks: 'auto-graded exercises',
    users: 'registered students',
    video: 'Van Hien University students share their MOS exam experience',
  },
  courses: {
    heading: 'Courses.',
    headingSub: 'The basics are free.',
    list: [
      { t: 'MOS Word and Excel', s: 'Certiport-style project tests' },
      {
        t: 'TOEIC 450–750 prep',
        s: 'Strategy for every Part, tests with audio',
      },
      { t: 'AI expert', s: 'ChatGPT, Copilot, Gemini, NotebookLM' },
      { t: 'Advanced Word', s: 'Tables of contents, citations, Track Changes' },
      { t: 'React and Mobile', s: 'Components, state, Android apps' },
    ],
    free: 'Free',
    freeItems: [
      'Video lessons',
      'Auto-graded exercises',
      'Free TOEIC tests',
      'AI Advisor assistant',
    ],
    premium: 'Premium',
    premiumItems: [
      'Everything in Free',
      'Full MOS mock exams',
      'Premium TOEIC tests',
      'Unlimited AI',
    ],
  },
  close: {
    title: 'Create an account and take your first test',
    text: 'Free for VHU students. You can sign in with Google.',
    cta: 'Sign up',
  },
};

export type LandingDict = typeof vi;

const cache = new Map<Lang, TFunction>();

/** t() đồng bộ cho trang chủ; dùng được ở cả server lẫn client component. */
export function getLandingT(lng: Lang): TFunction {
  let t = cache.get(lng);
  if (!t) {
    const inst = i18next.createInstance();
    // resources nằm sẵn trong bundle nên init chạy đồng bộ
    inst.init({
      lng,
      fallbackLng: 'vi',
      initAsync: false,
      interpolation: { escapeValue: false },
      resources: { vi: { translation: vi }, en: { translation: en } },
    });
    t = inst.t;
    cache.set(lng, t);
  }
  return t;
}

/** Cookie `lang` (nút đổi ngôn ngữ) thắng. Không có cookie: Accept-Language
 * bắt đầu bằng vi thì vi, ngôn ngữ khác thì en. Không có header (Googlebot,
 * curl) thì vi để trang tiếng Việt vẫn được index. */
export function pickLang(
  cookieLang: string | undefined,
  acceptLanguage: string | null,
): Lang {
  if (cookieLang === 'vi' || cookieLang === 'en') return cookieLang;
  if (!acceptLanguage) return 'vi';
  return /^\s*vi\b/i.test(acceptLanguage) ? 'vi' : 'en';
}
