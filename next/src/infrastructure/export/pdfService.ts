import fontkit from '@pdf-lib/fontkit';
import { PDFDocument, type PDFFont, type PDFPage, rgb } from 'pdf-lib';
import regularUrl from '../../assets/fonts/GolosText.ttf?url';
import type { Estimate, EstimateLine } from '../../domain/estimate';
import { calculateTotals } from '../../domain/estimate';
import { formatMoney, type Kopecks } from '../../domain/money';
import { getEstimateNumber } from '../../domain/number';
import { type SavedFile, saveBinaryFile } from '../platform/files';

const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;
const MARGIN = 40;

const NAME_RIGHT = 385;
const QTY_LEFT = 385;
const PRICE_LEFT = 435;
const PRICE_RIGHT = 495;
const TABLE_RIGHT = 555;

const QTY_CENTER = (QTY_LEFT + PRICE_LEFT) / 2;
const PRICE_CENTER = (PRICE_LEFT + PRICE_RIGHT) / 2;
const TOTAL_CENTER = (PRICE_RIGHT + TABLE_RIGHT) / 2;

const BLUE = rgb(46 / 255, 143 / 255, 216 / 255);
const INK = rgb(31 / 255, 41 / 255, 48 / 255);
const MUTED = rgb(105 / 255, 117 / 255, 124 / 255);
const BORDER = rgb(221 / 255, 227 / 255, 230 / 255);
const RED = rgb(214 / 255, 69 / 255, 69 / 255);

let regularBytes: Uint8Array | null = null;

