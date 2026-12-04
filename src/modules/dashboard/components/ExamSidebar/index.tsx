'use client';
import React, { useState } from 'react';
import { Text, View } from 'react-native-web';
import AppButton from '@components/AppButton';
import { asButton } from '@/utils/asButton';
import styles from './styles';
import { tNow } from '@/i18n';

export type ExamItemState =
  'idle' | 'answered' | 'current' | 'correct' | 'wrong';

const ITEM_STYLE = {
  idle: null,
  answered: styles.itemAnswered,
  current: styles.itemCurrent,
  correct: styles.itemCorrect,
  wrong: styles.itemWrong,
} as const;

interface Props {
  timerLabel: string;
  timerText: string;
  warn?: boolean;
  items: ExamItemState[];
  answeredCount: number;
  onJump: (index: number) => void;
  // Bỏ trống = đã nộp, ẩn nút.
  onSubmit?: () => void;
  submitting?: boolean;
  // Màn hẹp: gọn 1 hàng (đồng hồ + NỘP BÀI), lưới số câu ẩn tới khi bấm mở.
  compact?: boolean;
  // Nút thêm cạnh NỘP BÀI ở chế độ gọn (vd. Bài đọc trước / Tiếp tục).
  actions?: React.ReactNode;
}

// Khung bên phải kiểu phòng thi: đồng hồ + NỘP BÀI + lưới số câu (bấm để nhảy).
const ExamSidebar: React.FC<Props> = ({
  timerLabel,
  timerText,
  warn,
  items,
  answeredCount,
  onJump,
  onSubmit,
  submitting,
  compact,
  actions,
}) => {
  const [gridOpen, setGridOpen] = useState(!compact);
  return (
    <View style={styles.card}>
      <View style={compact ? styles.compactRow : null}>
        <View>
          <Text style={styles.label}>{timerLabel}</Text>
          <Text
            role="timer"
            style={{ ...styles.time, ...(warn ? styles.timeWarn : null) }}>
            {timerText}
          </Text>
        </View>
        {compact ? (
          <View style={styles.compactActions}>
            {actions}
            {onSubmit ? (
              <AppButton
                type="primary"
                style={styles.submitCompact}
                loading={submitting}
                onClick={onSubmit}>
                {tNow('study.nopBai3')}
              </AppButton>
            ) : null}
          </View>
        ) : null}
      </View>
      {onSubmit && !compact ? (
        <AppButton
          type="primary"
          style={styles.submit}
          loading={submitting}
          onClick={onSubmit}>
          {tNow('study.nopBai3')}
        </AppButton>
      ) : null}
      {compact ? (
        <View
          {...asButton(
            () => setGridOpen(o => !o),
            tNow('study.danhSachCauHoi'),
          )}
          {...({ 'aria-expanded': gridOpen } as object)}
          style={styles.toggle}>
          <Text style={styles.toggleText}>
            {tNow('study.daLamCauDanhSach', {
              p0: answeredCount,
              p1: items.length,
              p2: gridOpen ? tNow('study.hide') : tNow('study.show'),
              p3: gridOpen ? '▴' : '▾',
            })}
          </Text>
        </View>
      ) : (
        <Text style={styles.hint}>
          {tNow('study.daLam')} {answeredCount}/{items.length}{' '}
          {tNow('study.cauBamSoDeNhay')}
        </Text>
      )}
      {gridOpen ? (
        <View
          style={{ ...styles.grid, ...(compact ? styles.gridCompact : null) }}>
          {items.map((state, i) => (
            <View
              key={i}
              {...asButton(() => onJump(i), tNow('study.cau3', { p0: i + 1 }))}
              style={{ ...styles.item, ...ITEM_STYLE[state] }}>
              <Text
                style={{
                  ...styles.itemText,
                  ...(state === 'answered' ? styles.itemTextAnswered : null),
                }}>
                {i + 1}
              </Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
};

export default ExamSidebar;
