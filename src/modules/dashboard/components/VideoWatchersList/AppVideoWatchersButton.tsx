// components/AppVideoWatchersButton.tsx
'use client';

import React from 'react';
import { Button, Tooltip } from 'antd';
import { EyeOutlined } from '@components/AppIcon';
import { tNow } from '@/i18n';

interface AppVideoWatchersButtonProps {
  subLessonId: string;
  subLessonTitle: string;
  disabled?: boolean;
  onClick?: (e?: any) => void;
}

const AppVideoWatchersButton: React.FC<AppVideoWatchersButtonProps> = ({
  subLessonId,
  subLessonTitle,
  disabled = false,
  onClick,
}) => {
  return (
    <Tooltip title={tNow('study.xemDanhSachNguoiDa')}>
      <Button
        type="text"
        icon={<EyeOutlined />}
        size="middle"
        aria-label={tNow('study.xemDanhSachNguoiDa')}
        onClick={onClick}
        disabled={disabled}
        style={{
          color: disabled
            ? 'var(--color-text-disabled)'
            : 'var(--color-vhu-primary)',
        }}
      />
    </Tooltip>
  );
};

export default AppVideoWatchersButton;
