import LegalPage, { Li, P, Section } from '@components/LegalPage';

export const metadata = {
  title: 'Chính sách bảo vệ dữ liệu cá nhân',
  description:
    'Chính sách bảo vệ dữ liệu cá nhân của LearnNest: dữ liệu thu thập, mục đích, bên thứ ba nhận dữ liệu, quyền của bạn và cách liên hệ.',
};

// Bản dịch tiếng Anh để tham khảo; bản tiếng Việt bên dưới là bản gốc.
const EN = (
  <>
    <Section heading="1. Data we collect">
      <P>
        When you create an account and use LearnNest, we collect: full name,
        email, student ID, password (hashed - we never store passwords in plain
        text) and your avatar (if you upload one).
      </P>
      <P>
        While you study: lesson viewing history, quiz scores, submitted practice
        tasks, notes and bookmarks you create, and messages you send to the AI
        Advisor / AI Chatbox.
      </P>
      <P>
        When you buy Premium: the payer&apos;s name, amount, order code and
        transaction time. We <strong>do not</strong> collect or store your card
        number, banking password or any banking login details - the transfer
        happens directly in your banking app, and LearnNest only receives the
        transaction result (whether it happened and whether the amount is right)
        through the intermediary partner SePay.
      </P>
    </Section>

    <Section heading="2. Purposes of use">
      <Li>Create and maintain your account and authenticate sign-in.</Li>
      <Li>
        Run the learning features: track progress, grade work, suggest an AI
        study roadmap.
      </Li>
      <Li>Process Premium orders and confirm payments.</Li>
      <Li>
        Send transactional emails (purchase confirmation, plan expiry reminders,
        verification OTPs) and in-app notifications.
      </Li>
      <Li>Provide technical support when you contact us or send feedback.</Li>
      <Li>
        Statistics and service improvement (data is aggregated and not
        personally identifiable in reports).
      </Li>
    </Section>

    <Section heading="3. Sensitive data">
      <P>
        What you type into the AI Advisor / AI Chatbox may contain personal
        information you choose to share during the conversation. We treat this
        as data requiring careful handling: it is used only to answer your
        question, never for advertising, and never sold or shared with third
        parties other than being sent to the AI model provider (Section 4) to
        generate the answer.
      </P>
    </Section>

    <Section heading="4. Third parties receiving data (including transfers abroad)">
      <P>
        We share data with some partners to run the service, limited to what
        each purpose needs:
      </P>
      <Li>
        <strong>Google (Gemini AI)</strong> - receives your messages when you
        use the AI Advisor / AI Chatbox, to generate answers. Google&apos;s
        servers are located outside Vietnam.
      </Li>
      <Li>
        <strong>SePay</strong> - bank transaction reconciliation partner that
        confirms you transferred the right amount/reference for a Premium order.
      </Li>
      <Li>
        <strong>Brevo</strong> - transactional email platform (purchase
        confirmation, OTPs, plan expiry reminders).
      </Li>
      <Li>
        <strong>Server infrastructure and storage providers</strong> that run
        our website and database.
      </Li>
      <P>We never sell your personal data to anyone, in any form.</P>
    </Section>

    <Section heading="5. Retention period">
      <P>
        Account data and study history are kept for as long as you use the
        service. If you ask us to delete your account, we delete or anonymise
        your personal data within the time limits in Section 7, except data the
        law requires us to keep longer (for example payment transaction
        records).
      </P>
    </Section>

    <Section heading="6. Your consent">
      <P>
        By creating an account, you agree that LearnNest collects and processes
        data under this policy to provide the service you request. Consent to
        use the AI Advisor / AI Chatbox is separate - you can use every other
        LearnNest learning feature without using the AI.
      </P>
      <P>
        You may withdraw consent at any time by contacting us as in Section 9;
        withdrawing does not affect the lawfulness of processing carried out
        before.
      </P>
    </Section>

    <Section heading="7. Your rights">
      <P>
        Under the Personal Data Protection Law, you have the right to know,
        access, correct, delete, restrict or object to the processing of your
        personal data, and the right to complain. Contact us as in Section 9 to
        exercise these rights; we commit to:
      </P>
      <Li>Confirm receipt of your request: within 2 working days.</Li>
      <Li>View / correct / provide your data: within 10 days.</Li>
      <Li>
        Withdraw consent, restrict or object to processing: within 15 days.
      </Li>
      <Li>Delete data: within 20 days.</Li>
    </Section>

    <Section heading="8. Security">
      <P>
        Passwords are one-way hashed; no one at LearnNest (including
        administrators) can see your original password. The connection between
        your browser and our servers is encrypted (HTTPS). We restrict internal
        data access by role, so only the staff who need it can access user
        information to do their work.
      </P>
    </Section>

    <Section heading="9. Contact">
      <P>
        For any question or request about your personal data, please contact the
        IT Center - Van Hien University at <strong>info@vhu.edu.vn</strong> or
        hotline <strong>18001568</strong>.
      </P>
    </Section>
  </>
);

