export interface LedgerEntry {
  id: string;
  date: string;       // YYYY-MM-DD format
  media: string;      // e.g., Cash, SeaBank, Buku Agen, Digipost, Save Plus, ABC Reload, etc.
  customer: string;   // Pelanggan name or details
  modal: number;      // Capital cost
  harga: number;      // Selling price
  keuntungan: number; // profit (harga - modal)
}
