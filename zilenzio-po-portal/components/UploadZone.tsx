'use client';

import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { FileText, CheckCircle2, Upload } from 'lucide-react';
import { cn } from '@/lib/utils';

interface UploadZoneProps {
  onFileSelected: (file: File) => void;
  selectedFile: File | null;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function UploadZone({ onFileSelected, selectedFile }: UploadZoneProps) {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        onFileSelected(acceptedFiles[0]);
      }
    },
    [onFileSelected]
  );

  const { getRootProps, getInputProps, isDragActive, fileRejections } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    maxFiles: 1,
    maxSize: 20 * 1024 * 1024,
  });

  const hasError = fileRejections.length > 0;

  return (
    <div
      {...getRootProps()}
      className={cn(
        'relative flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-10 cursor-pointer transition-colors',
        isDragActive
          ? 'border-gray-400 bg-gray-50'
          : selectedFile
            ? 'border-green-300 bg-green-50'
            : hasError
              ? 'border-red-300 bg-red-50'
              : 'border-gray-300 bg-white hover:bg-gray-50'
      )}
    >
      <input {...getInputProps()} />

      {selectedFile ? (
        <div className="flex flex-col items-center gap-3 text-center">
          <CheckCircle2 className="h-10 w-10 text-green-500" />
          <div>
            <p className="text-sm font-medium text-gray-900">{selectedFile.name}</p>
            <p className="text-xs text-gray-500 mt-0.5">{formatBytes(selectedFile.size)}</p>
          </div>
          <p className="text-xs text-gray-400">Klicka eller dra för att byta fil</p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 text-center">
          {isDragActive ? (
            <Upload className="h-10 w-10 text-gray-400" />
          ) : (
            <FileText className="h-10 w-10 text-gray-300" />
          )}
          <div>
            <p className="text-sm font-medium text-gray-700">
              {isDragActive ? 'Släpp filen här' : 'Dra och släpp en PDF här, eller klicka för att välja'}
            </p>
            <p className="text-xs text-gray-400 mt-1">Endast PDF-filer, max 20 MB</p>
          </div>
        </div>
      )}

      {hasError && (
        <p className="mt-3 text-xs text-red-500">
          {fileRejections[0]?.errors[0]?.message ?? 'Ogiltig fil'}
        </p>
      )}
    </div>
  );
}
