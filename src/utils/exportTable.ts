import { jsPDF } from 'jspdf';
import type { RoomItem, RoomType, SortMode } from '../types/hotel';
import { ROOM_TYPES, ROOM_TYPE_LABELS, groupRoomsByType } from './roomHelpers';

interface ExportTableOptions {
  title: string;
  subtitle?: string;
  rooms: RoomItem[];
  operatorName: string;
  sortMode: SortMode;
  accentHex?: string;
}

async function renderTableToCanvas({
  title,
  subtitle,
  rooms,
  operatorName,
  sortMode,
  accentHex = '#0D9488',
}: ExportTableOptions): Promise<HTMLCanvasElement> {
  if (typeof document !== 'undefined' && document.fonts) {
    await document.fonts.ready;
  }

  const grouped = groupRoomsByType(rooms, sortMode);
  const maxRows = Math.max(1, ...ROOM_TYPES.map((t) => grouped[t].length));

  const scale = 2;
  const width = 960;
  const padding = 36;
  const headerHeight = 112;
  const colHeaderHeight = 52;
  const rowHeight = 42;
  const footerHeight = 56;
  const bodyHeight = colHeaderHeight + maxRows * rowHeight;
  const height = padding * 2 + headerHeight + bodyHeight + footerHeight;

  const canvas = document.createElement('canvas');
  canvas.width = width * scale;
  canvas.height = height * scale;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('تعذر تهيئة أداة الرسم للتصدير.');
  }

  ctx.scale(scale, scale);

  // Background
  ctx.fillStyle = '#0B1211';
  ctx.fillRect(0, 0, width, height);

  const cardX = padding;
  const cardY = padding;
  const cardW = width - padding * 2;
  const cardH = height - padding * 2;

  // Card surface
  ctx.fillStyle = '#121C1B';
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, 16);
  ctx.fill();
  ctx.stroke();

  // Top accent bar
  ctx.fillStyle = accentHex;
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, headerHeight, [16, 16, 0, 0]);
  ctx.fill();

  // Header text (RTL)
  ctx.direction = 'rtl';
  ctx.textAlign = 'right';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 28px Cairo, sans-serif';
  ctx.fillText(title, cardX + cardW - 28, cardY + 48);

  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.font = '600 16px Cairo, sans-serif';
  const metaLine = `${subtitle ? subtitle + ' · ' : ''}إجمالي الغرف: ${rooms.length}`;
  ctx.fillText(metaLine, cardX + cardW - 28, cardY + 82);

  // Left side date & operator
  ctx.textAlign = 'left';
  const nowStr = new Intl.DateTimeFormat('ar-SA', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date());
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.font = '600 14px Cairo, sans-serif';
  ctx.fillText(`مصرّح: ${operatorName}`, cardX + 28, cardY + 46);
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.font = '400 13px Cairo, sans-serif';
  ctx.fillText(nowStr, cardX + 28, cardY + 76);

  // Table Columns (RTL order: rightmost is ثلاثي, then رباعي, خماسي, سداسي)
  const tableTop = cardY + headerHeight;
  const colCount = 4;
  const colW = cardW / colCount;
  const rtlOrder: RoomType[] = ['3', '4', '5', '6'];

  // Column headers background
  ctx.fillStyle = '#172524';
  ctx.fillRect(cardX + 1, tableTop, cardW - 2, colHeaderHeight);

  // Divider below col header
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cardX, tableTop + colHeaderHeight);
  ctx.lineTo(cardX + cardW, tableTop + colHeaderHeight);
  ctx.stroke();

  rtlOrder.forEach((roomType, idx) => {
    // RTL column index: 0 is rightmost
    const colX = cardX + cardW - (idx + 1) * colW;
    const count = grouped[roomType].length;

    // Vertical column separator
    if (idx > 0) {
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.beginPath();
      ctx.moveTo(colX + colW, tableTop);
      ctx.lineTo(colX + colW, tableTop + bodyHeight);
      ctx.stroke();
    }

    // Column Header Label
    ctx.textAlign = 'center';
    ctx.fillStyle = '#38BDF8';
    ctx.font = 'bold 17px Cairo, sans-serif';
    ctx.fillText(
      `${ROOM_TYPE_LABELS[roomType]} (${count})`,
      colX + colW / 2,
      tableTop + 32
    );

    // Room numbers
    const items = grouped[roomType];
    if (items.length === 0) {
      ctx.fillStyle = 'rgba(148, 163, 184, 0.45)';
      ctx.font = '400 15px Cairo, sans-serif';
      ctx.fillText('—', colX + colW / 2, tableTop + colHeaderHeight + 28);
    } else {
      items.forEach((room, rIdx) => {
        const rowY = tableTop + colHeaderHeight + rIdx * rowHeight;

        // Subtle zebra shading
        if (rIdx % 2 === 1) {
          ctx.fillStyle = 'rgba(255,255,255,0.025)';
          ctx.fillRect(colX + 2, rowY, colW - 4, rowHeight);
        }

        // Row bottom hairline
        ctx.strokeStyle = 'rgba(255,255,255,0.05)';
        ctx.beginPath();
        ctx.moveTo(colX, rowY + rowHeight);
        ctx.lineTo(colX + colW, rowY + rowHeight);
        ctx.stroke();

        ctx.fillStyle = '#F8FAFC';
        ctx.font = '600 17px "IBM Plex Mono", Cairo, monospace';
        ctx.fillText(room.number, colX + colW / 2, rowY + 27);
      });
    }
  });

  // Footer
  const footerY = tableTop + bodyHeight;
  ctx.fillStyle = '#0F1817';
  ctx.beginPath();
  ctx.roundRect(cardX + 1, footerY, cardW - 2, footerHeight - 1, [0, 0, 15, 15]);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255,255,255,0.1)';
  ctx.beginPath();
  ctx.moveTo(cardX, footerY);
  ctx.lineTo(cardX + cardW, footerY);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#94A3B8';
  ctx.font = '400 13px Cairo, sans-serif';
  const summaryParts = rtlOrder.map((t) => `${ROOM_TYPE_LABELS[t]}: ${grouped[t].length}`).join('  ·  ');
  ctx.fillText(`${summaryParts}  ·  الإجمالي: ${rooms.length} غرفة`, cardX + cardW / 2, footerY + 33);

  return canvas;
}

