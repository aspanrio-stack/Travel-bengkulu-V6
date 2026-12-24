export const ISSUES = [
  'Saya ingin Update Armada dan jenis layanan',
  'Ada Halaman yang salah dan perlu direvisi.',
  'Website saya tidak bisa diakses atau bermasalah',
  'Masalah pembayaran',
  'Saya ingin menambah Qris di form pemesanan saya.',
  'Lainnya',
];

export type Ticket = {
  id: string;
  tenant_domain: string;
  client_name: string;
  selected_issues: string[];
  message: string;
  status: 'open' | 'replied' | 'closed';
  developer_reply: string | null;
  replied_at: string | null;
  is_read_by_client: boolean;
  created_at: string;
};

export const belumDibaca = (t: Ticket) => t.status === 'replied' && !t.is_read_by_client;
export const BUKA_FORM = 'bt:hubungi-developer';
