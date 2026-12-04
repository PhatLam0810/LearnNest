import { AppIcon } from '@components/AppIcon';
import { Eye, EyeOff } from 'lucide';
import { Input, InputProps } from 'antd';
import type { TextAreaProps } from 'antd/es/input';
import React from 'react';
import styles from './styles';
import { lexend } from '@styles';

import { tNow } from '@/i18n';
type AppInputProps = InputProps & {
  type?: 'Group' | 'Search' | 'Password' | 'TextArea';
  // Chỉ có ý nghĩa khi type="TextArea" (Input.TextArea) - antd không gộp
  // field này vào InputProps chung.
  autoSize?: TextAreaProps['autoSize'];
};
const AppInput: React.FC<AppInputProps> = ({ type, ...props }) => {
  const InputType = (Input[type] || Input) as typeof Input;
  const passwordProps =
    type === 'Password'
      ? {
          iconRender: (visible: boolean) => (
            <button
              type="button"
              aria-label={
                visible ? tNow('ui.hidePassword') : tNow('ui.showPassword')
              }
              aria-pressed={visible}
              style={{
                background: 'none',
                border: 0,
                padding: 0,
                color: 'inherit',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              <AppIcon
                icon={visible ? Eye : EyeOff}
                size={18}
                color="#6b7280"
                hoverColor="var(--color-vhu-primary)"
              />
            </button>
          ),
        }
      : {};
  return (
    <InputType
      {...passwordProps}
      {...props}
      multiple
      style={Object.assign(
        {},
        styles.container,
        props.value ? styles.filled : {},
        props.style,
        { fontFamily: lexend.style.fontFamily }, // Thêm fontFamily vào đây
      )}
    />
  );
};

export default AppInput;
