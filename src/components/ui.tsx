import { useEffect, useRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { ArrowLeft, ChevronRight, type LucideIcon } from 'lucide-react';
import { Link } from 'react-router';
import { cx } from './format';
import css from './ui.module.scss';

type Variant = 'primary' | 'secondary' | 'quiet' | 'danger';
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  wide?: boolean;
  icon?: LucideIcon;
  'data-next'?: boolean;
}

export function Button({ variant = 'primary', wide, icon: Icon, className, children, ...rest }: ButtonProps) {
  return (
    <button type="button" className={cx(css.button, css[variant], wide && css.wide, className)} {...rest}>
      {Icon && <Icon size={20} aria-hidden />}
      {children}
    </button>
  );
}

export function IconButton({
  label,
  icon: Icon,
  ...rest
}: { label: string; icon: LucideIcon } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" className={css.iconButton} aria-label={label} title={label} {...rest}>
      <Icon size={22} aria-hidden />
    </button>
  );
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cx(css.card, className)}>{children}</div>;
}

/** Карточка-список: строки разделены тонкими линиями. */
export function ListCard({ children }: { children: ReactNode }) {
  return <div className={cx(css.card, css.list)}>{children}</div>;
}

export function PageHeader({ title, back, lead }: { title: string; back?: string; lead?: string }) {
  return (
    <>
      <header className={css.header}>
        {back && (
          <Link to={back} className={css.iconButton} aria-label="Назад">
            <ArrowLeft size={22} aria-hidden />
          </Link>
        )}
        <h1>{title}</h1>
      </header>
      {lead && <p className={css.lead}>{lead}</p>}
    </>
  );
}

export const PageStack = ({ children }: { children: ReactNode }) => (
  <div className={css.pageStack}>{children}</div>
);

export function Row({
  title,
  text,
  to,
  icon: Icon,
  aside,
  onClick,
}: {
  title: string;
  text?: string;
  to?: string;
  onClick?: () => void;
  icon?: LucideIcon;
  aside?: ReactNode;
}) {
  const body = (
    <>
      {Icon && <Icon size={22} aria-hidden />}
      <span className={css.rowText}>
        <strong>{title}</strong>
        {text && <span>{text}</span>}
      </span>
      {aside}
      {(to || onClick) && <ChevronRight size={20} aria-hidden />}
    </>
  );
  if (onClick) {
    return (
      <button type="button" className={css.row} onClick={onClick}>
        {body}
      </button>
    );
  }
  return to ? (
    <Link to={to} className={css.row}>
      {body}
    </Link>
  ) : (
    <div className={css.row}>{body}</div>
  );
}

export function ProgressBar({ share, label }: { share: number; label: string }) {
  const value = Math.round(share * 100);
  return (
    <div className={css.bar} role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <span style={{ width: `${value}%` }} />
    </div>
  );
}

export function Segmented<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className={css.segmented} role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Пройденные уровни упражнения: пять делений. */
export function LevelPips({ passed, level }: { passed: number; level: number }) {
  return (
    <span className={css.pips} role="img" aria-label={`Уровень ${level} из 5, пройдено ${passed}`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <i key={n} className={n <= passed ? css.pipDone : n === level ? css.pipNow : undefined} />
      ))}
    </span>
  );
}

export function Steps({ items }: { items: readonly string[] }) {
  return (
    <ol className={css.steps}>
      {items.map((step, i) => (
        <li key={i}>
          <span>{step}</span>
        </li>
      ))}
    </ol>
  );
}

/** Окно поверх страницы. Закрытие по Esc и фокус внутри обеспечивает сам браузер. */
export function Dialog({
  title,
  onClose,
  children,
  actions,
}: {
  title: string;
  onClose: () => void;
  children?: ReactNode;
  actions: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={css.dialog}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <h2>{title}</h2>
      {children}
      <div className={css.dialogActions}>{actions}</div>
    </dialog>
  );
}
