'use client';
import React, { Suspense, useCallback, useState } from 'react';
import { Input, Modal } from 'antd';
import dayjs from 'dayjs';
import { useRouter } from 'next/navigation';
import { Text, View } from 'react-native-web';
import AppButton from '@components/AppButton';
import PremiumStatusCard from '@components/PremiumStatusCard';
import PremiumCheckoutModal from '@components/PremiumCheckoutModal';
import { PREMIUM_SALES_OPEN } from '@/modules/premium/sales';
import {
  BarChartOutlined,
  DownloadOutlined,
  RocketOutlined,
  BookOpenOutlined,
  FileTextOutlined,
  MessageOutlined,
  RobotOutlined,
  StarFilled,
  TrophyOutlined,
} from '@components/AppIcon';
import { messageApi } from '@hooks';
import { baseQuery } from '@redux/RTKQuery';
import { useAppDispatch } from '@redux';
import { useResponsive } from '@/styles/responsive';
import {
  useGetPremiumPlansQuery,
  useRedeemPremiumCodeMutation,
} from '@/modules/premium/redux/RTKQuery';
import { PremiumOrder, PremiumPlan } from '@/modules/premium/redux/types';
import { PREMIUM_BENEFITS } from '@/modules/premium/benefits';
import { perMonth } from '@/modules/premium/premiumInfo';
import { usePremium } from '@/modules/premium/usePremium';
import styles from './styles';
import { tNow } from '@/i18n';

const ICONS: Record<string, React.ComponentType<{ size?: number }>> = {
  ai: RobotOutlined,
  mock: TrophyOutlined,
  practice: FileTextOutlined,
  course: BookOpenOutlined,
  grade: FileTextOutlined,
  notes: BookOpenOutlined,
  weak: BarChartOutlined,
  roadmap: RocketOutlined,
  export: DownloadOutlined,
  badge: StarFilled,
  support: MessageOutlined,
};

const FAQ = [
  {
    get q() {
      return tNow('page.thanhToanCoAnToan');
    },
    get a() {
      return tNow('page.banChuyenKhoanBangMa');
    },
  },
  {
    get q() {
      return tNow('page.dangDungPremiumCoMua');
    },
    get a() {
      return tNow('page.khongCanKhiGoiCon');
    },
  },
  {
    get q() {
      return tNow('page.hetHanThiDuLieu');
    },
    get a() {
      return tNow('page.khongLichSuHocDiem');
    },
  },
];

const formatVnd = (n: number) => `${n.toLocaleString('vi-VN')} ₫`;
const errMessage = (e: unknown, fallback: string) =>
  (e as { data?: { message?: string } })?.data?.message || fallback;

const scrollToPlans = () =>
  document
    .getElementById('premium-plans')
    ?.scrollIntoView({ behavior: 'smooth' });

