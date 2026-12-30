import AlertCircleIcon from '../../icons/AlertCircleIcon.jsx';
import CheckCircleIcon from '../../icons/CheckCircleIcon.jsx';
import ClockIcon from '../../icons/ClockIcon.jsx';
import './FeedbackAlert.css';

const VARIANT_CONFIG = {
  error: {
    className: 'feedback-alert feedback-alert-error',
    role: 'alert',
    ariaLive: 'assertive',
    Icon: AlertCircleIcon,
  },
  success: {
    className: 'feedback-alert feedback-alert-success',
    role: 'status',
    ariaLive: 'polite',
    Icon: CheckCircleIcon,
  },
  info: {
    className: 'feedback-alert feedback-alert-info',
    role: 'status',
    ariaLive: 'polite',
    Icon: ClockIcon,
  },
};

export default function FeedbackAlert({ variant = 'info', message }) {
  if (!message) {
    return null;
  }

  const { className, role, ariaLive, Icon } = VARIANT_CONFIG[variant] || VARIANT_CONFIG.info;

  return (
    <div className={className} role={role} aria-live={ariaLive}>
      <span className="feedback-alert-icon">
        <Icon size={18} />
      </span>
      <span>{message}</span>
    </div>
  );
}
