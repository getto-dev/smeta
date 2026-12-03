import fontkit from '@pdf-lib/fontkit';
import { PDFDocument, type PDFFont, type PDFPage, rgb } from 'pdf-lib';
import regularUrl from '../../assets/fonts/GolosText.ttf?url';
import monoUrl from '../../assets/fonts/JetBrainsMono.ttf?url';
import type { Estimate, EstimateLine } from '../../domain/estimate';
import { calculateTotals } from '../../domain/estimate';
import { formatMoney, type Kopecks } from '../../domain/money';
import { getEstimateNumber } from '../../domain/number';
import { type SavedFile, saveBinaryFile } from '../platform/files';

const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;
const MARGIN = 40;
const NAME_RIGHT = 330;
const QTY_LEFT = 330;
const QTY_RIGHT = 382;
const PRICE_LEFT = 382;
const PRICE_RIGHT = 462;
const TOTAL_LEFT = 462;
const TABLE_RIGHT = PAGE_WIDTH - MARGIN;
const FOOTER_Y = 26;

const ACCENT = rgb(15 / 255, 107 / 255, 120 / 255);
const ACCENT_SOFT = rgb(220 / 255, 240 / 255, 242 / 255);
const INK = rgb(21 / 255, 26 / 255, 29 / 255);
const MUTED = rgb(83 / 255, 96 / 255, 104 / 255);
const BORDER = rgb(216 / 255, 224 / 255, 228 / 255);

let regularBytes: Uint8Array | null = null;
let monoBytes: Uint8Array | null = null;

