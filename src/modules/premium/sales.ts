// Tạm ngừng thanh toán Premium: ẩn nút mua trên trang Premium. Mở lại bằng biến môi
// trường NEXT_PUBLIC_PREMIUM_SALES=on (BE cần PREMIUM_SALES=on).
export const PREMIUM_SALES_OPEN =
  process.env.NEXT_PUBLIC_PREMIUM_SALES === 'on';
