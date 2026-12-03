import { StyleSheet } from '@styles';

export default StyleSheet.create({
  wrapper: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    // Dưới antd Modal (1000) để bảng nâng cấp/hộp thoại không bị khung nổi che.
    zIndex: 999,
  },
  fab: {
    backgroundColor: 'var(--color-vhu-primary)',
    padding: 16,
    borderRadius: 9999,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  fabText: {
    color: 'white',
    fontSize: 14,
  },
});
