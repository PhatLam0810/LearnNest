import { tNow } from '@/i18n'; // Kiểu dữ liệu cho tính năng thực hành Word/Excel (MOS practice exam) —
// dùng chung giữa module admin (soạn đề) và module dashboard (học viên làm bài).

export type PracticeSubject = 'Word' | 'Excel';
export type PracticeDifficulty = 'Dễ' | 'Trung bình' | 'Nâng cao';

export const PRACTICE_CRITERIA_TYPES = [
  // Excel — dựa trên exceljs.
  'excel_cell_formula',
  'excel_cell_number_format',
  'excel_freeze_panes',
  'excel_column_width',
  'excel_cell_style',
  'excel_cell_value',
  'excel_wrap_text',
  'excel_table_name',
  'excel_table_banded_rows',
  // Excel — đọc XML thô (chart/sparkline, exceljs không hỗ trợ).
  'excel_sparkline_exists',
  'excel_chart_title',
  'excel_chart_axis_title',
  'excel_chart_data_labels',
  'excel_table_converted_to_range',
  // Excel — exceljs đọc trực tiếp (definedNames, hyperlink, row height,
  // tabColor, isMerged, table.style.theme, pageSetup.printArea).
  'excel_named_range_exists',
  'excel_hyperlink',
  'excel_row_height',
  'excel_sheet_tab_color',
  'excel_merged_cells',
  'excel_table_style_name',
  'excel_print_area',
  'excel_fit_to_page',
  'excel_document_property',
  'excel_chart_trendline',
  'excel_chart_secondary_axis',
  'excel_smartart_text',
  'excel_smartart_alt_text',
  'excel_smartart_bevel',
  // Word — dựa trên đọc XML thô (jszip).
  'word_line_spacing',
  'word_margins',
  'word_paragraph_style',
  'word_find_replace_result',
  'word_table_structure',
  'word_bookmark_exists',
  'word_header_different_first_page',
  'word_symbol_inserted',
  'word_table_cell_spacing',
  'word_footnotes_to_endnotes',
  'word_text_shadow_color',
  'word_highlight_color',
  'word_paragraph_spacing',
  'word_table_caption',
  'word_table_cell_merged',
  'word_no_headers_footers',
  'word_table_style_name',
  'word_document_property',
  'word_track_changes_resolved',
  'word_smartart_text',
  'word_smartart_alt_text',
  'word_smartart_bevel',
] as const;

export type PracticeCriteriaType = (typeof PRACTICE_CRITERIA_TYPES)[number];

