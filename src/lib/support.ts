import { Resend } from 'resend';
import { getSupabaseAdmin } from './supabase/admin';
import { BillingError, log } from './billing';
import { DEVELOPER_EMAIL } from './billingEmail';

export const CLIENT_NAME = process.env.CLIENT_NAME || 'Bengkulu Travel';
const BASE = process.env.NEXT_PUBLIC_SITE_URL || 'https://bengkulutravel.com';
export const TENANT = process.env.TENANT_DOMAIN || new URL(BASE).host;

export function db() {
  const sb = getSupabaseAdmin();
  if (!sb) throw new BillingError('Supabase belum dikonfigurasi (NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY)');
  return sb.from('support_tickets');
}

export function cek<T>(r: { data: T; error: { message: string } | null }): T {
  if (r.error) {
    console.error('[tickets]', r.error.message);
    throw new BillingError('Database tiket bermasalah. Pastikan supabase/support_tickets.sql sudah dijalankan.');
  }
  return r.data;
}

/** Email teks biasa. Gagal kirim tidak membatalkan tiket. */
export async function kirimEmail(to: string, subject: string, text: string) {
  try {
    if (!process.env.RESEND_API_KEY) throw new Error('RESEND_API_KEY belum diatur');
    const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
      from: process.env.EMAIL_FROM || 'noreply@bengkulutravel.com', to: [to], subject, text,
    });
    if (error) throw new Error(error.message);
    return true;
  } catch (e) {
    console.error('[ticket-email]', e);
    await log(`Email tiket GAGAL: ${e instanceof Error ? e.message : 'tidak diketahui'}`).catch(() => {});
    return false;
  }
}

export const emailDeveloper = () => process.env.DEVELOPER_EMAIL || DEVELOPER_EMAIL;
export const urlSitus = BASE;
