'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { UploadZone } from '@/components/UploadZone';
import { useOrderStore } from '@/lib/store';
import { enrichOrderData } from '@/lib/enrichOrderData';
import { toast } from '@/components/ui/use-toast';

export default function HomePage() {
  const router = useRouter();
  const { file, setFile, setOrder } = useOrderStore();
  const [loading, setLoading] = useState(false);

  const handleProcess = async () => {
    if (!file) return;
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/extract', { method: 'POST', body: formData });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? 'Okänt fel');
      }
      const raw = await res.json();
      const enriched = enrichOrderData(raw);
      setOrder(enriched);
      router.push('/verify');
    } catch (e) {
      toast({
        title: 'Fel vid bearbetning',
        description: (e as Error).message,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-8 bg-white">
      <div className="w-full max-w-xl">
        {/* Branding */}
        <div className="mb-10 text-center">
          <h1 className="text-4xl font-bold tracking-tight text-gray-900">Zilenzio</h1>
          <p className="mt-2 text-sm text-gray-500 tracking-widest uppercase">
            Inköpsorderverifiering
          </p>
        </div>

        {/* Upload zone */}
        <UploadZone onFileSelected={setFile} selectedFile={file} />

        {/* Action button */}
        <div className="mt-6">
          {loading ? (
            <div className="flex items-center justify-center gap-3 py-3 text-gray-500">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span className="text-sm">Analyserar dokument…</span>
            </div>
          ) : (
            <Button
              className="w-full bg-black text-white hover:bg-gray-800 h-11 text-sm font-medium"
              disabled={!file}
              onClick={handleProcess}
            >
              Bearbeta order
            </Button>
          )}
        </div>

        <p className="mt-4 text-center text-xs text-gray-400">
          Din PDF skickas till Claude AI för extraktion av orderrader
        </p>
      </div>
    </main>
  );
}
