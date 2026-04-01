import * as XLSX from 'xlsx';
import type { ExtractedOrder } from '@/types/order';

export function exportOrderToExcel(order: ExtractedOrder): void {
  const wb = XLSX.utils.book_new();

  const meta = [
    ['Zilenzio — Inköpsorderverifiering'],
    [`Kund: ${order.customer}`],
    [`Order-ID: ${order.order_id ?? 'Saknas'}`],
    [`Orderdatum: ${order.order_date ?? 'Saknas'}`],
    [`Exporterad: ${new Date().toLocaleDateString('sv-SE')}`],
    [],
    ['Antal', 'Produkt', 'Mått', 'Tyg', 'Artikelnummer', 'Status', 'Anteckningar'],
  ];

  const rows = order.lines.map((l) => [
    l.quantity,
    l.product_name,
    l.dimensions,
    l.fabric,
    l.article_number,
    l.status,
    l.notes,
  ]);

  const ws = XLSX.utils.aoa_to_sheet([...meta, ...rows]);

  ws['!cols'] = [
    { wch: 6 },
    { wch: 32 },
    { wch: 12 },
    { wch: 22 },
    { wch: 20 },
    { wch: 18 },
    { wch: 50 },
  ];

  XLSX.utils.book_append_sheet(wb, ws, 'Orderrader');
  XLSX.writeFile(wb, `PO_${order.customer.replace(/\s+/g, '_')}_${Date.now()}.xlsx`);
}
