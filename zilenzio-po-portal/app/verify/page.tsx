'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { ArrowLeft, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { OrderTable } from '@/components/OrderTable';
import { useOrderStore } from '@/lib/store';
import { exportOrderToExcel } from '@/lib/exportToExcel';

// Load PDF viewer only on client side — pdfjs-dist requires browser APIs (canvas)
const PdfPanel = dynamic(() => import('@/components/PdfPanel').then((m) => m.PdfPanel), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center text-sm text-gray-400">
      Laddar PDF-visaren…
    </div>
  ),
});

export default function VerifyPage() {
  const router = useRouter();
  const { order, fileUrl, reset } = useOrderStore();

  useEffect(() => {
    if (!order || !fileUrl) {
      router.replace('/');
    }
  }, [order, fileUrl, router]);

  if (!order || !fileUrl) return null;

  const handleBack = () => {
    reset();
    router.push('/');
  };

  return (
    <div className="flex h-screen overflow-hidden bg-white">
      {/* Left panel — PDF viewer */}
      <div className="w-1/2 flex flex-col border-r border-gray-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 flex-shrink-0">
          <h2 className="text-sm font-medium text-gray-700">Original dokument</h2>
        </div>
        <div className="flex-1 overflow-hidden">
          <PdfPanel fileUrl={fileUrl} />
        </div>
      </div>

      {/* Right panel — Verification */}
      <div className="w-1/2 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-200 flex-shrink-0">
          <h2 className="text-sm font-medium text-gray-700">Verifiering</h2>
          <Badge variant="outline" className="text-xs">
            {order.customer}
          </Badge>
          {order.order_date && (
            <span className="text-xs text-gray-400 ml-auto">{order.order_date}</span>
          )}
        </div>

        {/* Summary card */}
        <div className="px-6 pt-4 flex-shrink-0">
          <Card className="shadow-none">
            <CardContent className="py-3 px-4">
              <div className="grid grid-cols-3 gap-4 text-xs">
                <div>
                  <p className="text-gray-400 uppercase tracking-wide mb-1">Kund</p>
                  <p className="font-medium text-gray-900">{order.customer}</p>
                </div>
                <div>
                  <p className="text-gray-400 uppercase tracking-wide mb-1">Order-ID</p>
                  <p className="font-medium text-gray-900">{order.order_id ?? '—'}</p>
                </div>
                <div>
                  <p className="text-gray-400 uppercase tracking-wide mb-1">Datum</p>
                  <p className="font-medium text-gray-900">{order.order_date ?? '—'}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Order table — scrollable */}
        <div className="flex-1 overflow-auto px-6 py-4">
          <OrderTable />
        </div>

        {/* Footer actions */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 flex-shrink-0">
          <Button variant="ghost" size="sm" onClick={handleBack} className="gap-2 text-gray-600">
            <ArrowLeft className="h-4 w-4" />
            Tillbaka
          </Button>
          <Button
            className="bg-black text-white hover:bg-gray-800 gap-2"
            onClick={() => exportOrderToExcel(order)}
          >
            <Download className="h-4 w-4" />
            Exportera till Excel
          </Button>
        </div>
      </div>
    </div>
  );
}
