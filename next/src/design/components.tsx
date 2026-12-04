import { Minus, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, useId } from 'react';
import type { EstimateTotals } from '../domain/estimate';
import { formatMoney, type Kopecks, multiplyMoney } from '../domain/money';

const cx = (...values: Array<string | false | null | undefined>): string => values.filter(Boolean).join(' ');

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type ButtonSize = 'md' | 'lg';

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-accent-ink hover:brightness-105 active:brightness-95',
  secondary: 'border border-line-strong bg-raised text-ink hover:bg-sunken',
  ghost: 'text-muted hover:bg-sunken hover:text-ink',
  danger: 'border border-line-strong bg-danger-soft text-danger hover:brightness-105',
};

const BUTTON_SIZES: Record<ButtonSize, string> = {
  md: 'min-h-12 px-4 text-[0.9375rem]',
  lg: 'min-h-[52px] px-5 text-base',
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cx(
        'inline-flex shrink-0 items-center justify-center gap-2 rounded-control font-semibold transition duration-150 disabled:cursor-not-allowed disabled:opacity-50',
        BUTTON_SIZES[size],
        BUTTON_VARIANTS[variant],
        className,
      )}
      {...props}
    />
  );
}

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
}

export function IconButton({ label, className, type = 'button', children, ...props }: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      className={cx(
        'inline-grid h-12 w-12 shrink-0 place-items-center rounded-control border border-line bg-raised text-muted transition hover:bg-sunken hover:text-ink disabled:opacity-50',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

type BadgeTone = 'neutral' | 'accent' | 'success' | 'danger';

const BADGE_TONES: Record<BadgeTone, string> = {
  neutral: 'border-line bg-sunken text-muted',
  accent: 'border-accent/30 bg-accent-soft text-accent-strong',
  success: 'border-success/30 bg-success-soft text-success',
  danger: 'border-danger/30 bg-danger-soft text-danger',
};

export function Badge({
  tone = 'neutral',
  className,
  children,
}: {
  tone?: BadgeTone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.75rem] font-semibold',
        BADGE_TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <section className={cx('rounded-card border border-line bg-surface shadow-card', className)}>
      {children}
    </section>
  );
}

export function SectionLabel({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cx('text-[0.8125rem] font-semibold text-muted', className)}>{children}</p>;
}

export function Field({
  label,
  hint,
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string }) {
  const id = useId();
  return (
    <label htmlFor={id} className={cx('block', className)}>
      <span className="mb-1.5 block text-[0.8125rem] font-semibold text-ink">{label}</span>
      <input
        id={id}
        className="h-14 w-full rounded-control border border-line bg-raised px-3.5 text-base text-ink placeholder:text-subtle focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25"
        {...props}
      />
      {hint ? <span className="mt-1.5 block text-[0.8125rem] leading-5 text-muted">{hint}</span> : null}
    </label>
  );
}

export function SearchField({
  value,
  onChange,
  placeholder = 'Поиск по названию или синонимам',
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="relative">
      <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-subtle" />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label="Поиск по каталогу"
        autoComplete="off"
        spellCheck={false}
        enterKeyHint="search"
        className="h-14 w-full rounded-control border border-line bg-raised pl-12 pr-12 text-base text-ink placeholder:text-subtle focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25 [&::-webkit-search-cancel-button]:hidden"
      />
      {value ? (
        <button
          type="button"
          aria-label="Очистить поиск"
          onClick={() => onChange('')}
          className="absolute right-1.5 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full text-subtle transition hover:bg-sunken hover:text-ink"
        >
          <X className="h-5 w-5" />
        </button>
      ) : null}
    </div>
  );
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: ReadonlyArray<{ value: T; label: string }>;
  value: T;
  onChange: (value: T) => void;
  label: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className="grid gap-1 rounded-control border border-line bg-sunken p-1"
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(option.value)}
            className={cx(
              'min-h-12 rounded-[calc(var(--r-control)-4px)] px-3 text-[0.875rem] font-semibold transition',
              active ? 'bg-raised text-ink shadow-card' : 'text-muted hover:text-ink',
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export function QuantityStepper({
  value,
  onChange,
  min = 0.5,
  step = 0.5,
}: {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  step?: number;
}) {
  const next = (delta: number) => onChange(Math.max(min, Math.round((value + delta) * 100) / 100));
  return (
    <div className="inline-flex items-center rounded-control border border-line bg-raised">
      <button
        type="button"
        aria-label="Уменьшить количество"
        onClick={() => next(-step)}
        disabled={value <= min}
        className="grid h-12 w-12 place-items-center rounded-l-control text-muted transition hover:bg-sunken hover:text-ink disabled:opacity-40"
      >
        <Minus className="h-5 w-5" />
      </button>
      <span className="min-w-12 whitespace-nowrap px-2 text-center font-mono text-[0.9375rem] font-semibold tabular-nums text-ink">
        {String(value).replace('.', ',')}
      </span>
      <button
        type="button"
        aria-label="Увеличить количество"
        onClick={() => next(step)}
        className="grid h-12 w-12 place-items-center rounded-r-control text-muted transition hover:bg-sunken hover:text-ink"
      >
        <Plus className="h-5 w-5" />
      </button>
    </div>
  );
}

export function CatalogRow({
  name,
  description,
  price,
  unit,
  tag,
  onAdd,
}: {
  name: string;
  description?: string | undefined;
  price: Kopecks;
  unit: string;
  tag?: string | undefined;
  onAdd?: () => void;
}) {
  return (
    <article className="rounded-card border border-line bg-surface p-4 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          {tag ? <Badge tone="accent">{tag}</Badge> : null}
          <h3 className="mt-1.5 text-[1rem] font-semibold leading-6 tracking-[-0.01em] text-ink">{name}</h3>
          {description ? (
            <p className="mt-1 max-w-[38rem] text-[0.875rem] leading-6 text-muted">{description}</p>
          ) : null}
        </div>
        <div className="shrink-0 text-right">
          <div className="font-mono text-[1.0625rem] font-semibold tabular-nums text-ink">
            {formatMoney(price)}
          </div>
          <div className="text-[0.8125rem] text-subtle">за {unit}</div>
        </div>
      </div>
      <div className="mt-3 flex justify-end">
        <Button variant="secondary" className="min-h-12 px-4 text-sm" onClick={onAdd}>
          <Plus className="h-5 w-5" />В смету
        </Button>
      </div>
    </article>
  );
}

export function EstimateRow({
  name,
  price,
  quantity,
  unit,
  onChangeQuantity,
  onRemove,
  onEdit,
}: {
  name: string;
  price: Kopecks;
  quantity: number;
  unit: string;
  onChangeQuantity?: (value: number) => void;
  onRemove?: () => void;
  onEdit?: () => void;
}) {
  const total = multiplyMoney(price, quantity);
  return (
    <div className="border-b border-line py-3.5 last:border-b-0">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="line-clamp-3 text-[0.9375rem] font-semibold leading-6 text-ink" title={name}>
            {name}
          </p>
          <p className="mt-1 font-mono text-[0.8125rem] tabular-nums text-subtle">
            {formatMoney(price)} × {String(quantity).replace('.', ',')} {unit}
          </p>
        </div>
        <p className="shrink-0 font-mono text-[1rem] font-semibold tabular-nums text-ink">
          {formatMoney(total)}
        </p>
      </div>
      <div className="mt-2 flex items-center justify-between gap-2">
        <QuantityStepper value={quantity} onChange={(value) => onChangeQuantity?.(value)} />
        <div className="flex items-center gap-2">
          {onEdit ? (
            <IconButton label={`Изменить ${name}`} onClick={onEdit}>
              <Pencil className="h-5 w-5" />
            </IconButton>
          ) : null}
          <IconButton label={`Удалить ${name}`} onClick={onRemove}>
            <Trash2 className="h-5 w-5" />
          </IconButton>
        </div>
      </div>
    </div>
  );
}

export function TotalsCard({ totals }: { totals: EstimateTotals }) {
  return (
    <Card className="shrink-0 overflow-hidden">
      <div className="border-b border-dashed border-line px-5 py-5">
        <SectionLabel>Итого к оплате</SectionLabel>
        <p className="mt-1.5 font-mono text-[2.25rem] font-semibold leading-none tracking-[-0.03em] tabular-nums text-ink">
          {formatMoney(totals.total)}
        </p>
      </div>
      <dl className="space-y-2.5 px-5 py-5 text-[0.9375rem]">
        <div className="flex items-center justify-between gap-3">
          <dt className="text-muted">Работы</dt>
          <dd className="font-mono tabular-nums text-ink">{formatMoney(totals.works)}</dd>
        </div>
        <div className="flex items-center justify-between gap-3">
          <dt className="text-muted">Материалы</dt>
          <dd className="font-mono tabular-nums text-ink">{formatMoney(totals.materials)}</dd>
        </div>
        <div className="flex items-center justify-between gap-3">
          <dt className="text-muted">Скидка {String(totals.discountPercent).replace('.', ',')}%</dt>
          <dd className="font-mono tabular-nums text-accent-strong">
            {totals.discount > 0 ? '−' : ''}
            {formatMoney(totals.discount)}
          </dd>
        </div>
      </dl>
    </Card>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center rounded-card border border-dashed border-line-strong bg-surface/60 px-6 py-10 text-center">
      <div className="grid h-14 w-14 place-items-center rounded-full bg-sunken text-subtle">{icon}</div>
      <p className="mt-3 text-base font-semibold text-ink">{title}</p>
      <p className="mt-1.5 max-w-sm text-[0.875rem] leading-6 text-muted">{description}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