async function loadFont(url: string): Promise<Uint8Array> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Не удалось загрузить шрифт PDF (HTTP ${response.status})`);
  return new Uint8Array(await response.arrayBuffer());
}

async function loadFonts(): Promise<{ regular: Uint8Array; mono: Uint8Array }> {
  if (!regularBytes) regularBytes = await loadFont(regularUrl);
  if (!monoBytes) monoBytes = await loadFont(monoUrl);
  return { regular: regularBytes, mono: monoBytes };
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
  return lines;
}

const money = (value: number): string => formatMoney(value as Kopecks).replace(/\u00a0/g, ' ');
const quantity = (value: number): string => String(value).replace('.', ',');

function centeredX(font: PDFFont, text: string, size: number, left: number, right: number): number {
  return left + (right - left - font.widthOfTextAtSize(text, size)) / 2;
}

function rightX(font: PDFFont, text: string, size: number, right: number): number {
  return right - font.widthOfTextAtSize(text, size);
}

export async function buildEstimatePdf(estimate: Estimate): Promise<{ bytes: Uint8Array; fileName: string }> {
  if (!estimate.items.length) throw new Error('Смета пуста');

  const { regular, mono } = await loadFonts();
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);

  const font = await pdf.embedFont(regular, { subset: true });
  const fontMono = await pdf.embedFont(mono, { subset: true });

  const number = getEstimateNumber(estimate);
  const title = estimate.title.trim() || `Смета № ${number}`;
  const totals = calculateTotals(estimate.items, estimate.discountPercent);
  const works = estimate.items.filter((line) => line.kind === 'work');
  const materials = estimate.items.filter((line) => line.kind === 'material');

  let page = pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  let y = PAGE_HEIGHT - MARGIN;

  const drawTopRule = (target: PDFPage) => {
    target.drawRectangle({ x: 0, y: PAGE_HEIGHT - 10, width: PAGE_WIDTH, height: 10, color: ACCENT });
  };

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

  const newPage = () => {
    page = pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
    y = PAGE_HEIGHT - MARGIN;
    drawTopRule(page);
    text(page, 'СметаПро', MARGIN, PAGE_HEIGHT - 34, 8.5, ACCENT);
    text(
      page,
      `№ ${number}`,
      PAGE_WIDTH - MARGIN - font.widthOfTextAtSize(`№ ${number}`, 8.5),
      PAGE_HEIGHT - 34,
      8.5,
      MUTED,
      fontMono,
    );
    y = PAGE_HEIGHT - 58;
  };

  const ensureSpace = (height: number): boolean => {
    if (y - height < 56) {
      newPage();
      return true;
    }
    return false;
  };

  const drawSectionHeader = (label: string) => {
    ensureSpace(58);
    page.drawRectangle({ x: MARGIN, y: y - 2, width: 26, height: 3, color: ACCENT });
    text(page, label, MARGIN, y - 18, 11, INK);
    text(page, 'Кол.', centeredX(font, 'Кол.', 8, QTY_LEFT, QTY_RIGHT), y - 18, 8, MUTED);
    text(page, 'Цена', centeredX(font, 'Цена', 8, PRICE_LEFT, PRICE_RIGHT), y - 18, 8, MUTED);
    text(page, 'Сумма', centeredX(font, 'Сумма', 8, TOTAL_LEFT, TABLE_RIGHT), y - 18, 8, MUTED);
    page.drawLine({
      start: { x: MARGIN, y: y - 26 },
      end: { x: TABLE_RIGHT, y: y - 26 },
      thickness: 0.8,
      color: BORDER,
    });
    y -= 36;
  };

  const drawRows = (lines: EstimateLine[], label: string) => {
    if (!lines.length) return;
    drawSectionHeader(label);

    for (const line of lines) {
      const nameLines = wrap(line.name, font, 9.5, NAME_RIGHT - MARGIN - 10);
      const descLines = line.description ? wrap(line.description, font, 8, NAME_RIGHT - MARGIN - 10) : [];
      const rowHeight = Math.max(30, nameLines.length * 12 + descLines.length * 9.5 + 12);

      if (ensureSpace(rowHeight + 10)) drawSectionHeader(label);

      nameLines.forEach((value, index) => {
        text(page, value, MARGIN, y - 12 - index * 12, 9.5, INK);
      });
      const descTop = y - 12 - nameLines.length * 12 - 1;
      descLines.forEach((value, index) => {
        text(page, value, MARGIN, descTop - index * 9.5, 8, MUTED);
      });

      const qty = `${quantity(line.quantity)} ${line.unit ?? 'шт'}`;
      const price = money(line.price);
      const sum = money(Math.round(line.price * line.quantity));
      const valueY = y - 12;

      text(page, qty, centeredX(fontMono, qty, 8.5, QTY_LEFT, QTY_RIGHT), valueY, 8.5, INK, fontMono);
      text(page, price, centeredX(fontMono, price, 8.5, PRICE_LEFT, PRICE_RIGHT), valueY, 8.5, INK, fontMono);
      text(page, sum, centeredX(fontMono, sum, 8.5, TOTAL_LEFT, TABLE_RIGHT), valueY, 8.5, INK, fontMono);

      const lineY = y - rowHeight + 4;
      page.drawLine({
        start: { x: MARGIN, y: lineY },
        end: { x: TABLE_RIGHT, y: lineY },
        thickness: 0.5,
        color: BORDER,
      });
      y -= rowHeight;
    }
  };

  drawTopRule(page);
  text(page, 'СметаПро', MARGIN, PAGE_HEIGHT - 36, 9, ACCENT);
  const numberText = `№ ${number}`;
  text(
    page,
    numberText,
    PAGE_WIDTH - MARGIN - fontMono.widthOfTextAtSize(numberText, 9),
    PAGE_HEIGHT - 36,
    9,
    MUTED,
    fontMono,
  );
  y = PAGE_HEIGHT - 62;

  y -= 8;
  const titleLines = wrap(title, font, 18, PAGE_WIDTH - MARGIN * 2);
  titleLines.forEach((line, index) => {
    text(page, line, MARGIN, y - index * 23, 18, INK);
  });
  y -= titleLines.length * 23 + 8;

  const metaParts: string[] = [];
  if (estimate.customer.trim()) metaParts.push(`Заказчик: ${estimate.customer.trim()}`);
  const address = estimate.address?.trim();
  if (address) metaParts.push(`Объект: ${address}`);
  if (estimate.phone?.trim()) metaParts.push(estimate.phone.trim());
  metaParts.push(
    /^\d{4}-\d{2}-\d{2}$/.test(estimate.date) ? estimate.date.split('-').reverse().join('.') : estimate.date,
  );

  for (const part of metaParts) {
    const lines = wrap(part, font, 9.5, PAGE_WIDTH - MARGIN * 2);
    lines.forEach((line) => {
      text(page, line, MARGIN, y, 9.5, MUTED);
      y -= 14;
    });
  }

  y -= 10;
  drawRows(works, 'Работа');
  if (works.length && materials.length) y -= 8;
  drawRows(materials, 'Материалы');

  ensureSpace(170);
  y -= 12;

  const boxX = 300;
  const boxWidth = PAGE_WIDTH - MARGIN - boxX;
  const rowHeight = 20;

  page.drawLine({
    start: { x: boxX, y },
    end: { x: PAGE_WIDTH - MARGIN, y },
    thickness: 1.4,
    color: ACCENT,
  });
  y -= 18;

  const summaryRow = (label: string, value: string) => {
    text(page, label, boxX, y, 9.5, MUTED);
    text(page, value, rightX(fontMono, value, 9.5, PAGE_WIDTH - MARGIN), y, 9.5, INK, fontMono);
    y -= rowHeight;
  };

  if (works.length && materials.length) {
    summaryRow('Работы', money(totals.works));
    summaryRow('Материалы', money(totals.materials));
  }
  if (totals.discount > 0) {
    summaryRow(`Скидка ${quantity(totals.discountPercent)}%`, `−${money(totals.discount)}`);
  }

  page.drawLine({
    start: { x: boxX, y: y + 8 },
    end: { x: PAGE_WIDTH - MARGIN, y: y + 8 },
    thickness: 0.7,
    color: BORDER,
  });

  y -= 6;
  page.drawRectangle({
    x: boxX,
    y: y - 34,
    width: boxWidth,
    height: 40,
    color: ACCENT_SOFT,
  });
  text(page, 'Итого к оплате', boxX + 10, y - 18, 10, INK);
  text(
    page,
    money(totals.total),
    rightX(fontMono, money(totals.total), 16, PAGE_WIDTH - MARGIN - 8),
    y - 22,
    16,
    ACCENT,
    fontMono,
  );

  y -= 52;
  if (estimate.notes?.trim()) {
    ensureSpace(60);
    text(page, 'Примечание', MARGIN, y, 10, INK);
    y -= 14;
    for (const line of wrap(estimate.notes.trim(), font, 8.5, PAGE_WIDTH - MARGIN * 2)) {
      text(page, line, MARGIN, y, 8.5, MUTED);
      y -= 12;
    }
  }

  const pages = pdf.getPages();
  pages.forEach((target, index) => {
    text(target, 'СметаПро', MARGIN, FOOTER_Y, 7.5, MUTED);
    const pageLabel = `${index + 1} / ${pages.length}`;
    text(
      target,
      pageLabel,
      PAGE_WIDTH - MARGIN - font.widthOfTextAtSize(pageLabel, 7.5),
      FOOTER_Y,
      7.5,
      MUTED,
    );
  });

  const bytes = await pdf.save();
  return { bytes, fileName: `Smeta_${number}.pdf` };
}

export async function downloadEstimatePdf(estimate: Estimate): Promise<SavedFile> {
  const { bytes, fileName } = await buildEstimatePdf(estimate);
  return saveBinaryFile(bytes, fileName, 'application/pdf');
}
