import { Link } from 'react-router-dom';
import ArrowRightIcon from '../../icons/ArrowRightIcon.jsx';
import './RoleChoiceButton.css';

export default function RoleChoiceButton({
  to,
  variant = 'primary',
  icon,
  title,
  subtitle,
}) {
  const className =
    variant === 'primary'
      ? 'role-choice role-choice-primary'
      : 'role-choice role-choice-secondary';

  return (
    <Link to={to} className={className}>
      <span className="role-choice-icon" aria-hidden="true">
        {icon}
      </span>
      <span className="role-choice-copy">
        <span className="role-choice-title">{title}</span>
        {subtitle ? <span className="role-choice-subtitle">{subtitle}</span> : null}
      </span>
      <span className="role-choice-arrow" aria-hidden="true">
        <ArrowRightIcon size={20} />
      </span>
    </Link>
  );
}