export default function PrivacyPolicyPage() {
  return (
    <LegalPage
      title="Chính sách bảo vệ dữ liệu cá nhân"
      updatedAt="03/11/2026"
      titleEn="Personal Data Protection Policy"
      en={EN}>
      <Section heading="1. Dữ liệu chúng tôi thu thập">
        <P>
          Khi bạn tạo tài khoản và sử dụng LearnNest, chúng tôi thu thập: họ
          tên, email, mã số sinh viên (MSSV), mật khẩu (được mã hóa, chúng tôi
          không bao giờ lưu mật khẩu dạng chữ thường), ảnh đại diện (nếu bạn tải
          lên).
        </P>
        <P>
          Trong quá trình học: lịch sử xem bài học, điểm trắc nghiệm, bài thực
          hành đã nộp, ghi chú và dấu trang bạn tạo, tin nhắn bạn gửi cho AI Tư
          Vấn / Chatbox AI.
        </P>
        <P>
          Khi mua gói Premium: họ tên người thanh toán, số tiền, mã đơn, thời
          điểm giao dịch. Chúng tôi <strong>không</strong> thu thập hay lưu số
          thẻ, mật khẩu ngân hàng hay bất kỳ thông tin đăng nhập ngân hàng nào
          của bạn - việc chuyển khoản diễn ra trực tiếp trên ứng dụng ngân hàng
          của bạn, LearnNest chỉ nhận lại kết quả giao dịch (đã xảy ra hay chưa,
          đúng số tiền hay không) qua đối tác trung gian SePay.
        </P>
      </Section>

      <Section heading="2. Mục đích sử dụng">
        <Li>Tạo và duy trì tài khoản, xác thực đăng nhập.</Li>
        <Li>
          Vận hành chức năng học tập: theo dõi tiến độ, chấm bài, gợi ý lộ trình
          học bằng AI.
        </Li>
        <Li>Xử lý đơn mua gói Premium và xác nhận thanh toán.</Li>
        <Li>
          Gửi email giao dịch (xác nhận mua hàng, nhắc hạn gói, OTP xác minh) và
          thông báo trong ứng dụng.
        </Li>
        <Li>Hỗ trợ kỹ thuật khi bạn liên hệ hoặc gửi phản hồi.</Li>
        <Li>
          Thống kê, cải thiện chất lượng dịch vụ (dữ liệu được tổng hợp, không
          định danh cá nhân khi báo cáo).
        </Li>
      </Section>

      <Section heading="3. Dữ liệu nhạy cảm">
        <P>
          Nội dung bạn gõ vào AI Tư Vấn / Chatbox AI có thể chứa thông tin cá
          nhân do chính bạn chủ động chia sẻ trong lúc trò chuyện. Chúng tôi xếp
          loại đây là dữ liệu cần xử lý cẩn trọng: chỉ dùng để trả lời câu hỏi
          của bạn, không dùng cho mục đích quảng cáo, không bán hay chia sẻ cho
          bên thứ ba ngoài việc gửi tới đối tác cung cấp mô hình AI (Mục 4) để
          sinh câu trả lời.
        </P>
      </Section>

      <Section heading="4. Bên thứ ba nhận dữ liệu (bao gồm chuyển dữ liệu ra nước ngoài)">
        <P>
          Chúng tôi chia sẻ dữ liệu với một số đối tác để vận hành dịch vụ, giới
          hạn trong phạm vi cần thiết cho từng mục đích:
        </P>
        <Li>
          <strong>Google (Gemini AI)</strong> - nhận nội dung tin nhắn khi bạn
          dùng AI Tư Vấn / Chatbox AI để sinh câu trả lời. Máy chủ của Google
          đặt ngoài lãnh thổ Việt Nam.
        </Li>
        <Li>
          <strong>SePay</strong> - đối tác đối soát giao dịch ngân hàng, xác
          nhận bạn đã chuyển khoản đúng số tiền/nội dung cho đơn Premium.
        </Li>
        <Li>
          <strong>Brevo</strong> - nền tảng gửi email giao dịch (xác nhận mua
          hàng, OTP, nhắc hạn gói).
        </Li>
        <Li>
          <strong>Nhà cung cấp hạ tầng máy chủ và lưu trữ</strong> vận hành
          website và cơ sở dữ liệu của chúng tôi.
        </Li>
        <P>
          Chúng tôi không bán dữ liệu cá nhân của bạn cho bất kỳ ai, dưới bất kỳ
          hình thức nào.
        </P>
      </Section>

      <Section heading="5. Thời gian lưu trữ">
        <P>
          Dữ liệu tài khoản và lịch sử học được lưu trong suốt thời gian bạn còn
          sử dụng dịch vụ. Nếu bạn yêu cầu xóa tài khoản, chúng tôi xóa hoặc ẩn
          danh dữ liệu cá nhân trong thời hạn nêu ở Mục 7, trừ dữ liệu pháp luật
          yêu cầu phải lưu lâu hơn (ví dụ hồ sơ giao dịch thanh toán).
        </P>
      </Section>

      <Section heading="6. Sự đồng ý của bạn">
        <P>
          Bằng việc tạo tài khoản, bạn đồng ý để LearnNest thu thập và xử lý dữ
          liệu theo chính sách này nhằm cung cấp dịch vụ bạn yêu cầu. Việc đồng
          ý sử dụng AI Tư Vấn / Chatbox AI là riêng biệt - bạn có thể dùng đầy
          đủ các tính năng học tập khác của LearnNest mà không cần dùng tới AI.
        </P>
        <P>
          Bạn có thể rút lại sự đồng ý bất cứ lúc nào bằng cách liên hệ theo Mục
          9; việc rút đồng ý không ảnh hưởng tới tính hợp pháp của việc xử lý đã
          thực hiện trước đó.
        </P>
      </Section>

      <Section heading="7. Quyền của bạn">
        <P>
          Theo Luật Bảo vệ dữ liệu cá nhân, bạn có quyền được biết, xem, chỉnh
          sửa, xóa, hạn chế hoặc phản đối việc xử lý dữ liệu cá nhân của mình,
          và quyền khiếu nại. Liên hệ chúng tôi theo Mục 9 để thực hiện các
          quyền này; chúng tôi cam kết:
        </P>
        <Li>Xác nhận đã nhận yêu cầu của bạn: trong 2 ngày làm việc.</Li>
        <Li>Xem / chỉnh sửa / cung cấp lại dữ liệu cho bạn: trong 10 ngày.</Li>
        <Li>Rút đồng ý, hạn chế hoặc phản đối xử lý: trong 15 ngày.</Li>
        <Li>Xóa dữ liệu: trong 20 ngày.</Li>
      </Section>

      <Section heading="8. Bảo mật">
        <P>
          Mật khẩu được mã hóa một chiều, không ai ở LearnNest (kể cả quản trị
          viên) xem được mật khẩu gốc của bạn. Kết nối giữa trình duyệt và máy
          chủ được mã hóa (HTTPS). Chúng tôi giới hạn quyền truy cập dữ liệu nội
          bộ theo vai trò, chỉ nhân sự cần thiết mới truy cập được thông tin
          người dùng để xử lý công việc.
        </P>
      </Section>

      <Section heading="9. Liên hệ">
        <P>
          Mọi câu hỏi hoặc yêu cầu liên quan tới dữ liệu cá nhân của bạn, vui
          lòng liên hệ Trung Tâm Tin Học - Đại Học Văn Hiến qua email{' '}
          <strong>info@vhu.edu.vn</strong> hoặc hotline{' '}
          <strong>18001568</strong>.
        </P>
      </Section>
    </LegalPage>
  );
}
