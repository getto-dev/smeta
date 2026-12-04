import { cn } from 'cn';
import { Minus, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import {
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  useEffect,
  useId,
  useState,
} from 'react';
import { Badge as ShadcnBadge } from '@/components/ui/badge';
import { Button as ShadcnButton } from '@/components/ui/button';
import { Card as ShadcnCard } from '@/components/ui/card';
import { FieldDescription, FieldLabel, Field as ShadcnField } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import type { EstimateTotals } from '../domain/estimate';
import { formatMoney, type Kopecks, multiplyMoney } from '../domain/money';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type ButtonSize = 'md' | 'lg';

const BUTTON_VARIANT: Record<ButtonVariant, 'default' | 'outline' | 'ghost' | 'destructive'> = {
  primary: 'default',
  secondary: 'outline',
  ghost: 'ghost',
  danger: 'destructive',
};

const BUTTON_SIZE: Record<ButtonSize, string> = {
  md: 'h-12 min-h-12 px-4 text-[0.9375rem]',
  lg: 'h-[52px] min-h-[52px] px-5 text-base',
};

const BUTTON_LOOK: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-accent-ink hover:bg-accent/90',
  secondary: 'border-line-strong bg-raised text-ink hover:bg-sunken',
  ghost: 'text-muted hover:bg-sunken hover:text-ink',
  danger: 'border-line-strong bg-danger-soft text-danger hover:bg-danger-soft/80',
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
    <ShadcnButton
      type={type}
      variant={BUTTON_VARIANT[variant]}
      size="lg"
      className={cn(
        'rounded-control font-semibold shadow-none',
        BUTTON_SIZE[size],
        BUTTON_LOOK[variant],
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
    <ShadcnButton
      type={type}
      aria-label={label}
      variant="outline"
      size="icon"
      className={cn(
        'size-12 rounded-control border-line bg-raised text-muted shadow-none hover:bg-sunken hover:text-ink',
        className,
      )}
      {...props}
    >
      {children}
    </ShadcnButton>
  );
}

type BadgeTone = 'neutral' | 'accent' | 'success' | 'danger';

const BADGE_LOOK: Record<BadgeTone, string> = {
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
    <ShadcnBadge
      variant={tone === 'danger' ? 'destructive' : tone === 'neutral' ? 'secondary' : 'outline'}
      className={cn(
        'h-auto rounded-full px-2.5 py-1 text-[0.75rem] font-semibold',
        BADGE_LOOK[tone],
        className,
      )}
    >
      {children}
    </ShadcnBadge>
  );
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <ShadcnCard
      className={cn('gap-0 rounded-card border border-line bg-surface py-0 shadow-card ring-0', className)}
    >
      {children}
    </ShadcnCard>
  );
}

export function SectionLabel({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn('text-[0.8125rem] font-semibold text-muted', className)}>{children}</p>;
}

export function Field({
  label,
  hint,
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string }) {
  const id = useId();
  return (
    <ShadcnField className={cn('gap-1.5', className)}>
      <FieldLabel htmlFor={id} className="text-[0.8125rem] font-semibold text-ink">
        {label}
      </FieldLabel>
      <Input
        id={id}
        className="h-14 rounded-control border-line bg-raised px-3.5 text-base text-ink placeholder:text-subtle focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/25"
        {...props}
      />
      {hint ? (
        <FieldDescription className="text-[0.8125rem] leading-5 text-muted">{hint}</FieldDescription>
      ) : null}
    </ShadcnField>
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
      <Input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label="Поиск по каталогу"
        autoComplete="off"
        spellCheck={false}
        enterKeyHint="search"
        className="h-14 rounded-control border-line bg-raised pl-12 pr-12 text-base text-ink placeholder:text-subtle focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/25 [&::-webkit-search-cancel-button]:hidden"
      />
      {value ? (
        <IconButton
          label="Очистить поиск"
          onClick={() => onChange('')}
          className="absolute right-1.5 top-1/2 size-11 -translate-y-1/2 border-0 bg-transparent text-subtle"
        >
          <X className="h-5 w-5" />
        </IconButton>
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
    <ToggleGroup
      aria-label={label}
      value={[value]}
      onValueChange={(next) => {
        const selected = next[0];
        if (selected) onChange(selected as T);
      }}
      className="flex w-full gap-1 rounded-control border border-line bg-sunken p-1"
    >
      {options.map((option) => (
        <ToggleGroupItem
          key={option.value}
          value={option.value}
          aria-label={option.label}
          className="min-h-12 flex-1 rounded-[calc(var(--r-control)-4px)] px-3 text-[0.875rem] font-semibold text-muted aria-pressed:bg-raised aria-pressed:text-ink aria-pressed:shadow-card"
        >
          {option.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

export function QuantityStepper({
  value,
  onChange,
  min = 0.5,
  step = 1,
}: {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  step?: number;
}) {
  const next = (delta: number) => {
    const valueNext = Math.max(min, Math.round((value + delta) * 100) / 100);
    onChange(valueNext);
    setDraft(String(valueNext).replace('.', ','));
  };
  const [draft, setDraft] = useState(() => String(value).replace('.', ','));
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    if (!editing) setDraft(String(value).replace('.', ','));
  }, [editing, value]);

  const commit = () => {
    const parsed = Number(draft.replace(',', '.'));
    const valueNext =
      Number.isFinite(parsed) && parsed > 0 ? Math.max(min, Math.round(parsed * 100) / 100) : value;
    setDraft(String(valueNext).replace('.', ','));
    setEditing(false);
    if (valueNext !== value) onChange(valueNext);
  };

  return (
    <div className="inline-flex items-center rounded-control border border-line bg-raised focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/25">
      <ShadcnButton
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Уменьшить количество"
        title="Шаг 1"
        onClick={() => next(-step)}
        disabled={value <= min}
        className="h-12 w-12 rounded-l-control rounded-r-none text-muted hover:bg-sunken hover:text-ink"
      >
        <Minus className="h-5 w-5" />
      </ShadcnButton>
      <input
        type="text"
        inputMode="decimal"
        enterKeyHint="done"
        pattern="[0-9.,]*"
        autoComplete="off"
        spellCheck={false}
        maxLength={12}
        aria-label="Количество"
        value={draft}
        onFocus={(event) => {
          setEditing(true);
          event.currentTarget.select();
        }}
        onChange={(event) => {
          const nextDraft = event.target.value.replace(/[^\d.,]/g, '');
          setDraft(nextDraft);
          setEditing(true);
          const parsed = Number(nextDraft.replace(',', '.'));
          if (Number.isFinite(parsed) && parsed > 0) {
            const valueNext = Math.max(min, Math.round(parsed * 100) / 100);
            if (valueNext !== value) onChange(valueNext);
          }
        }}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault();
            commit();
            event.currentTarget.blur();
          } else if (event.key === 'Escape') {
            setDraft(String(value).replace('.', ','));
            setEditing(false);
            event.currentTarget.blur();
          }
        }}
        style={{ width: `${Math.max(2, draft.length)}ch` }}
        className="min-w-12 border-0 bg-transparent px-1 py-2 text-center font-mono text-base font-semibold tabular-nums text-ink outline-none focus:outline-none"
      />
      <ShadcnButton
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Увеличить количество"
        title="Шаг 1"
        onClick={() => next(step)}
        className="h-12 w-12 rounded-l-none rounded-r-control text-muted hover:bg-sunken hover:text-ink"
      >
        <Plus className="h-5 w-5" />
      </ShadcnButton>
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
    <Card className="p-4">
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
    </Card>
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
