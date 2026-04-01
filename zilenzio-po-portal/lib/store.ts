import { create } from 'zustand';
import type { ExtractedOrder, OrderLine } from '@/types/order';

interface OrderStore {
  order: ExtractedOrder | null;
  file: File | null;
  fileUrl: string | null;
  setOrder: (order: ExtractedOrder) => void;
  setFile: (file: File) => void;
  updateLine: (id: string, updates: Partial<OrderLine>) => void;
  reset: () => void;
}

export const useOrderStore = create<OrderStore>((set) => ({
  order: null,
  file: null,
  fileUrl: null,
  setOrder: (order) => set({ order }),
  setFile: (file) =>
    set({
      file,
      fileUrl: URL.createObjectURL(file),
    }),
  updateLine: (id, updates) =>
    set((state) => ({
      order: state.order
        ? {
            ...state.order,
            lines: state.order.lines.map((l) =>
              l.id === id ? { ...l, ...updates } : l
            ),
          }
        : null,
    })),
  reset: () => set({ order: null, file: null, fileUrl: null }),
}));
