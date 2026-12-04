'use client';
import React, { useEffect, useState } from 'react';
import { Input, Modal } from 'antd';
import { Text, View } from 'react-native-web';
import AppButton from '@components/AppButton';
import { messageApi } from '@hooks';
import { useAppSelector } from '@redux';
import {
  useCreateBankOrderMutation,
  useGetPremiumOrderQuery,
  useSendPurchaseOtpMutation,
} from '@/modules/premium/redux/RTKQuery';
import {
  BankOrder,
  PremiumOrder,
  PremiumPlan,
} from '@/modules/premium/redux/types';
import styles from './styles';
import { tNow } from '@/i18n';

type PremiumCheckoutModalProps = {
  plan: PremiumPlan | null;
  onClose: () => void;
  // Gọi khi tiền đã về và gói được kích hoạt.
  onPaid: (order: PremiumOrder) => void;
};

const formatVnd = (n: number) => `${n.toLocaleString('vi-VN')} ₫`;
const mmss = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

// Bước 1: xác nhận đơn (tên tự điền, số tiền cố định theo gói - BE tự tính).
// Bước 2: hiện mã QR VietQR + thông tin chuyển khoản, hỏi BE mỗi 3 giây tới khi
// SePay báo tiền về (real time).
const PremiumCheckoutModal: React.FC<PremiumCheckoutModalProps> = ({
  plan,
  onClose,
  onPaid,
}) => {
  const profileName = useAppSelector(
    state => state.authReducer.tokenInfo?.userProfile?.fullName,
  );
  const email = useAppSelector(
    state => state.authReducer.tokenInfo?.userProfile?.email,
  );
  const [createOrder, { isLoading }] = useCreateBankOrderMutation();
  const [sendOtp, { isLoading: sendingOtp }] = useSendPurchaseOtpMutation();
  const [name, setName] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [error, setError] = useState('');
  // Dùng chung 1 ô lỗi cho cả 2 field dễ hiện nhầm (vd lỗi OTP lại tô đỏ ô
  // tên) - tách riêng field nào đang lỗi để tô đúng chỗ.
  const [errorField, setErrorField] = useState<'name' | 'otp' | ''>('');
  const [order, setOrder] = useState<BankOrder | null>(null);
  const [now, setNow] = useState(Date.now());
  const [paid, setPaid] = useState(false);

  useEffect(() => {
    if (plan) {
      setName(profileName || '');
      setOtp('');
      setOtpSent(false);
      setResendCooldown(0);
      setError('');
      setErrorField('');
      setOrder(null);
      setPaid(false);
    }
  }, [plan, profileName]);

  // Hỏi trạng thái đơn mỗi 3 giây khi đang hiện QR.
  // Dừng hỏi khi đã paid hoặc khi modal đóng (plan = null).
  const { data: status } = useGetPremiumOrderQuery(order?.txnRef || '', {
    skip: !order || !plan || paid,
    pollingInterval: 3000,
  });
  useEffect(() => {
    if (status?.status === 'paid' && !paid) {
      setPaid(true);
      onPaid(status);
    }
  }, [status, paid, onPaid]);

  // Đếm ngược chỉ để nhắc; tiền về muộn vẫn được ghi nhận.
  useEffect(() => {
    if (!order) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [order]);

  // Đếm ngược 60 giây trước khi cho bấm gửi lại - tránh spam bấm, trùng với
  // giới hạn 5 lần/phút/IP ở BE.
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setInterval(
      () => setResendCooldown(s => Math.max(0, s - 1)),
      1000,
    );
    return () => clearInterval(t);
  }, [resendCooldown]);

  const requestOtp = async () => {
    if (!email || resendCooldown > 0) return;
    try {
      await sendOtp({ email }).unwrap();
      setOtpSent(true);
      setResendCooldown(60);
      messageApi.success(tNow('comp.daGuiMaOtpVe'));
    } catch (e) {
      messageApi.error(
        (e as { data?: { message?: string } })?.data?.message ||
          tNow('comp.khongGuiDuocOtpThu'),
      );
    }
  };

  const start = async () => {
    if (!plan) return;
    if (!name.trim()) {
      setError(tNow('comp.vuiLongNhapHoTen'));
      setErrorField('name');
      return;
    }
    if (!otp.trim()) {
      setError(tNow('comp.vuiLongNhapMaOtp'));
      setErrorField('otp');
      return;
    }
    setError('');
    setErrorField('');
    try {
      setOrder(
        await createOrder({
          plan: plan.key,
          fullName: name.trim(),
          otp: otp.trim(),
        }).unwrap(),
      );
    } catch (e) {
      const msg =
        (e as { data?: { message?: string } })?.data?.message ||
        tNow('comp.khongTaoDuocDonThu');
      setError(msg);
      setErrorField('name'); // lỗi chung của cả đơn, hiện ở đầu form
      // Lỗi "đang có đơn pending" dễ bị bỏ sót nếu chỉ hiện chữ nhỏ dưới ô
      // tên - nhắc rõ bằng toast để người dùng biết qua trang Lịch sử hủy.
      if (msg.includes('Lịch sử giao dịch')) {
        messageApi.error(msg, 6);
      }
    }
  };

  const left = order ? new Date(order.expiresAt).getTime() - now : 0;

  return (
    <Modal
      open={!!plan}
      onCancel={onClose}
      footer={null}
      closable={false}
      width={520}
      centered
      styles={{ body: { padding: 0 }, content: { padding: 0 } }}>
      <View style={styles.shell}>
        <View style={styles.header}>
          <Text role="heading" aria-level={2} style={styles.title}>
            {order
              ? tNow('comp.quetMaDeThanhToan')
              : tNow('comp.xacNhanDonPremium')}
          </Text>
        </View>

        {!order ? (
          <View style={styles.body}>
            <View style={styles.summary}>
              <View style={styles.row}>
                <Text style={styles.label}>{tNow('comp.goi')}</Text>
                <Text style={styles.value}>{plan?.label}</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.label}>{tNow('comp.thoiHan')}</Text>
                <Text style={styles.value}>
                  {plan?.days} {tNow('comp.ngay')}
                </Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.label}>{tNow('comp.soTien')}</Text>
                <Text style={styles.amount}>
                  {plan ? formatVnd(plan.amount) : ''}
                </Text>
              </View>
            </View>
            <View style={styles.field}>
              <Text nativeID="checkout-name-label" style={styles.label}>
                {tNow('comp.hoTenNguoiThanhToan')}
              </Text>
              <Input
                aria-labelledby="checkout-name-label"
                size="large"
                value={name}
                maxLength={100}
                status={errorField === 'name' ? 'error' : undefined}
                onChange={e => setName(e.target.value)}
                aria-invalid={errorField === 'name'}
              />
              {errorField === 'name' && (
                <Text style={styles.error}>{error}</Text>
              )}
            </View>
            <View style={styles.field}>
              <Text nativeID="checkout-otp-label" style={styles.label}>
                {tNow('comp.maOtpXacNhanMua')}{' '}
                {email || tNow('comp.emailCuaBan')})
              </Text>
              <View style={styles.row}>
                <Input
                  aria-labelledby="checkout-otp-label"
                  size="large"
                  value={otp}
                  maxLength={6}
                  inputMode="numeric"
                  disabled={!otpSent}
                  status={errorField === 'otp' ? 'error' : undefined}
                  aria-invalid={errorField === 'otp'}
                  placeholder={
                    otpSent
                      ? tNow('comp.nhapMa6So')
                      : tNow('comp.bamGuiOtpTruoc')
                  }
                  onChange={e => setOtp(e.target.value)}
                />
                <AppButton
                  size="small"
                  style={{ width: 'auto' }}
                  loading={sendingOtp}
                  disabled={resendCooldown > 0}
                  onClick={requestOtp}>
                  {resendCooldown > 0
                    ? tNow('comp.guiLaiSauS', { p0: resendCooldown })
                    : otpSent
                      ? tNow('comp.guiLaiOtp')
                      : tNow('comp.guiOtp')}
                </AppButton>
              </View>
              {errorField === 'otp' && (
                <Text style={styles.error}>{error}</Text>
              )}
            </View>
            <Text style={styles.note}>{tNow('comp.thanhToanMotLanBang')}</Text>
            <View style={styles.actions}>
              <AppButton type="primary" loading={isLoading} onClick={start}>
                {tNow('comp.taoMaQrThanhToan')}
              </AppButton>
              <AppButton disabled={isLoading} onClick={onClose}>
                {tNow('comp.huy')}
              </AppButton>
            </View>
          </View>
        ) : (
          <View style={styles.body}>
            <View style={styles.qrWrap}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={order.qrUrl}
                alt={tNow('comp.maQrChuyenKhoanNoi', {
                  p0: formatVnd(order.amount),
                  p1: order.transferContent,
                })}
                width={240}
                height={240}
                style={{ borderRadius: 12 }}
              />
            </View>
            <View style={styles.summary}>
              <View style={styles.row}>
                <Text style={styles.label}>{tNow('comp.nganHang')}</Text>
                <Text style={styles.value}>{order.bank.name}</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.label}>{tNow('comp.soTaiKhoan')}</Text>
                <Text selectable style={styles.value}>
                  {order.bank.accountNo}
                </Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.label}>{tNow('comp.chuTaiKhoan')}</Text>
                <Text style={styles.value}>{order.bank.accountName}</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.label}>{tNow('comp.soTien')}</Text>
                <Text style={styles.amount}>{formatVnd(order.amount)}</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.label}>{tNow('comp.noiDungBatBuoc')}</Text>
                <Text selectable style={styles.value}>
                  {order.transferContent}
                </Text>
              </View>
            </View>
            <View
              style={styles.waiting}
              {...({ role: 'status', 'aria-live': 'polite' } as object)}>
              <Text style={styles.value}>
                {tNow('comp.dangChoNhanTienTrang')}
              </Text>
              <Text style={styles.note}>
                {left > 0
                  ? tNow('comp.maCoHieuLucHien', { p0: mmss(left) })
                  : tNow('comp.daQuaThoiGianGoi')}
                {tNow('comp.nhoNhapDungSoTien')}
              </Text>
            </View>
            <AppButton onClick={onClose}>
              {tNow('comp.dongDonVanDuocGiu')}
            </AppButton>
          </View>
        )}
      </View>
    </Modal>
  );
};

export default PremiumCheckoutModal;
