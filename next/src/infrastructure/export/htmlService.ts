import type { Estimate } from '../../domain/estimate';
import {
  calculateTotals,
  ESTIMATE_SCHEMA_VERSION,
  fromStoredEstimate,
  storedEstimateSchema,
  toStoredEstimate,
} from '../../domain/estimate';
import { formatMoney, type Kopecks } from '../../domain/money';
import { getEstimateNumber } from '../../domain/number';
import { type SavedFile, saveTextFile } from '../platform/files';

const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const money = (value: number): string => formatMoney(value as Kopecks).replace(/\u00a0/g, ' ');

const quantity = (value: number): string => String(value).replace('.', ',');

function row(line: Estimate['items'][number]): string {
  return `<tr>
    <td><strong>${escapeHtml(line.name)}</strong>${line.description ? `<div class="muted">${escapeHtml(line.description)}</div>` : ''}</td>
    <td class="num">${quantity(line.quantity)} ${escapeHtml(line.unit ?? 'шт')}</td>
    <td class="num">${money(line.price)}</td>
    <td class="num strong">${money(Math.round(line.price * line.quantity))}</td>
  </tr>`;
}

function section(title: string, lines: Estimate['items']): string {
  if (!lines.length) return '';
  return `<h2>${escapeHtml(title)}</h2>
  <table>
    <thead><tr><th>Наименование</th><th class="num">Кол.</th><th class="num">Цена</th><th class="num">Сумма</th></tr></thead>
    <tbody>${lines.map(row).join('')}</tbody>
  </table>`;
}

export function buildEstimateHtml(estimate: Estimate): string {
  const totals = calculateTotals(estimate.items, estimate.discountPercent);
  const works = estimate.items.filter((line) => line.kind === 'work');
  const materials = estimate.items.filter((line) => line.kind === 'material');
  const number = getEstimateNumber(estimate);
  const title = estimate.title.trim() || `Смета № ${number}`;
  const payload = JSON.stringify(toStoredEstimate(estimate)).replace(/</g, '\\u003c');

  const meta = [
    estimate.customer.trim() ? `Заказчик: ${escapeHtml(estimate.customer.trim())}` : '',
    estimate.companyName.trim() ? escapeHtml(estimate.companyName.trim()) : '',
    estimate.address?.trim() ? `Объект: ${escapeHtml(estimate.address.trim())}` : '',
    estimate.phone?.trim() ? escapeHtml(estimate.phone.trim()) : '',
    escapeHtml(estimate.date.split('-').reverse().join('.')),
  ].filter(Boolean);

  return `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)} · ${escapeHtml(number)}</title>
<style>
  :root { color-scheme: light; }
  * { box-sizing: border-box; }
  body { margin: 0; background: #f5f7f8; color: #151a1d; font: 16px/1.5 "Golos Text", "Segoe UI", Roboto, sans-serif; }
  .page { max-width: 820px; margin: 24px auto; background: #fbfcfc; border: 1px solid #d8e0e4; border-radius: 18px; padding: 32px; box-shadow: 0 10px 30px rgb(21 26 29 / 7%); }
  .top { height: 4px; background: #0f6b78; border-radius: 4px; margin: -32px -32px 24px; }
  .brand { display: flex; justify-content: space-between; color: #65727a; font-size: 13px; }
  .brand strong { color: #0f6b78; }
  h1 { font-size: 26px; line-height: 1.2; margin: 18px 0 8px; letter-spacing: -0.02em; }
  .meta { color: #65727a; font-size: 14px; margin-bottom: 24px; }
  h2 { font-size: 16px; margin: 26px 0 8px; }
  h2::before { content: ""; display: inline-block; width: 18px; height: 3px; background: #0f6b78; margin-right: 8px; vertical-align: middle; }
  table { width: 100%; border-collapse: collapse; }
  th { text-align: left; color: #65727a; font-size: 12px; font-weight: 600; padding: 8px 6px; border-bottom: 1px solid #d8e0e4; }
  td { padding: 10px 6px; border-bottom: 1px solid #e9edef; vertical-align: top; font-size: 14px; }
  .num { text-align: right; white-space: nowrap; font-family: "JetBrains Mono", ui-monospace, monospace; font-variant-numeric: tabular-nums; }
  .strong { font-weight: 600; }
  .muted { color: #65727a; font-size: 12px; margin-top: 2px; }
  .summary { margin: 28px 0 0 auto; max-width: 340px; }
  .summary div { display: flex; justify-content: space-between; gap: 16px; padding: 6px 0; font-size: 14px; }
  .summary .total { border-top: 1px solid #0f6b78; margin-top: 8px; padding-top: 10px; font-size: 18px; font-weight: 600; }
  .summary .total span:last-child { font-family: "JetBrains Mono", ui-monospace, monospace; }
  .notes { margin-top: 24px; color: #65727a; font-size: 13px; }
  footer { margin-top: 28px; color: #65727a; font-size: 12px; }
  @media print { body { background: #fff; } .page { border: 0; box-shadow: none; margin: 0; } }
</style>
</head>
<body>
<main class="page">
  <div class="top"></div>
  <div class="brand"><strong>СметаПро</strong><span>№ ${escapeHtml(number)}</span></div>
  <h1>${escapeHtml(title)}</h1>
  <div class="meta">${meta.join(' · ')}</div>
  ${section('Работа', works)}
  ${section('Материалы', materials)}
  <div class="summary">
    ${works.length && materials.length ? `<div><span>Работы</span><span>${money(totals.works)}</span></div><div><span>Материалы</span><span>${money(totals.materials)}</span></div>` : ''}
    ${totals.discount > 0 ? `<div><span>Скидка ${quantity(totals.discountPercent)}%</span><span>−${money(totals.discount)}</span></div>` : ''}
    <div class="total"><span>Итого к оплате</span><span>${money(totals.total)}</span></div>
  </div>
  ${estimate.notes?.trim() ? `<div class="notes">${escapeHtml(estimate.notes.trim())}</div>` : ''}
  <footer>Документ создан в СметаПро. Откройте файл в браузере, чтобы восстановить смету.</footer>
</main>
<script type="application/json" id="estimate-data">${payload}</script>
</body>
</html>`;
}

