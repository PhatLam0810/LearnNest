import { tNow } from '@/i18n';
export type PremiumBenefit = {
  key: string;
  title: string;
  desc: string;
  free: string;
  premium: string;
};

// Nguồn duy nhất cho danh sách quyền lợi: trang Premium, modal nâng cấp và
// bảng so sánh đều đọc từ đây. Chỉ ghi những gì BE đang thật sự áp dụng.
export const PREMIUM_BENEFITS: PremiumBenefit[] = [
  {
    key: 'ai',
    get title() {
      return tNow('comp.aiKhongGioiHan');
    },
    get desc() {
      return tNow('comp.hoiChatboxAiVaAi');
    },
    get free() {
      return tNow('comp.n5LuotNgay');
    },
    get premium() {
      return tNow('comp.khongGioiHan');
    },
  },
  {
    key: 'mock',
    get title() {
      return tNow('comp.thiThuMosDayDu');
    },
    get desc() {
      return tNow('comp.lamMoiDeThiThu');
    },
    get free() {
      return tNow('comp.n1De');
    },
    get premium() {
      return tNow('comp.tatCaDe');
    },
  },
  {
    key: 'practice',
    get title() {
      return tNow('comp.luyenTapWordExcelDay');
    },
    get desc() {
      return tNow('comp.moToanBoBaiLuyen');
    },
    get free() {
      return tNow('comp.n5BaiDauMoiKhoa');
    },
    get premium() {
      return tNow('comp.dayDu');
    },
  },
  {
    key: 'grade',
    get title() {
      return tNow('comp.chamBaiKhongGioiHan');
    },
    get desc() {
      return tNow('comp.nopBaiVaDuocCham');
    },
    get free() {
      return tNow('comp.n10LuotNgay');
    },
    get premium() {
      return tNow('comp.khongGioiHan');
    },
  },
  {
    key: 'course',
    get title() {
      return tNow('comp.khoaHocPremium');
    },
    get desc() {
      return tNow('comp.vaoHocCacKhoaDanh');
    },
    get free() {
      return tNow('comp.khong');
    },
    get premium() {
      return tNow('comp.co');
    },
  },
  {
    key: 'notes',
    get title() {
      return tNow('comp.ghiChuVaDauTrang');
    },
    get desc() {
      return tNow('comp.luuThoaiMaiGhiChu');
    },
    get free() {
      return tNow('comp.n20GhiChu20Muc');
    },
    get premium() {
      return tNow('comp.khongGioiHan');
    },
  },
  {
    key: 'weak',
    get title() {
      return tNow('comp.phanTichKyNangYeu');
    },
    get desc() {
      return tNow('comp.xemTiLeLamDung');
    },
    get free() {
      return tNow('comp.n3KyNangYeuNhat');
    },
    get premium() {
      return tNow('comp.dayDu');
    },
  },
  {
    key: 'roadmap',
    get title() {
      return tNow('comp.loTrinhAiLamMoi');
    },
    get desc() {
      return tNow('comp.bamLamMoiLoTrinh');
    },
    get free() {
      return tNow('comp.n1LanTuan');
    },
    get premium() {
      return tNow('comp.batCuLucNao');
    },
  },
  {
    key: 'export',
    get title() {
      return tNow('comp.xuatBaoCaoTienDo');
    },
    get desc() {
      return tNow('comp.taiToanBoLichSu');
    },
    get free() {
      return tNow('comp.khong');
    },
    get premium() {
      return tNow('comp.co');
    },
  },
  {
    key: 'badge',
    get title() {
      return tNow('comp.huyHieuPremium');
    },
    get desc() {
      return tNow('comp.huyHieuHienThiCanh');
    },
    get free() {
      return tNow('comp.khong');
    },
    get premium() {
      return tNow('comp.co');
    },
  },
  {
    key: 'support',
    get title() {
      return tNow('comp.uuTienHoTro');
    },
    get desc() {
      return tNow('comp.cauHoiCuaBanDuoc');
    },
    get free() {
      return tNow('comp.thuong');
    },
    get premium() {
      return tNow('comp.uuTien');
    },
  },
];
