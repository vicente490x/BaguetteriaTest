// src/utils/exportPDF.js
import { jsPDF } from 'jspdf';

const RUOLO_COLOR_HEX = { Sala: [37, 99, 235], Cucina: [220, 38, 38] };
const RUOLO_BG_HEX = { Sala: [219, 234, 254], Cucina: [254, 226, 226] };
const RIPOSO_BG = [241, 245, 249];
const RIPOSO_TEXT = [148, 163, 184];
const MEZZA_COLOR = [245, 158, 11];      // ambra
const MEZZA_BG = [255, 247, 237];
const INTERA_COLOR = [16, 185, 129];     // verde
const INTERA_BG = [236, 253, 245];

function formatDate(date) {
  return date.toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit' });
}

function formatWeekLabel(weekDates) {
  const from = weekDates[0].toLocaleDateString('it-IT', { day: '2-digit', month: 'long' });
  const to = weekDates[6].toLocaleDateString('it-IT', { day: '2-digit', month: 'long', year: 'numeric' });
  return `Settimana ${from} – ${to}`;
}

export function exportPDF(dipendenti, turni, currentWeek, weekDates, giorni) {
  const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const pageW = 297;
  const pageH = 210;
  const margin = 10;
  const usableW = pageW - margin * 2;

  // Header
  pdf.setFillColor(30, 30, 30);
  pdf.rect(0, 0, pageW, 18, 'F');
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(11);
  pdf.setFont('helvetica', 'bold');
  pdf.text('🍽  TurniApp', margin, 12);
  pdf.setFontSize(9);
  pdf.setFont('helvetica', 'normal');
  pdf.text(formatWeekLabel(weekDates), pageW / 2, 12, { align: 'center' });
  pdf.text(`Stampato il ${new Date().toLocaleDateString('it-IT')}`, pageW - margin, 12, { align: 'right' });

  // Legenda con colori distinti
  let ly = 24;
  pdf.setFontSize(7);
  const legende = [
    { label: 'Sala', color: RUOLO_COLOR_HEX.Sala, bg: RUOLO_BG_HEX.Sala },
    { label: 'Cucina', color: RUOLO_COLOR_HEX.Cucina, bg: RUOLO_BG_HEX.Cucina },
    { label: 'Riposo', color: RIPOSO_TEXT, bg: RIPOSO_BG },
    { label: 'Mezza', color: MEZZA_COLOR, bg: MEZZA_BG },
    { label: 'Intera', color: INTERA_COLOR, bg: INTERA_BG },
  ];
  let lx = margin;
  legende.forEach(leg => {
    pdf.setFillColor(...leg.bg);
    pdf.setDrawColor(...leg.color);
    pdf.roundedRect(lx, ly - 4, 26, 6, 1, 1, 'FD');
    pdf.setTextColor(...leg.color);
    pdf.setFontSize(7);
    pdf.text(leg.label, lx + 13, ly, { align: 'center' });
    lx += 32;
  });

  // Griglia
  const tableTop = 33;
  const nameColW = 32;
  const dayColW = (usableW - nameColW) / 7;
  const rowH = 10;
  const headerH = 10;

  // Header giorni
  pdf.setFillColor(240, 240, 240);
  pdf.rect(margin, tableTop, nameColW, headerH, 'F');
  pdf.setTextColor(60, 60, 60);
  pdf.setFontSize(7);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Dipendente', margin + nameColW / 2, tableTop + 6.5, { align: 'center' });

  giorni.forEach((g, i) => {
    const cx = margin + nameColW + i * dayColW;
    pdf.setFillColor(240, 240, 240);
    pdf.rect(cx, tableTop, dayColW, headerH, 'F');
    pdf.setTextColor(60, 60, 60);
    pdf.setFontSize(7);
    pdf.setFont('helvetica', 'bold');
    pdf.text(g, cx + dayColW / 2, tableTop + 4, { align: 'center' });
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(6);
    pdf.text(formatDate(weekDates[i]), cx + dayColW / 2, tableTop + 8, { align: 'center' });

    pdf.setDrawColor(210, 210, 210);
    pdf.line(cx, tableTop, cx, tableTop + headerH);
  });

  pdf.setDrawColor(180, 180, 180);
  pdf.rect(margin, tableTop, usableW, headerH);

  // Righe dipendenti
  const sala = dipendenti.filter(d => d.ruolo === 'Sala');
  const cucina = dipendenti.filter(d => d.ruolo === 'Cucina');
  const gruppi = [
    { label: 'SALA', color: RUOLO_COLOR_HEX.Sala, dips: sala },
    { label: 'CUCINA', color: RUOLO_COLOR_HEX.Cucina, dips: cucina },
  ];

  let currentY = tableTop + headerH;

  gruppi.forEach(gruppo => {
    if (gruppo.dips.length === 0) return;

    // Intestazione gruppo
    pdf.setFillColor(...gruppo.color);
    pdf.rect(margin, currentY, usableW, 6, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(7);
    pdf.setFont('helvetica', 'bold');
    pdf.text(gruppo.label, margin + 3, currentY + 4.2);
    currentY += 6;

    gruppo.dips.forEach((dip, rowIdx) => {
      const rowY = currentY;
      const isEven = rowIdx % 2 === 0;
      const bgRow = isEven ? [255, 255, 255] : [250, 250, 250];

      pdf.setFillColor(...bgRow);
      pdf.rect(margin, rowY, usableW, rowH, 'F');

      pdf.setTextColor(...gruppo.color);
      pdf.setFontSize(7.5);
      pdf.setFont('helvetica', 'bold');
      const nome = `${dip.nome} ${dip.cognome || ''}`.trim();
      const nomeShort = nome.length > 14 ? nome.slice(0, 13) + '…' : nome;
      pdf.text(nomeShort, margin + 2, rowY + 6.5);

      // Celle turno (solo etichette con colori distinti)
      for (let gi = 0; gi < 7; gi++) {
        const key = `${currentWeek}_${dip.id}_${gi}`;
        const t = turni[key];
        const cx = margin + nameColW + gi * dayColW;

        if (t?.tipo === 'mezza') {
          pdf.setFillColor(...MEZZA_BG);
          pdf.roundedRect(cx + 1, rowY + 1.5, dayColW - 2, rowH - 3, 1, 1, 'F');
          pdf.setTextColor(...MEZZA_COLOR);
          pdf.setFontSize(7);
          pdf.setFont('helvetica', 'bold');
          pdf.text('Mezza', cx + dayColW / 2, rowY + 6.5, { align: 'center' });
        } else if (t?.tipo === 'intera') {
          pdf.setFillColor(...INTERA_BG);
          pdf.roundedRect(cx + 1, rowY + 1.5, dayColW - 2, rowH - 3, 1, 1, 'F');
          pdf.setTextColor(...INTERA_COLOR);
          pdf.setFontSize(7);
          pdf.setFont('helvetica', 'bold');
          pdf.text('Intera', cx + dayColW / 2, rowY + 6.5, { align: 'center' });
        } else if (t?.tipo === 'riposo') {
          pdf.setFillColor(...RIPOSO_BG);
          pdf.roundedRect(cx + 1, rowY + 1.5, dayColW - 2, rowH - 3, 1, 1, 'F');
          pdf.setTextColor(...RIPOSO_TEXT);
          pdf.setFontSize(6.5);
          pdf.setFont('helvetica', 'normal');
          pdf.text('Riposo', cx + dayColW / 2, rowY + 6.5, { align: 'center' });
        }

        pdf.setDrawColor(220, 220, 220);
        pdf.line(cx, rowY, cx, rowY + rowH);
      }

      pdf.setDrawColor(220, 220, 220);
      pdf.rect(margin, rowY, usableW, rowH);

      currentY += rowH;

      if (currentY > pageH - 15) {
        pdf.addPage();
        currentY = 15;
      }
    });
  });

  // Footer
  pdf.setDrawColor(200, 200, 200);
  pdf.line(margin, pageH - 8, pageW - margin, pageH - 8);
  pdf.setTextColor(150, 150, 150);
  pdf.setFontSize(6);
  pdf.setFont('helvetica', 'normal');
  pdf.text('Generato con TurniApp', pageW / 2, pageH - 4, { align: 'center' });

  const fileName = `turni_${currentWeek}.pdf`;
  pdf.save(fileName);
}
