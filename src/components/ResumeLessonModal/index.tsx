import React from 'react';
import { Modal, Button } from 'antd';
import {
  InfoCircleOutlined,
  ReloadOutlined,
  PlayCircleOutlined,
} from '@components/AppIcon';
import './styles.scss';

import { tNow } from '@/i18n';
const ResumeLessonModal = ({ open, resumeInfo, onRestart, onResume }) => {
  return (
    <Modal
      open={open}
      width={420}
      centered
      closable={false}
      maskClosable={false}
      title={
        <div className="resume-modal-title">
          <InfoCircleOutlined />
          <span>{tNow('ui.resumeTitle')}</span>
        </div>
      }
      footer={
        <div className="resume-modal-footer">
          <Button
            icon={<ReloadOutlined />}
            className="resume-modal-btn"
            onClick={onRestart}>
            {tNow('ui.restart')}
          </Button>
          <Button
            type="primary"
            icon={<PlayCircleOutlined />}
            className="resume-modal-btn"
            onClick={onResume}>
            {tNow('ui.resume')}
          </Button>
        </div>
      }>
      {resumeInfo && (
        <div className="resume-modal-body">
          {tNow('ui.stoppedAt')}{' '}
          <span className="resume-modal-time-tag">
            <PlayCircleOutlined />
            {Math.floor(resumeInfo.lastPosition / 60) > 0
              ? tNow('ui.minSec', {
                  m: Math.floor(resumeInfo.lastPosition / 60),
                  s: Math.floor(resumeInfo.lastPosition % 60),
                })
              : tNow('ui.sec', { s: Math.floor(resumeInfo.lastPosition % 60) })}
          </span>
        </div>
      )}
    </Modal>
  );
};

export default ResumeLessonModal;
