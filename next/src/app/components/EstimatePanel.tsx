import { FileText, MoreHorizontal, Pencil, RotateCcw, Trash2 } from 'lucide-react';
import { useState } from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  EstimateRow,
  Field,
  QuantityStepper,
  SectionLabel,
  Sheet,
} from '../../design';
import type { Estimate, EstimateLine, EstimateTotals } from '../../domain/estimate';
import { formatMoney, rubles } from '../../domain/money';
import { getEstimateNumber } from '../../domain/number';
import type { EstimateDetails, SaveStatus } from '../estimateStore';

const SAVE_LABEL: Record<SaveStatus, string> = {
  idle: 'черновик',
  saving: 'сохраняется…',
  saved: 'сохранено',
  error: 'ошибка сохранения',
};

const SAVE_TONE: Record<SaveStatus, 'neutral' | 'accent' | 'success' | 'danger'> = {
  idle: 'neutral',
  saving: 'accent',
  saved: 'success',
  error: 'danger',
};

const formatDate = (value: string): string =>
  /^\d{4}-\d{2}-\d{2}$/.test(value) ? value.split('-').reverse().join('.') : value;

interface EstimatePanelProps {
  estimate: Estimate;
  totals: EstimateTotals;
  saveStatus: SaveStatus;
  lastRemoved: boolean;
  onQuantity: (lineId: string, quantity: number) => void;
  onPrice: (lineId: string, priceKopecks: number) => void;
  onRemove: (lineId: string) => void;
  onUndo: () => void;
  onDiscount: (percent: number) => void;
  onDetails: (patch: EstimateDetails) => void;
  onClear: () => void;
  onGoCatalog: () => void;
  onPdf: () => void;
  pdfBusy: boolean;
  pdfError: string | null;
}

