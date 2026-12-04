import LegalPage, { Li, P, Section } from '@components/LegalPage';

export const metadata = {
  title: 'Chính sách đổi trả / hoàn tiền',
  description:
    'Chính sách đổi trả và hoàn tiền cho gói Premium LearnNest: nguyên tắc chung, các trường hợp được xử lý và cách khiếu nại.',
};

// Bản dịch tiếng Anh để tham khảo; bản tiếng Việt bên dưới là bản gốc.
const EN = (
  <>
    <Section heading="1. General principle">
      <P>
        Premium is a digital service that is activated and usable right after a
        successful payment. A successfully paid Premium order is therefore
        final, and LearnNest <strong>does not refund</strong> for a change of
        mind or no longer needing the service. This is shown clearly right
        before you confirm the purchase, at the step that creates the payment QR
        code.
      </P>
    </Section>

    <Section heading="2. Cases we handle or refund">
      <P>We refund or fix the problem in the following cases:</P>
      <Li>
        <strong>System error</strong>: you transferred the right amount with the
        right reference, but your account did not get Premium because of a
        LearnNest technical error - we grant access manually, or refund if
        access cannot be granted.
      </Li>
      <Li>
        <strong>Wrong amount</strong>: if you transfer too little, the order
        stays pending and no access is granted; if you transfer too much, we
        refund the difference after verification.
      </Li>
      <Li>
        <strong>Duplicate charge</strong>: if a technical error charges you
        twice for the same plan, we refund the extra charge.
      </Li>
    </Section>

    <Section heading="3. Unpaid orders">
      <P>
        A transfer order you created but did not pay creates no obligation. You
        can cancel a pending order yourself under &quot;Order awaiting
        payment&quot; on your Profile page and create a new one right away (no
        need to wait for the old one to expire).
      </P>
    </Section>

    <Section heading="4. How to file a complaint">
      <P>
        If one of the cases in Section 2 applies, please contact the IT Center -
        Van Hien University at info@vhu.edu.vn or hotline 18001568 with: the
        order code (shown on your Transaction history page), the amount, the
        transfer time and a photo of the receipt if you have one.
      </P>
      <P>
        We confirm receipt of your complaint within 2 working days and reply
        with the outcome within 10 working days of receiving complete
        information.
      </P>
    </Section>
  </>
);

export default function RefundPolicyPage() {
  return (
    <LegalPage
      title="Chính sách đổi trả / hoàn tiền"
      updatedAt="03/11/2026"
      titleEn="Refund Policy"
      en={EN}>
      <Section heading="1. Nguyên tắc chung">
        <P>
          Gói Premium là dịch vụ số, được kích hoạt và sử dụng được ngay sau khi
          thanh toán thành công. Do đó, đơn Premium đã thanh toán thành công là
          giao dịch chốt, LearnNest <strong>không hoàn tiền</strong> vì lý do
          đổi ý hoặc không còn nhu cầu sử dụng. Thông tin này được hiển thị rõ
          ngay trước khi bạn xác nhận mua, ở bước tạo mã QR thanh toán.
        </P>
      </Section>

      <Section heading="2. Các trường hợp được xử lý/hoàn tiền">
        <P>
          Chúng tôi xử lý hoàn tiền hoặc khắc phục trong các trường hợp sau:
        </P>
        <Li>
          <strong>Lỗi hệ thống</strong>: bạn đã chuyển khoản đúng số tiền, đúng
          nội dung nhưng tài khoản không được cấp quyền Premium do lỗi kỹ thuật
          của LearnNest - chúng tôi cấp quyền thủ công hoặc hoàn tiền nếu không
          thể cấp quyền.
        </Li>
        <Li>
          <strong>Chuyển sai số tiền</strong>: nếu bạn chuyển thiếu, hệ thống
          giữ đơn ở trạng thái chờ và không cấp quyền; nếu bạn chuyển thừa,
          chúng tôi hoàn lại phần chênh lệch sau khi xác minh.
        </Li>
        <Li>
          <strong>Thu phí trùng</strong>: nếu do lỗi kỹ thuật khiến bạn bị trừ
          tiền hai lần cho cùng một gói, chúng tôi hoàn lại khoản thu thừa.
        </Li>
      </Section>

      <Section heading="3. Đơn chưa thanh toán">
        <P>
          Đơn chuyển khoản tạo ra nhưng bạn chưa chuyển tiền không phát sinh
          nghĩa vụ gì. Bạn có thể tự hủy đơn đang chờ thanh toán ngay tại mục
          "Đơn chờ thanh toán" trong trang Hồ sơ, để tạo đơn mới ngay (không cần
          đợi đơn cũ hết hạn).
        </P>
      </Section>

      <Section heading="4. Cách gửi khiếu nại">
        <P>
          Nếu rơi vào một trong các trường hợp ở Mục 2, vui lòng liên hệ Trung
          Tâm Tin Học - Đại Học Văn Hiến qua email info@vhu.edu.vn hoặc hotline
          18001568, kèm theo: mã đơn (hiển thị trong trang Lịch sử giao dịch),
          số tiền, thời điểm chuyển khoản và ảnh chụp biên lai nếu có.
        </P>
        <P>
          Chúng tôi xác nhận đã nhận khiếu nại trong vòng 2 ngày làm việc, và
          phản hồi kết quả xử lý trong vòng 10 ngày làm việc kể từ khi nhận đủ
          thông tin.
        </P>
      </Section>
    </LegalPage>
  );
}
