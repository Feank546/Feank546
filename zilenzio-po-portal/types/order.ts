export type LineStatus =
  | 'OK'
  | 'ARTICLE_RESOLVED'
  | 'PG_CORRECTED'
  | 'ARTICLE_NOT_FOUND'
  | 'FABRIC_UNKNOWN';

export interface OrderLine {
  id: string;              // unique row id (crypto.randomUUID())
  quantity: number;
  product_name: string;
  dimensions: string;
  fabric: string;
  article_number: string;
  status: LineStatus;
  notes: string;
}

export interface ExtractedOrder {
  customer: string;
  order_id: string | null;
  order_date: string | null;
  lines: OrderLine[];
}