export function EstimatePanel({
  estimate,
  totals,
  saveStatus,
  lastRemoved,
  onQuantity,
  onPrice,
  onRemove,
  onUndo,
  onDiscount,
  onDetails,
  onClear,
  onGoCatalog,
  onPdf,
  pdfBusy,
  pdfError,
}: EstimatePanelProps) {
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [editing, setEditing] = useState<EstimateLine | null>(null);
  const [editPrice, setEditPrice] = useState('');
  const [editQuantity, setEditQuantity] = useState(1);
  const [editError, setEditError] = useState<string | null>(null);
  const [clearOpen, setClearOpen] = useState(false);

  const openEditor = (line: EstimateLine) => {
    setEditing(line);
    setEditPrice((line.price / 100).toFixed(2).replace('.', ','));
    setEditQuantity(line.quantity);
    setEditError(null);
  };

  const saveEditor = () => {
    if (!editing) return;
    const amount = Number(editPrice.replace(/\s/g, '').replace(',', '.'));
    if (!Number.isFinite(amount) || amount < 0) {
      setEditError('Укажите цену числом.');
      return;
    }
    try {
      onPrice(editing.id, rubles(amount));
      onQuantity(editing.id, editQuantity);
      setEditing(null);
    } catch {
      setEditError('Не удалось изменить позицию.');
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        <div className="flex flex-col gap-3">
          <Card className="shrink-0 px-3 py-2">
            <div className="flex items-center gap-2">
              <div className="min-w-0 flex-1">
                <p className="truncate text-[0.8125rem] font-semibold text-ink">
                  № {getEstimateNumber(estimate)} · {estimate.customer || 'заказчик не указан'}
                </p>
                <p className="text-[0.6875rem] text-subtle">{formatDate(estimate.date)}</p>
              </div>
              <Badge tone={SAVE_TONE[saveStatus]}>{SAVE_LABEL[saveStatus]}</Badge>
              <Button
                variant="secondary"
                className="min-h-10 px-2.5 text-[0.75rem]"
                onClick={() => setDetailsOpen(true)}
              >
                <Pencil className="h-4 w-4" />
                Реквизиты
              </Button>
              <Button
                variant="ghost"
                aria-label="Действия со сметой"
                className="size-11 shrink-0 px-0"
                disabled={!estimate.items.length}
                onClick={() => setClearOpen(true)}
              >
                <MoreHorizontal className="h-5 w-5" />
              </Button>
            </div>
          </Card>

          <Card className="shrink-0 p-3">
            <div className="min-w-0">
              <SectionLabel>Итого к оплате</SectionLabel>
              <p className="mt-1 max-w-full break-words font-mono text-[clamp(1.25rem,7vw,1.875rem)] font-semibold leading-none tracking-[-0.03em] tabular-nums text-ink">
                {formatMoney(totals.total)}
              </p>
            </div>
            <dl className="mt-3 space-y-1.5 border-t border-line pt-3 text-[0.75rem] leading-5">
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

          <Card className="shrink-0 px-4 py-2">
            {estimate.items.length === 0 ? (
              <div className="py-4">
                <EmptyState
                  icon={<FileText className="h-5 w-5" />}
                  title="Смета пока пуста"
                  description="Добавьте позиции из каталога или свою позицию. Всё сохраняется автоматически на устройстве."
                  action={<Button onClick={onGoCatalog}>Открыть каталог</Button>}
                />
              </div>
            ) : (
              estimate.items.map((line) => (
                <EstimateRow
                  key={line.id}
                  name={line.name}
                  price={line.price}
                  quantity={line.quantity}
                  unit={line.unit ?? 'шт'}
                  onChangeQuantity={(quantity) => onQuantity(line.id, quantity)}
                  onRemove={() => onRemove(line.id)}
                  onEdit={() => openEditor(line)}
                />
              ))
            )}
          </Card>

          <Card className="shrink-0 p-4">
            <div className="flex items-center justify-between gap-3">
              <SectionLabel>Скидка на работы</SectionLabel>
              <span className="font-mono text-[0.9375rem] font-semibold tabular-nums text-ink">
                {String(totals.discountPercent).replace('.', ',')}%
              </span>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <label className="sr-only" htmlFor="discount-input">
                Скидка в процентах
              </label>
              <div className="relative">
                <input
                  id="discount-input"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={100}
                  step={1}
                  value={totals.discountPercent}
                  onChange={(event) => onDiscount(Number(event.target.value))}
                  className="h-12 w-24 rounded-control border border-line bg-raised pl-3 pr-8 text-center font-mono text-base tabular-nums text-ink focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25"
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[0.8125rem] text-muted">
                  %
                </span>
              </div>
              {[0, 5, 10].map((percent) => (
                <Button
                  key={percent}
                  variant="secondary"
                  className="min-h-12 px-3"
                  onClick={() => onDiscount(percent)}
                >
                  {percent}%
                </Button>
              ))}
              <span className="text-[0.8125rem] text-muted">Скидка уменьшает только работы.</span>
            </div>
          </Card>

          {lastRemoved ? (
            <div
              role="status"
              aria-live="polite"
              className="flex shrink-0 items-center justify-between gap-3 rounded-card border border-accent/25 bg-accent-soft px-4 py-3 text-[0.8125rem] text-accent-strong"
            >
              <span>Позиция удалена</span>
              <Button variant="secondary" onClick={onUndo}>
                <RotateCcw className="h-4 w-4" />
                Вернуть
              </Button>
            </div>
          ) : null}

          {pdfError ? (
            <p
              role="alert"
              className="rounded-control border border-danger/30 bg-danger-soft px-3 py-2 text-[0.8125rem] text-danger"
            >
              {pdfError}
            </p>
          ) : null}
        </div>
      </div>
      <div className="shrink-0 border-t border-line bg-surface/95 p-3">
        <Button size="lg" className="w-full" onClick={onPdf} disabled={pdfBusy}>
          <FileText className="h-5 w-5" />
          {pdfBusy ? 'Готовим PDF…' : 'Скачать PDF'}
        </Button>
      </div>

      <Sheet
        open={Boolean(editing)}
        title="Изменить позицию"
        description={editing?.name}
        onClose={() => setEditing(null)}
        footer={
          <Button size="lg" className="w-full" onClick={saveEditor}>
            Сохранить
          </Button>
        }
      >
        <div className="space-y-4">
          <Field
            label="Цена, ₽"
            inputMode="decimal"
            value={editPrice}
            onChange={(event) => setEditPrice(event.target.value)}
          />
          <div className="flex items-center justify-between gap-3 rounded-card border border-line bg-raised p-4">
            <span className="text-[0.9375rem] text-ink">Количество</span>
            <QuantityStepper value={editQuantity} onChange={setEditQuantity} />
          </div>
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-[0.9375rem] text-muted">Сумма</span>
            <span className="font-mono text-[1.5rem] font-semibold tabular-nums text-ink">
              {(() => {
                const amount = Number(editPrice.replace(/\s/g, '').replace(',', '.'));
                return Number.isFinite(amount) && amount >= 0
                  ? formatMoney(rubles(amount * editQuantity))
                  : '—';
              })()}
            </span>
          </div>
          {editError ? (
            <p role="alert" className="text-[0.8125rem] font-medium text-danger">
              {editError}
            </p>
          ) : null}
        </div>
      </Sheet>

      <Sheet
        open={detailsOpen}
        title="Реквизиты сметы"
        description="Попадут в PDF и HTML-бэкап."
        onClose={() => setDetailsOpen(false)}
        footer={
          <Button size="lg" className="w-full" onClick={() => setDetailsOpen(false)}>
            Готово
          </Button>
        }
      >
        <div className="space-y-4">
          <Field
            label="Название"
            value={estimate.title}
            maxLength={120}
            onChange={(event) => onDetails({ title: event.target.value })}
          />
          <Field
            label="Заказчик"
            value={estimate.customer}
            maxLength={120}
            onChange={(event) => onDetails({ customer: event.target.value })}
            placeholder="Имя или организация"
          />
          <Field
            label="Организация"
            value={estimate.companyName}
            maxLength={120}
            onChange={(event) => onDetails({ companyName: event.target.value })}
            placeholder="Исполнитель"
          />
          <Field
            label="Дата"
            type="date"
            value={estimate.date}
            onChange={(event) => onDetails({ date: event.target.value })}
          />
          <Field
            label="Телефон"
            type="tel"
            value={estimate.phone ?? ''}
            maxLength={32}
            onChange={(event) => onDetails({ phone: event.target.value })}
            placeholder="+7 ..."
          />
          <Field
            label="Адрес"
            value={estimate.address ?? ''}
            maxLength={240}
            onChange={(event) => onDetails({ address: event.target.value })}
            placeholder="Объект"
          />
          <Field
            label="Примечание"
            value={estimate.notes ?? ''}
            maxLength={1000}
            onChange={(event) => onDetails({ notes: event.target.value })}
          />
        </div>
      </Sheet>

      <AlertDialog open={clearOpen} onOpenChange={setClearOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Очистить смету?</AlertDialogTitle>
            <AlertDialogDescription>
              Все позиции будут удалены. Вернуть их автоматически нельзя.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Отмена</AlertDialogCancel>
            <AlertDialogAction
              className="bg-danger text-white hover:bg-danger/90"
              onClick={() => {
                setClearOpen(false);
                onClear();
              }}
            >
              <Trash2 className="h-4 w-4" />
              Очистить
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
