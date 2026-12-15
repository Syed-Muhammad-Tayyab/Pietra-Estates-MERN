import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

const I = ({ children }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
export const Icon = {
  heart: ({ filled }) => <I><path d="M12 20s-7-4.4-9-9.2C1.6 7.4 3.8 4.5 7 4.5c2 0 3.4 1.1 5 3 1.6-1.9 3-3 5-3 3.2 0 5.4 2.9 4 6.3C19 15.6 12 20 12 20Z" fill={filled ? 'currentColor' : 'none'} /></I>,
  user: () => <I><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></I>,
  grid: () => <I><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></I>,
  down: () => <I><path d="M12 4v12m0 0-5-5m5 5 5-5M5 20h14" /></I>,
};

export function SaveButton({ residence }) {
  const { user, isSaved, toggleSave } = useAuth();
  const toast = useToast();
  const nav = useNavigate();
  const on = isSaved(residence._id);
  const click = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) return nav(`/login?next=${encodeURIComponent(`/residences/${residence.slug}`)}`);
    try {
      const saved = await toggleSave(residence._id);
      toast(saved ? `${residence.name} saved to your account` : `${residence.name} removed from saved`);
    } catch (err) {
      toast(err.message, { error: true });
    }
  };
  return (
    <button className={`icon-btn save${on ? ' on' : ''}`} onClick={click} aria-label={on ? 'Remove from saved' : 'Save residence'} title={on ? 'Saved' : 'Save'}>
      <Icon.heart filled={on} />
    </button>
  );
}
