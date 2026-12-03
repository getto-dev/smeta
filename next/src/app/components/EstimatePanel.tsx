import { FileText, Pencil, RotateCcw, Trash2 } from 'lucide-react';
import { useState } from 'react';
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
    <div className="flex h-full min-h-0 flex-col gap-3 overflow-y-auto pb-2">
      <Card className="shrink-0 px-3 py-2">
        <div className="flex items-center gap-2">
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-semibold text-ink">
              № {getEstimateNumber(estimate)} · {estimate.customer || 'заказчик не указан'}
            </p>
            <p className="text-[11px] text-subtle">{formatDate(estimate.date)}</p>
          </div>
          <Badge tone={SAVE_TONE[saveStatus]}>{SAVE_LABEL[saveStatus]}</Badge>
          <Button
            variant="secondary"
            className="min-h-10 px-2.5 text-[12px]"
            onClick={() => setDetailsOpen(true)}
          >
            <Pencil className="h-4 w-4" />
            Реквизиты
          </Button>
        </div>
      </Card>

      <Card className="shrink-0 p-3">
        <div className="flex items-end justify-between gap-3">
          <div>
            <SectionLabel>Итого к оплате</SectionLabel>
            <p className="mt-0.5 font-mono text-[26px] font-semibold leading-none tracking-[-0.02em] tabular-nums text-ink">
              {formatMoney(totals.total)}
            </p>
          </div>
          <div className="space-y-0.5 text-right text-[11px] leading-4 text-muted">
            <p>
              Работы <span className="font-mono tabular-nums text-ink">{formatMoney(totals.works)}</span>
            </p>
            <p>
              Материалы{' '}
              <span className="font-mono tabular-nums text-ink">{formatMoney(totals.materials)}</span>
            </p>
            <p>
              Скидка{' '}
              <span className="font-mono tabular-nums text-accent-strong">
                {totals.discount > 0 ? '−' : ''}
                {formatMoney(totals.discount)}
              </span>
            </p>
          </div>
        </div>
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
          <span className="font-mono text-[15px] font-semibold tabular-nums text-ink">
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
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[13px] text-muted">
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
          <span className="text-[13px] text-muted">Скидка уменьшает только работы.</span>
        </div>
      </Card>

      {lastRemoved ? (
        <div
          role="status"
          aria-live="polite"
          className="flex shrink-0 items-center justify-between gap-3 rounded-card border border-accent/25 bg-accent-soft px-4 py-3 text-[13px] text-accent-strong"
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
          className="shrink-0 rounded-control border border-danger/30 bg-danger-soft px-3 py-2 text-[13px] text-danger"
        >
          {pdfError}
        </p>
      ) : null}

      <Button size="lg" className="w-full shrink-0" onClick={onPdf} disabled={pdfBusy}>
        <FileText className="h-5 w-5" />
        {pdfBusy ? 'Готовим PDF…' : 'Скачать PDF'}
      </Button>

      {estimate.items.length > 0 ? (
        <Button
          variant="danger"
          className="w-full shrink-0"
          onClick={() => {
            if (window.confirm('Очистить смету? Действие можно отменить только вручную.')) onClear();
          }}
        >
          <Trash2 className="h-4 w-4" />
          Очистить смету
        </Button>
      ) : null}

      <Sheet
        open={Boolean(editing)}
        title="Изменить позицию"
        description={editing?.name}
        onClose={() => setEditing(null)}
      >
        <div className="space-y-4">
          <Field
            label="Цена, ₽"
            inputMode="decimal"
            value={editPrice}
            onChange={(event) => setEditPrice(event.target.value)}
          />
          <div className="flex items-center justify-between gap-3 rounded-card border border-line bg-raised p-4">
            <span className="text-[15px] text-ink">Количество</span>
            <QuantityStepper value={editQuantity} onChange={setEditQuantity} />
          </div>
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-[15px] text-muted">Сумма</span>
            <span className="font-mono text-[24px] font-semibold tabular-nums text-ink">
              {(() => {
                const amount = Number(editPrice.replace(/\s/g, '').replace(',', '.'));
                return Number.isFinite(amount) && amount >= 0
                  ? formatMoney(rubles(amount * editQuantity))
                  : '—';
              })()}
            </span>
          </div>
          {editError ? (
            <p role="alert" className="text-[13px] font-medium text-danger">
              {editError}
            </p>
          ) : null}
          <Button size="lg" className="w-full" onClick={saveEditor}>
            Сохранить
          </Button>
        </div>
      </Sheet>

      <Sheet
        open={detailsOpen}
        title="Реквизиты сметы"
        description="Попадут в PDF и HTML-бэкап."
        onClose={() => setDetailsOpen(false)}
      >
        <div className="space-y-4">
          <Field
            label="Название"
            value={estimate.title}
            onChange={(event) => onDetails({ title: event.target.value })}
          />
          <Field
            label="Заказчик"
            value={estimate.customer}
            onChange={(event) => onDetails({ customer: event.target.value })}
            placeholder="Имя или организация"
          />
          <Field
            label="Организация"
            value={estimate.companyName}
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
            onChange={(event) => onDetails({ phone: event.target.value })}
            placeholder="+7 ..."
          />
          <Field
            label="Адрес"
            value={estimate.address ?? ''}
            onChange={(event) => onDetails({ address: event.target.value })}
            placeholder="Объект"
          />
          <Field
            label="Примечание"
            value={estimate.notes ?? ''}
            onChange={(event) => onDetails({ notes: event.target.value })}
          />
          <Button size="lg" className="w-full" onClick={() => setDetailsOpen(false)}>
            Готово
          </Button>
        </div>
      </Sheet>
    </div>
  );
}