// Nhãn tiếng Việt dễ hiểu cho admin chọn khi soạn đề.
export const PRACTICE_CRITERIA_LABELS: Record<PracticeCriteriaType, string> = {
  get excel_cell_formula() {
    return tNow('study.congThucTrongO');
  },
  get excel_cell_number_format() {
    return tNow('study.dinhDangSoCuaO');
  },
  get excel_freeze_panes() {
    return tNow('study.coDinhHangCotFreeze');
  },
  get excel_column_width() {
    return tNow('study.doRongCot');
  },
  get excel_cell_style() {
    return tNow('study.dinhDangChuCanLe');
  },
  get excel_cell_value() {
    return tNow('study.giaTriTrongO');
  },
  get word_line_spacing() {
    return tNow('study.gianDongCuaDoanVan');
  },
  get word_margins() {
    return tNow('study.leTrang');
  },
  get word_paragraph_style() {
    return tNow('study.kieuChuStyleCuaDoan');
  },
  get word_find_replace_result() {
    return tNow('study.noiDungTimThayThe');
  },
  get word_table_structure() {
    return tNow('study.cauTrucBangSoHang');
  },
  get word_bookmark_exists() {
    return tNow('study.coBookmarkTrongVanBan');
  },
  get excel_wrap_text() {
    return tNow('study.tuDongNgatDongWrap');
  },
  get excel_table_name() {
    return tNow('study.tenBangTableName');
  },
  get excel_table_banded_rows() {
    return tNow('study.toBongHangXenKe');
  },
  excel_sparkline_exists: 'Sparkline',
  get excel_chart_title() {
    return tNow('study.tieuDeBieuDo');
  },
  get excel_chart_axis_title() {
    return tNow('study.tieuDeTrucBieuDo');
  },
  get excel_chart_data_labels() {
    return tNow('study.nhanDuLieuBieuDo');
  },
  get excel_table_converted_to_range() {
    return tNow('study.chuyenBangThanhVungConvert');
  },
  get word_header_different_first_page() {
    return tNow('study.headerKhacTrangDau');
  },
  get word_symbol_inserted() {
    return tNow('study.chenKyHieuSymbol');
  },
  get word_table_cell_spacing() {
    return tNow('study.khoangCachGiuaCacO');
  },
  get word_footnotes_to_endnotes() {
    return tNow('study.chuyenChuThichCuoiTrang');
  },
  get word_text_shadow_color() {
    return tNow('study.hieuUngChuDoBong');
  },
  get excel_named_range_exists() {
    return tNow('study.vungDatTenNamedRange');
  },
  get excel_hyperlink() {
    return tNow('study.hyperlinkTrongO');
  },
  get excel_row_height() {
    return tNow('study.chieuCaoHang');
  },
  get excel_sheet_tab_color() {
    return tNow('study.mauTabSheet');
  },
  get excel_merged_cells() {
    return tNow('study.gopOMergeCells');
  },
  get excel_table_style_name() {
    return tNow('study.kieuBangTableStyle');
  },
  get excel_print_area() {
    return tNow('study.vungInPrintArea');
  },
  get excel_fit_to_page() {
    return tNow('study.inVua1TrangFit');
  },
  get excel_document_property() {
    return tNow('study.thuocTinhTepTitleCategory');
  },
  get excel_chart_trendline() {
    return tNow('study.duongXuHuongTrendline');
  },
  get excel_chart_secondary_axis() {
    return tNow('study.trucPhuSecondaryAxis');
  },
  get excel_smartart_text() {
    return tNow('study.noiDungChuTrongSmartart');
  },
  get excel_smartart_alt_text() {
    return tNow('study.altTextCuaSmartart');
  },
  get excel_smartart_bevel() {
    return tNow('study.hieuUngBevelChoSmartart');
  },
  get word_highlight_color() {
    return tNow('study.toSangHighlight');
  },
  get word_paragraph_spacing() {
    return tNow('study.khoangCachDoanVanBefore');
  },
  get word_table_caption() {
    return tNow('study.altTextCuaBang');
  },
  get word_table_cell_merged() {
    return tNow('study.gopOTrongBang');
  },
  get word_no_headers_footers() {
    return tNow('study.xoaHeaderFooterWatermark');
  },
  get word_table_style_name() {
    return tNow('study.kieuBangTableStyle');
  },
  get word_document_property() {
    return tNow('study.thuocTinhTepTitleCategory');
  },
  get word_track_changes_resolved() {
    return tNow('study.daXuLyXongTrack');
  },
  get word_smartart_text() {
    return tNow('study.noiDungChuTrongSmartart');
  },
  get word_smartart_alt_text() {
    return tNow('study.altTextCuaSmartart');
  },
  get word_smartart_bevel() {
    return tNow('study.hieuUngBevelChoSmartart');
  },
};

export interface PracticeTask {
  _id: string;
  subject: PracticeSubject;
  difficulty?: PracticeDifficulty;
  title: string;
  description?: string;
  starterFileUrl: string;
  assetFileUrls?: string[];
  lessonId?: string;
  moduleId?: string;
  // Tên phần học moduleId đang trỏ tới — backend tra sẵn, chỉ để hiển thị
  // (VD: cảnh báo "đang thuộc phần khác" trong picker chọn bài thực hành).
  moduleTitle?: string;
  order?: number;
  createdBy?: string;
  isPublished: boolean;
  createdAt?: string;
  updatedAt?: string;
  // Chỉ có khi API được gọi từ phía học viên (đã đăng nhập) — đã có lần nộp
  // nào đạt >= 80% số điểm chưa. Dùng để mở khóa nội dung tiếp theo trong
  // khóa học, y hệt cơ chế usersCanPlay của Library nhưng cho bài thực hành.
  hasPassed?: boolean;
}

export interface PracticeCriteria {
  _id?: string;
  taskId?: string;
  order?: number;
  type: PracticeCriteriaType;
  params: Record<string, any>;
  points: number;
  instructionOverride?: string;
}

export interface PracticeTaskDetail {
  task: PracticeTask;
  criteria: PracticeCriteria[];
}

export interface PracticeInstructionItem {
  criteriaId: string;
  // 1 câu mô tả KẾT QUẢ cần đạt (không phải thao tác UI) — hiện cho học
  // viên NGAY TỪ ĐẦU trong "Yêu cầu đề bài", không lộ cách bấm.
  summary: string;
  // Hướng dẫn "Bước 1,2,3..." chi tiết — CHỈ hiện sau khi học viên nộp sai
  // tiêu chí này (xem PracticeSubmissionResultItem.instruction), không
  // dùng ở màn "Yêu cầu đề bài" trước khi nộp bài.
  instruction: string;
}

