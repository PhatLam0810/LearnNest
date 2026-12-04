// Chữ dùng chung nhiều nơi.
const vi = {
  language: 'Ngôn ngữ',
  hoursMinutes: '{{h}} giờ {{m}} phút',
  minutes: '{{m}} phút',
  seeAll: 'Xem tất cả',
  seeAllArrow: 'Xem tất cả →',
  loading: 'Đang tải...',
};

export const common: { vi: typeof vi; en: typeof vi } = {
  vi,
  en: {
    language: 'Language',
    hoursMinutes: '{{h}} h {{m}} min',
    minutes: '{{m}} min',
    seeAll: 'See all',
    seeAllArrow: 'See all →',
    loading: 'Loading...',
  },
};
