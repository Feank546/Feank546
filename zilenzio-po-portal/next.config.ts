import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Turbopack is the default bundler in Next.js 16
  // PdfPanel is loaded with dynamic({ ssr: false }) to prevent
  // pdfjs-dist from being included in the server bundle (no canvas needed)
  turbopack: {},
};

export default nextConfig;