export interface PracticeSubmissionResultItem {
  criteriaId: string;
  passed: boolean;
  detail: string;
  // Hướng dẫn "Bước 1, 2, 3..." tự sinh — chỉ có ý nghĩa hiển thị cho học
  // viên khi passed=false; `detail` là mô tả kỹ thuật nội bộ, không hiển
  // thị trực tiếp cho học viên.
  instruction?: string;
}

export interface PracticeSubmitResponse {
  submissionId: string;
  totalScore: number;
  maxScore: number;
  // true nếu totalScore/maxScore >= 80% — đủ điều kiện mở khóa nội dung
  // tiếp theo trong khóa học.
  isPass: boolean;
  items: PracticeSubmissionResultItem[];
}

export interface PracticeSubmissionUser {
  _id: string;
  fullName?: string;
  email?: string;
  studentId?: string;
  class?: string;
}

// 1 "khóa thực hành" = 1 Lesson thật (tái dùng Lesson/Module của khóa học
// video) có ít nhất 1 đề đã publish gắn lessonId — trang danh sách học viên
// hiển thị dạng thẻ khóa học thay vì liệt kê từng bài tập rời rạc.
export interface PracticeCourseSummary {
  lessonId: string;
  title: string;
  subject: PracticeSubject;
  taskCount: number;
}

export interface PracticeSubmission {
  _id: string;
  taskId: string;
  userId: string | PracticeSubmissionUser;
  fileUrl: string;
  submittedAt: string;
  totalScore: number;
  maxScore: number;
  results: PracticeSubmissionResultItem[];
  // Có giá trị khi admin đã chấm tay (xem màn "Bài nộp học viên").
  overriddenAt?: string;
}

// ---- Đề thi thử (mock exam) — thi có tính giờ, gộp nhiều bài thực hành
// đơn lẻ đã có sẵn vào 1 phiên thi, mô phỏng áp lực thời gian đề MOS thật. ----

export type MockExamSubject = 'Word' | 'Excel' | 'Mixed';

export interface MockExam {
  _id: string;
  title: string;
  subject: MockExamSubject;
  durationMinutes: number;
  taskIds: string[];
  isPublished: boolean;
  createdBy?: string;
  createdAt?: string;
}

// Danh sách cho học viên chọn đề - không cần taskIds đầy đủ, chỉ cần đếm.
export interface MockExamSummary {
  _id: string;
  title: string;
  subject: MockExamSubject;
  durationMinutes: number;
  taskCount: number;
  // BE đánh dấu đề cần Premium với tài khoản này (chỉ để hiển thị khóa).
  locked?: boolean;
}

export type MockExamAttemptStatus = 'in_progress' | 'submitted' | 'expired';

export interface MockExamAttemptTask {
  taskId: string;
  title: string;
  subject: PracticeSubject;
  submitted: boolean;
  score: number | null;
}

// Trạng thái + danh sách bài của 1 phiên thi đang/đã làm - dùng ở trang thi.
export interface MockExamAttemptDetail {
  attemptId: string;
  examId: string;
  title: string;
  subject: MockExamSubject;
  status: MockExamAttemptStatus;
  startedAt: string;
  durationMinutes: number;
  deadline: string;
  tasks: MockExamAttemptTask[];
}

export interface MockExamResultTask {
  taskId: string;
  title: string;
  subject: PracticeSubject;
  attempted: boolean;
  score: number | null;
  isPass: boolean;
  // ĐỦ mọi tiêu chí (đạt lẫn chưa đạt), không chỉ lọc riêng tiêu chí sai -
  // để hiển thị đúng y hệt "Yêu cầu 1, 2, 3..." như PracticeTaskContent.
  results: PracticeSubmissionResultItem[];
}

// Kết quả tổng hợp sau khi nộp/hết giờ 1 phiên thi thử.
export interface MockExamAttemptResult {
  attemptId: string;
  examId: string;
  title: string;
  subject: MockExamSubject;
  status: MockExamAttemptStatus;
  startedAt: string;
  submittedAt?: string;
  totalTasks: number;
  attemptedTasks: number;
  overallScore: number;
  overallIsPass: boolean;
  tasks: MockExamResultTask[];
}

// ---- Điểm yếu theo kỹ năng ----
export interface WeakSkillGroup {
  group: string;
  attempts: number;
  passed: number;
  passRate: number;
}