async function loadFont(url: string): Promise<Uint8Array> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Не удалось загрузить шрифт PDF (HTTP ${response.status})`);
  return new Uint8Array(await response.arrayBuffer());
}

async function loadRegular(): Promise<Uint8Array> {
  if (!regularBytes) regularBytes = await loadFont(regularUrl);
  return regularBytes;
}

function wrap(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.length ? lines : [''];
}

const money = (value: number): string => formatMoney(value as Kopecks).replace(/\u00a0/g, ' ');
const quantity = (value: number): string => String(value).replace('.', ',');

function rightX(font: PDFFont, text: string, size: number, right: number): number {
  return right - font.widthOfTextAtSize(text, size);
}

function centerX(font: PDFFont, text: string, size: number, center: number): number {
  return center - font.widthOfTextAtSize(text, size) / 2;
}

function fitObject(font: PDFFont, value: string): string {
  const label = 'ОБЪЕКТ: ';
  let object = value;
  while (object.length > 1 && font.widthOfTextAtSize(label + object, 8.5) > 215) {
    object = object.slice(0, -1);
  }
  return label + object + (object !== value ? '…' : '');
}

interface SummaryOverride {
  works: Kopecks;
  materials: Kopecks;
  total: Kopecks;
}

export async function buildEstimatePdf(
  estimate: Estimate,
  summaryOverride?: SummaryOverride,
): Promise<{ bytes: Uint8Array; fileName: string }> {
  if (!estimate.items.length) throw new Error('Смета пуста');

  const regular = await loadRegular();
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  const font = await pdf.embedFont(regular, { subset: true });

  const number = getEstimateNumber(estimate);
  const totals = calculateTotals(estimate.items, estimate.discountPercent);
  const works = estimate.items.filter((line) => line.kind === 'work');
  const materials = estimate.items.filter((line) => line.kind === 'material');
  const object = estimate.address?.trim() || estimate.title.trim() || '—';
  const summaryWorks = summaryOverride?.works ?? totals.works;
  const summaryMaterials = summaryOverride?.materials ?? totals.materials;
  const summaryTotal = summaryOverride?.total ?? totals.total;

  let page = pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  let y = PAGE_HEIGHT - MARGIN;

  const text = (
    target: PDFPage,
    value: string,
    x: number,
    yy: number,
    size: number,
    color = INK,
    f: PDFFont = font,
  ): void => {
    target.drawText(value, { x, y: yy, size, font: f, color });
  };

  const drawHeader = () => {
    text(page, `СЧЕТ №${number}`, MARGIN, PAGE_HEIGHT - 47, 22, BLUE);
    const objectText = fitObject(font, object);
    text(page, objectText, rightX(font, objectText, 8.5, PAGE_WIDTH - MARGIN), PAGE_HEIGHT - 43, 8.5, MUTED);
    page.drawLine({
      start: { x: MARGIN, y: PAGE_HEIGHT - 67 },
      end: { x: TABLE_RIGHT, y: PAGE_HEIGHT - 67 },
      thickness: 1.4,
      color: BLUE,
    });
    y = PAGE_HEIGHT - 92;
  };

  const newPage = () => {
    page = pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
    drawHeader();
  };

  const ensureSpace = (height: number): boolean => {
    if (y - height < MARGIN) {
      newPage();
      return true;
    }
    return false;
  };

  const drawTableHeader = (label: string) => {
    text(page, label, MARGIN, y, 9.2, MUTED);
    text(page, 'Кол.', centerX(font, 'Кол.', 8.2, QTY_CENTER), y, 8.2, MUTED);
    text(page, 'Цена', centerX(font, 'Цена', 8.2, PRICE_CENTER), y, 8.2, MUTED);
    text(page, 'Всего', centerX(font, 'Всего', 8.2, TOTAL_CENTER), y, 8.2, MUTED);
    page.drawLine({
      start: { x: MARGIN, y: y - 7 },
      end: { x: TABLE_RIGHT, y: y - 7 },
      thickness: 0.7,
      color: BORDER,
    });
    y -= 18;
  };

  const drawSection = (label: string, lines: EstimateLine[]) => {
    if (!lines.length) return;
    ensureSpace(42);
    drawTableHeader(label);

    for (const line of lines) {
      const nameLines = wrap(line.name, font, 9.5, NAME_RIGHT - MARGIN);
      const rowHeight = Math.max(20, nameLines.length * 11 + 8);
      if (ensureSpace(rowHeight + 4)) drawTableHeader(label);

      nameLines.forEach((value, index) => {
        text(page, value, MARGIN, y - 10 - index * 11, 9.5, INK);
      });

      const qty = `${quantity(line.quantity)} ${line.unit ?? 'шт'}`;
      const price = money(line.price);
      const sum = money(Math.round(line.price * line.quantity));
      const valueY = y - 10;

      text(page, qty, centerX(font, qty, 9.5, QTY_CENTER), valueY, 9.5, INK);
      text(page, price, centerX(font, price, 9.5, PRICE_CENTER), valueY, 9.5, INK);
      text(page, sum, centerX(font, sum, 9.5, TOTAL_CENTER), valueY, 9.5, INK);

      y -= rowHeight;
    }
  };

  drawHeader();
  drawSection('РАБОТЫ И УСЛУГИ', works);
  if (works.length && materials.length) y -= 10;
  drawSection('МАТЕРИАЛЫ И ТОВАРЫ', materials);
  y -= 8;

  ensureSpace(110);
  const boxX = 345;

  page.drawLine({
    start: { x: boxX, y: y - 2 },
    end: { x: TABLE_RIGHT, y: y - 2 },
    thickness: 1.2,
    color: BLUE,
  });
  y -= 22;

  const summaryRow = (label: string, value: string, color = INK) => {
    text(page, label, boxX, y, 9.5, MUTED);
    text(page, value, rightX(font, value, 9.5, TABLE_RIGHT), y, 9.5, color);
    y -= 19;
  };

  summaryRow('Работы:', money(summaryWorks));
  summaryRow('Материалы:', money(summaryMaterials));
  if (totals.discount > 0) {
    summaryRow(
      `Скидка на работы (${quantity(totals.discountPercent)}%):`,
      `- ${money(totals.discount)}`,
      RED,
    );
  }

  y -= 4;
  text(page, 'ИТОГО К ОПЛАТЕ:', boxX, y, 9.5, MUTED);
  const total = money(summaryTotal);
  text(page, total, rightX(font, total, 9.5, TABLE_RIGHT), y, 9.5, BLUE);

  const bytes = await pdf.save();
  return { bytes, fileName: `Smeta_${number}.pdf` };
}

export async function downloadEstimatePdf(estimate: Estimate): Promise<SavedFile> {
  const { bytes, fileName } = await buildEstimatePdf(estimate);
  return saveBinaryFile(bytes, fileName, 'application/pdf');
}