function sanitizeFileName(name: string): string {
  return name.replace(/[^\u0600-\u06FFa-zA-Z0-9_-]+/g, '_');
}

export async function exportTableAsPng(options: ExportTableOptions): Promise<void> {
  const canvas = await renderTableToCanvas(options);
  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `${sanitizeFileName(options.title)}_${new Date().toISOString().slice(0, 10)}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function exportTableAsPdf(options: ExportTableOptions): Promise<void> {
  const canvas = await renderTableToCanvas(options);
  const imgData = canvas.toDataURL('image/png');

  const imgWidthPx = canvas.width;
  const imgHeightPx = canvas.height;
  const orientation = imgWidthPx > imgHeightPx ? 'landscape' : 'portrait';

  const pdf = new jsPDF({
    orientation,
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 10;
  const maxW = pageWidth - margin * 2;
  const maxH = pageHeight - margin * 2;

  const ratio = Math.min(maxW / imgWidthPx, maxH / imgHeightPx);
  const renderW = imgWidthPx * ratio;
  const renderH = imgHeightPx * ratio;
  const offsetX = (pageWidth - renderW) / 2;
  const offsetY = margin;

  pdf.setFillColor(11, 18, 17);
  pdf.rect(0, 0, pageWidth, pageHeight, 'F');
  pdf.addImage(imgData, 'PNG', offsetX, offsetY, renderW, renderH);
  pdf.save(`${sanitizeFileName(options.title)}_${new Date().toISOString().slice(0, 10)}.pdf`);
}