const PremiumContent: React.FC = () => {
  const { isMobile } = useResponsive();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { info } = usePremium();
  const { data: plans } = useGetPremiumPlansQuery();
  const [redeem, { isLoading: redeeming }] = useRedeemPremiumCodeMutation();
  const [checkoutPlan, setCheckoutPlan] = useState<PremiumPlan | null>(null);
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState('');
  const [successOpen, setSuccessOpen] = useState(false);
  const [paidOrder, setPaidOrder] = useState<PremiumOrder | null>(null);

  // Tiền đã về (SePay báo, modal QR hỏi BE mỗi 3 giây): làm mới trạng thái gói
  // rồi hiện modal kích hoạt thành công.
  const handlePaid = useCallback(
    (order: PremiumOrder) => {
      dispatch(baseQuery.util.invalidateTags(['Premium']));
      setPaidOrder(order);
      setCheckoutPlan(null);
      setSuccessOpen(true);
    },
    [dispatch],
  );

  const closeSuccess = () => setSuccessOpen(false);

  const submitCode = async () => {
    if (!code.trim()) {
      setCodeError(tNow('page.vuiLongNhapMaKich'));
      return;
    }
    try {
      await redeem({ code: code.trim() }).unwrap();
      setCode('');
      setCodeError('');
      messageApi.success(tNow('page.kichHoatPremiumThanhCong'));
    } catch (e) {
      setCodeError(errMessage(e, tNow('page.khongKichHoatDuocMa')));
    }
  };

  const monthly = plans?.find(p => p.key === 'month');
  const yearly = plans?.find(p => p.key === 'year');
  const saving =
    monthly && yearly
      ? Math.round((1 - yearly.amount / (monthly.amount * 12)) * 100)
      : 0;
  // Còn hạn xa thì khóa mua (BE cũng chặn); còn <= 7 ngày thì cho gia hạn.
  const buyLabel = info.expired
    ? tNow('page.muaLai')
    : info.active
      ? tNow('page.giaHan')
      : tNow('page.muaGoi');
  const locked = info.active && !info.expiringSoon;

  return (
    <View style={[styles.page, !isMobile && styles.pageDesktop]}>
      <View style={[styles.hero, !isMobile && styles.heroDesktop]}>
        <Text style={styles.eyebrow}>LEARNNEST PREMIUM</Text>
        <Text
          role="heading"
          aria-level={1}
          style={[styles.heroTitle, isMobile && styles.heroTitleMobile]}>
          {tNow('page.hocMosKhongGioiHan')}
        </Text>
        <Text style={styles.heroText}>{tNow('page.hoiAiThoaiMaiThi')}</Text>
        <View style={styles.heroActions}>
          <AppButton style={{ width: 'auto' }} onClick={scrollToPlans}>
            {tNow('page.xemCacGoi')}
          </AppButton>
        </View>
      </View>

      <PremiumStatusCard onAction={scrollToPlans} />

      <PremiumCheckoutModal
        plan={checkoutPlan}
        onClose={() => setCheckoutPlan(null)}
        onPaid={handlePaid}
      />
      <Modal
        open={successOpen}
        footer={null}
        closable={false}
        centered
        width={520}
        onCancel={closeSuccess}>
        <View style={styles.successBox}>
          <Text style={styles.successIcon}>✓</Text>
          <Text role="heading" aria-level={2} style={styles.sectionTitle}>
            {tNow('page.kichHoatPremiumThanhCong')}
          </Text>
          <Text style={styles.faqA}>
            {tNow('page.goiPremiumCuaBanCo')}{' '}
            {paidOrder?.premiumUntil
              ? dayjs(paidOrder.premiumUntil).format('DD/MM/YYYY')
              : ''}
            {tNow('page.maDon')} {paidOrder?.txnRef}
          </Text>
          <View style={styles.heroActions}>
            <AppButton
              type="primary"
              style={{ width: 'auto' }}
              onClick={() => router.push('/dashboard/home')}>
              {tNow('page.batDauHoc')}
            </AppButton>
            <AppButton
              style={{ width: 'auto' }}
              onClick={() => router.push('/dashboard/profile')}>
              {tNow('page.xemLichSuDon')}
            </AppButton>
          </View>
        </View>
      </Modal>

      <View style={styles.section}>
        <Text role="heading" aria-level={2} style={styles.sectionTitle}>
          {tNow('page.quyenLoiThanhVienPremium')}
        </Text>
        <View style={styles.grid}>
          {PREMIUM_BENEFITS.map(b => {
            const Icon = ICONS[b.key] || StarFilled;
            return (
              <View key={b.key} style={styles.benefit}>
                <View style={styles.benefitIcon}>
                  <Icon size={20} />
                </View>
                <Text style={styles.benefitTitle}>{b.title}</Text>
                <Text style={styles.benefitDesc}>{b.desc}</Text>
              </View>
            );
          })}
        </View>
      </View>

      <View nativeID="premium-plans" style={styles.section}>
        <Text role="heading" aria-level={2} style={styles.sectionTitle}>
          {tNow('page.chonGoiPhuHop')}
        </Text>
        <View style={styles.noAutoRenew}>
          <Text style={styles.bannerText}>
            {tNow('page.thanhToanMotLanBang')}
          </Text>
        </View>
        <View style={styles.plans}>
          {plans?.map(plan => {
            const featured = plan.key === 'year';
            return (
              <View
                key={plan.key}
                style={[styles.plan, featured && styles.planFeatured]}>
                <View style={styles.planHead}>
                  <Text style={styles.planName}>{plan.label}</Text>
                  {featured && saving > 0 && (
                    <Text style={styles.tag}>
                      {tNow('page.tietKiem')} {saving}%
                    </Text>
                  )}
                </View>
                <Text style={styles.planTagline}>
                  {featured
                    ? tNow('page.dungTronNamHocVoi')
                    : tNow('page.linhHoatChoMotDot')}
                </Text>
                <View>
                  <View style={styles.priceRow}>
                    {featured && monthly && (
                      <Text style={styles.priceOriginal}>
                        {formatVnd(monthly.amount * 12)}
                      </Text>
                    )}
                    <Text
                      style={[
                        styles.price,
                        featured && styles.priceDiscounted,
                      ]}>
                      {formatVnd(plan.amount)}
                    </Text>
                    <Text style={styles.priceUnit}>
                      /{featured ? tNow('page.nam') : tNow('page.thang')}
                    </Text>
                  </View>
                  <Text style={styles.muted}>
                    {formatVnd(perMonth(plan.amount, plan.days))}
                    {tNow('page.thangDung')} {plan.days} {tNow('page.ngay')}
                  </Text>
                </View>
                {/* Tạm ngừng thanh toán: ẩn nút mua (xem PREMIUM_SALES_OPEN) */}
                {PREMIUM_SALES_OPEN && (
                  <AppButton
                    type="primary"
                    disabled={locked}
                    onClick={() => setCheckoutPlan(plan)}>
                    {locked ? tNow('page.dangSuDung') : buyLabel}
                  </AppButton>
                )}
                <View style={styles.planDivider} />
                <Text style={styles.planListTitle}>
                  {tNow('page.moiQuyenLoiGom')}
                </Text>
                <View style={styles.planList}>
                  {PREMIUM_BENEFITS.map(b => (
                    <Text key={b.key} style={styles.planItem}>
                      ✓ {b.title}
                      {b.premium !== tNow('comp.co')
                        ? ` (${b.premium.toLowerCase()})`
                        : ''}
                    </Text>
                  ))}
                </View>
              </View>
            );
          })}
        </View>
      </View>

      <View style={styles.section}>
        <Text role="heading" aria-level={2} style={styles.sectionTitle}>
          {tNow('page.soSanhGoi')}
        </Text>
        <View>
          <View style={styles.row}>
            <Text style={[styles.rowFeature, styles.rowHead]}>
              {tNow('page.tinhNang')}
            </Text>
            <Text style={[styles.rowCell, styles.rowHead]}>
              {tNow('page.mienPhi')}
            </Text>
            <Text style={[styles.rowCell, styles.rowHead]}>Premium</Text>
          </View>
          {PREMIUM_BENEFITS.map(b => (
            <View key={b.key} style={styles.row}>
              <Text style={styles.rowFeature}>{b.title}</Text>
              <Text style={styles.rowCell}>{b.free}</Text>
              <Text style={styles.rowCell}>{b.premium}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text role="heading" aria-level={2} style={styles.sectionTitle}>
          {tNow('page.coMaKichHoat')}
        </Text>
        <View style={styles.redeem}>
          <View style={styles.redeemInput}>
            <Text nativeID="premium-code-label" style={styles.label}>
              {tNow('page.maKichHoat')}
            </Text>
            <Input
              aria-labelledby="premium-code-label"
              size="large"
              value={code}
              status={codeError ? 'error' : undefined}
              onChange={e => setCode(e.target.value)}
              onPressEnter={submitCode}
              disabled={locked}
              aria-invalid={!!codeError}
            />
            {!!codeError && <Text style={styles.fieldError}>{codeError}</Text>}
          </View>
          <AppButton
            type="primary"
            loading={redeeming}
            disabled={locked}
            onClick={submitCode}
            style={{ marginTop: 28, width: 'auto' }}>
            {tNow('page.kichHoat')}
          </AppButton>
        </View>
      </View>

      <View style={styles.section}>
        <Text role="heading" aria-level={2} style={styles.sectionTitle}>
          {tNow('page.cauHoiThuongGap')}
        </Text>
        {FAQ.map(f => (
          <View key={f.q} style={styles.faq}>
            <Text style={styles.faqQ}>{f.q}</Text>
            <Text style={styles.faqA}>{f.a}</Text>
          </View>
        ))}
      </View>
    </View>
  );
};

const Page: React.FC = () => (
  <Suspense fallback={null}>
    <PremiumContent />
  </Suspense>
);

export default Page;
