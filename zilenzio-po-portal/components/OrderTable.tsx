'use client';

import { useState } from 'react';
import { randomUUID } from 'crypto';
import { PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useOrderStore } from '@/lib/store';
import type { LineStatus, OrderLine } from '@/types/order';
import { cn } from '@/lib/utils';

function rowColorClass(status: LineStatus): string {
  switch (status) {
    case 'ARTICLE_RESOLVED': return 'bg-blue-50';
    case 'PG_CORRECTED':     return 'bg-yellow-50';
    case 'ARTICLE_NOT_FOUND':
    case 'FABRIC_UNKNOWN':   return 'bg-red-50';
    default:                 return '';
  }
}

function statusBadge(status: LineStatus) {
  switch (status) {
    case 'OK':
      return <Badge variant="outline" className="text-xs">OK</Badge>;
    case 'ARTICLE_RESOLVED':
      return <Badge variant="secondary" className="text-xs bg-blue-100 text-blue-700">Löst</Badge>;
    case 'PG_CORRECTED':
      return <Badge variant="outline" className="text-xs bg-yellow-100 text-yellow-700 border-yellow-300">PG Korr.</Badge>;
    case 'ARTICLE_NOT_FOUND':
      return <Badge variant="destructive" className="text-xs">Ej funnen</Badge>;
    case 'FABRIC_UNKNOWN':
      return <Badge variant="destructive" className="text-xs">Okänt tyg</Badge>;
  }
}

interface EditableCellProps {
  value: string | number;
  onSave: (value: string) => void;
  type?: 'text' | 'number';
  className?: string;
}

function EditableCell({ value, onSave, type = 'text', className }: EditableCellProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(String(value));

  const commit = () => {
    setEditing(false);
    onSave(draft);
  };

  if (editing) {
    return (
      <input
        autoFocus
        type={type}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => { if (e.key === 'Enter') commit(); if (e.key === 'Escape') setEditing(false); }}
        className={cn(
          'w-full rounded border border-gray-300 px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-gray-400',
          className
        )}
      />
    );
  }

  return (
    <span
      className={cn('block cursor-pointer rounded px-1 py-0.5 hover:bg-gray-100 text-sm', className)}
      onClick={() => { setDraft(String(value)); setEditing(true); }}
    >
      {value || <span className="text-gray-300 italic">—</span>}
    </span>
  );
}

export function OrderTable() {
  const { order, updateLine, setOrder } = useOrderStore();

  if (!order) return null;

  const addRow = () => {
    const newLine: OrderLine = {
      id: crypto.randomUUID(),
      quantity: 1,
      product_name: '',
      dimensions: '',
      fabric: '',
      article_number: '',
      status: 'ARTICLE_NOT_FOUND',
      notes: 'Tillagd manuellt.',
    };
    setOrder({ ...order, lines: [...order.lines, newLine] });
  };

  return (
    <div>
      <div className="rounded-lg border border-gray-200 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead className="w-14 text-xs">Antal</TableHead>
              <TableHead className="text-xs">Produkt</TableHead>
              <TableHead className="w-24 text-xs">Mått</TableHead>
              <TableHead className="text-xs">Tyg</TableHead>
              <TableHead className="text-xs">Artikelnummer</TableHead>
              <TableHead className="w-24 text-xs">Status</TableHead>
              <TableHead className="text-xs">Anteckningar</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {order.lines.map((line) => (
              <TableRow key={line.id} className={cn('border-b', rowColorClass(line.status))}>
                <TableCell>
                  <EditableCell
                    value={line.quantity}
                    type="number"
                    onSave={(v) => updateLine(line.id, { quantity: parseInt(v) || 1 })}
                  />
                </TableCell>
                <TableCell>
                  <EditableCell
                    value={line.product_name}
                    onSave={(v) => updateLine(line.id, { product_name: v })}
                  />
                </TableCell>
                <TableCell>
                  <EditableCell
                    value={line.dimensions}
                    onSave={(v) => updateLine(line.id, { dimensions: v })}
                  />
                </TableCell>
                <TableCell>
                  <EditableCell
                    value={line.fabric}
                    onSave={(v) => updateLine(line.id, { fabric: v })}
                  />
                </TableCell>
                <TableCell>
                  <EditableCell
                    value={line.article_number}
                    onSave={(v) => updateLine(line.id, { article_number: v })}
                  />
                </TableCell>
                <TableCell>{statusBadge(line.status)}</TableCell>
                <TableCell>
                  <span className="text-xs text-gray-500">{line.notes}</span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Button
        variant="ghost"
        size="sm"
        className="mt-3 gap-2 text-gray-500 hover:text-gray-700"
        onClick={addRow}
      >
        <PlusCircle className="h-4 w-4" />
        Lägg till rad
      </Button>
    </div>
  );
}
