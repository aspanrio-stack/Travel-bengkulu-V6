/**
 * app/api/admin/orders/route.ts
 *
 * GET  /api/admin/orders  — Ambil semua pesanan (hanya admin)
 * POST /api/admin/orders  — Simpan pesanan baru + kirim WA notifikasi
 *
 * FIX: await WA sebelum return response agar tidak terbunuh Vercel serverless
 */

import { transaksiTerkunci } from '@/lib/billing';
import { NextRequest, NextResponse } from 'next/server';
import { getAllOrders, saveOrder, deleteOrderById, Order } from '@/lib/orders';
import { revokeTicketByOrder } from '@/lib/tickets';
import { autoConfirmDueOrders } from '@/lib/auto-confirm';
import { getSession } from '@/lib/auth';
import { getCurrentUser } from '@/lib/supabase/server';
import {
  sendWA,
  sendWABulk,
  ADMIN_NUMBERS,
  msgPemesanTerima,
  msgAdminPesananBaru,
} from '@/lib/fonnte';
import { v4 as uuidv4 } from 'uuid';
import { ROUTES } from '@/lib/routes';
import { DATE_RE, isDeparturePast, todayWib } from '@/lib/booking-time';

// ─────────────────────────────────────────────
// GET — Daftar semua pesanan (hanya admin)
// ─────────────────────────────────────────────
export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    // Tunai: otomatis 'success' 2 jam setelah jadwal keberangkatan
    const orders = await autoConfirmDueOrders(await getAllOrders());
    return NextResponse.json({ orders });
  } catch (error) {
    console.error('Get orders error:', error);
    return NextResponse.json({ error: 'Gagal mengambil data pesanan' }, { status: 500 });
  }
}

// ─────────────────────────────────────────────
// POST — Simpan pesanan baru + kirim WA
// ─────────────────────────────────────────────
export async function POST(req: NextRequest) {
  const terkunci = await transaksiTerkunci();
  if (terkunci) return terkunci;

  try {
    const body = await req.json();
    const {
      name, phone, email, routeId, route,
      date, departureTime, passengers,
      pickup, dropoff,
      harga, kodeUnik, total, paymentMethod,
      gpsLat, gpsLng,
    } = body;

    // Buat link Google Maps jika koordinat GPS tersedia
    const gpsLink = (gpsLat && gpsLng)
      ? `https://maps.google.com/?q=${gpsLat},${gpsLng}`
      : null;

    if (!name || !phone || !route || !total) {
      return NextResponse.json({ error: 'Data tidak lengkap' }, { status: 400 });
    }

    // ── Tolak jadwal yang sudah lewat (WIB) ──
    // Tiket dikirim otomatis X jam setelah jadwal, jadi jadwal yang sudah lewat tidak boleh dipesan.
    // Jam dicek untuk rute berjam tetap & penerbangan keberangkatan (crp-bnd); lainnya hanya tanggal.
    if (typeof date === 'string' && DATE_RE.test(date)) {
      const rt = ROUTES.find(r => r.id === routeId);
      const checkTime = !!rt?.departureTimes?.length || routeId === 'crp-bnd';
      if (isDeparturePast(date, checkTime ? String(departureTime || '') : undefined)) {
        const todayOrder = date === todayWib();
        return NextResponse.json(
          { error: todayOrder
              ? 'Jam keberangkatan sudah lewat. Pilih jam yang masih tersedia atau ganti tanggal.'
              : 'Tanggal keberangkatan sudah lewat. Pilih tanggal hari ini atau setelahnya.' },
          { status: 400 }
        );
      }
    }

    // ── Buat objek pesanan ──
    const order: Order = {
      id: uuidv4().split('-')[0].toUpperCase() + Date.now().toString().slice(-4),
      name,
      phone,
      email: email || '',
      route,
      routeId: routeId || '',
      date,
      departureTime: departureTime || '',
      passengers: parseInt(passengers) || 1,
      pickup,
      dropoff: dropoff || '',
      harga: parseInt(harga) || 0,
      kodeUnik: parseInt(kodeUnik) || 0,
      total: parseInt(total) || 0,
      status: 'pending',
      paymentMethod: (paymentMethod === 'tunai' ? 'tunai' : 'qris') as 'qris' | 'tunai',
      createdAt: new Date().toISOString(),
    };

    // ── Simpan ke Redis ──
    const user = await getCurrentUser().catch(() => null);
    if (user) order.userId = user.id;
    await saveOrder(order);

    // ── Susun data untuk template WA ──
    const bookingData = {
      id:            order.id,
      name:          order.name,
      phone:         order.phone,
      email:         order.email || undefined,
      route:         order.route,
      date:          order.date,
      departureTime: order.departureTime || undefined,
      passengers:    order.passengers,
      pickup:        order.pickup,
      dropoff:       order.dropoff || undefined,
      total:         order.total,
      paymentMethod: order.paymentMethod,
      // GPS: ada jika user mengizinkan share lokasi, null jika tidak
      gpsLink:       gpsLink ?? undefined,
    };

    // ── Kirim WA — await dulu sebelum return ──
    // PENTING: Vercel serverless mati setelah return, jadi harus await di sini
    await Promise.allSettled([
      sendWA(order.phone, msgPemesanTerima(bookingData)),
      sendWABulk(ADMIN_NUMBERS, msgAdminPesananBaru(bookingData)),
    ]);

    return NextResponse.json({ success: true, orderId: order.id });

  } catch (error) {
    console.error('Save order error:', error);
    return NextResponse.json({ error: 'Gagal menyimpan pesanan' }, { status: 500 });
  }
}

// ─────────────────────────────────────────────
// DELETE — Hapus permanen satu pesanan (hanya admin), mis. data demo
// ─────────────────────────────────────────────
export async function DELETE(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const orderId = req.nextUrl.searchParams.get('id');
    if (!orderId) return NextResponse.json({ error: 'id diperlukan' }, { status: 400 });
    const ok = await deleteOrderById(orderId);
    if (!ok) return NextResponse.json({ error: 'Pesanan tidak ditemukan' }, { status: 404 });
    await revokeTicketByOrder(orderId);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete order error:', error);
    return NextResponse.json({ error: 'Gagal menghapus pesanan' }, { status: 500 });
  }
}