export function parseEstimateFile(content: string): Estimate {
  const scriptMatch = /<script[^>]*id="estimate-data"[^>]*>([\s\S]*?)<\/script>/i.exec(content);
  const jsonText = scriptMatch ? scriptMatch[1] : content;
  if (!jsonText?.trim()) throw new Error('Файл не содержит сметы');

  let raw: unknown;
  try {
    raw = JSON.parse(jsonText);
  } catch {
    throw new Error('Не удалось прочитать файл: ожидается HTML-бэкап или JSON.');
  }

  const parsed = storedEstimateSchema.safeParse(raw);
  if (!parsed.success) throw new Error('Файл не похож на бэкап СметаПро.');
  if (parsed.data.schemaVersion !== ESTIMATE_SCHEMA_VERSION) {
    throw new Error('Версия бэкапа не поддерживается.');
  }
  return fromStoredEstimate(parsed.data);
}

export function buildEstimateJson(estimate: Estimate): string {
  return JSON.stringify(toStoredEstimate(estimate), null, 2);
}

export async function downloadEstimateHtml(estimate: Estimate): Promise<SavedFile> {
  const fileName = `Smeta_${getEstimateNumber(estimate)}.html`;
  return saveTextFile(buildEstimateHtml(estimate), fileName, 'text/html;charset=utf-8');
}

export async function downloadEstimateJson(estimate: Estimate): Promise<SavedFile> {
  const fileName = `Smeta_${getEstimateNumber(estimate)}.json`;
  return saveTextFile(buildEstimateJson(estimate), fileName, 'application/json;charset=utf-8');
}
