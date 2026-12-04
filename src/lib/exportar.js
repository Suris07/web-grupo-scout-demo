import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

// Nombre de archivo con la fecha de hoy: nomina-manada-2026-11-20
export function nombreConFecha(base) {
  const hoy = new Date().toISOString().slice(0, 10);
  return `${base}-${hoy}`;
}

const formatoPDF = (n) => `$ ${Math.round(n).toLocaleString('es-AR')}`;

// Excel: título, subtítulo, una fila vacía, encabezados y datos.
export function exportarExcel({ nombreArchivo, titulo, subtitulo, encabezados, filas }) {
  const aoa = [[titulo], [subtitulo], [], encabezados, ...filas];
  const ws = XLSX.utils.aoa_to_sheet(aoa);

  // Ancho de columnas según el contenido más largo.
  ws['!cols'] = encabezados.map((h, c) => {
    const largos = [String(h).length, ...filas.map((f) => String(f[c] ?? '').length)];
    return { wch: Math.min(Math.max(...largos, 8) + 2, 45) };
  });

  // Los números (montos) se muestran con formato de pesos.
  filas.forEach((fila, r) =>
    fila.forEach((valor, c) => {
      if (typeof valor === 'number') {
        const ref = XLSX.utils.encode_cell({ r: r + 4, c });
        if (ws[ref]) ws[ref].z = '"$" #,##0';
      }
    })
  );

  const nombreHoja = titulo.replace(/[\[\]:*?/\\]/g, '').slice(0, 31);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, nombreHoja);
  XLSX.writeFile(wb, `${nombreArchivo}.xlsx`);
}

// PDF horizontal con tabla. Los números se muestran como montos.
export function exportarPDF({ nombreArchivo, titulo, subtitulo, encabezados, filas }) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(titulo, 14, 14);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(100);
  doc.text(subtitulo, 14, 20, { maxWidth: 265 });
  doc.setTextColor(0);

  autoTable(doc, {
    startY: 26,
    head: [encabezados],
    body: filas.map((f) => f.map((v) => (typeof v === 'number' ? formatoPDF(v) : String(v ?? '')))),
    styles: { fontSize: 8, cellPadding: 2 },
    headStyles: { fillColor: [5, 150, 105] },
    margin: { left: 14, right: 14 },
  });

  doc.save(`${nombreArchivo}.pdf`);
}
