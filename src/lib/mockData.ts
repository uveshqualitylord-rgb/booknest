// Shared types and UI constants for BookNest. All row data now lives in Supabase (see src/lib/mockStore.ts).

export type Role = 'customer' | 'provider' | 'admin';

export type BookingStatus =
'Pending' | 'Confirmed' | 'In Progress' | 'Completed' | 'Rejected' | 'Cancelled' | 'No-show';

export interface Service {
  id: string;
  uuid?: string;
  title: string;
  category: string;
  providerId: string;
  providerUuid?: string;
  providerName: string;
  providerImage: string;
  providerAlt: string;
  image: string;
  alt: string;
  price: number;
  durationMin: number;
  rating: number;
  reviewCount: number;
  nextAvailable: string;
  location: string;
  featured?: boolean;
  tags: string[];
  description?: string;
  active?: boolean;
  moderation?: 'Live' | 'Hidden' | 'Flagged';
  flagReason?: string;
}

export interface Review {
  id: string;
  author: string;
  authorImage: string;
  authorAlt: string;
  rating: number;
  date: string;
  text: string;
  helpful: number;
  serviceId?: string;
  providerId?: string;
}

export interface Booking {
  id: string;
  uuid?: string;
  serviceId: string;
  serviceTitle: string;
  providerId?: string;
  providerName: string;
  customerName: string;
  customerEmail: string;
  date: string;
  dateKey?: string;
  time: string;
  durationMin: number;
  price: number;
  status: BookingStatus;
  payment: PaymentStatus;
  reviewed?: boolean;
  image: string;
  alt: string;
  note?: string;
  expiresIn?: string;
  bookingFee?: number;
  amountPaid?: number;
  paidAt?: string;
  receiptNo?: string;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: 'Active' | 'Suspended' | 'Pending Approval';
  joined: string;
  bookings: number;
  avatar: string;
  alt: string;
}

export interface Provider {
  id: string;
  uuid?: string;
  userId?: string;
  name: string;
  headline: string;
  business: string;
  location: string;
  image: string;
  alt: string;
  rating: number;
  reviewCount: number;
  yearsExperience: number;
  bookingsDone: number;
  replyMinutes: number;
  bio: string;
  categories: string[];
  workDays: number[]; // 0 = Sun ... 6 = Sat
  closedDateKeys?: string[];
}

export const categories = [
'All',
'Massage & Spa',
'Home Cleaning',
'Tutoring',
'Personal Training',
'Hair & Beauty',
'Pet Care',
'Photography'];


export const timeSlots = [
'9:00 AM', '9:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
'12:00 PM', '1:00 PM', '1:30 PM', '2:00 PM', '2:30 PM', '3:00 PM',
'3:30 PM', '4:00 PM', '4:30 PM', '5:00 PM', '5:30 PM', '6:00 PM'];


export interface BookingDay {
  id: string;
  key: string;
  weekday: string;
  day: number;
  label: string;
  long: string;
  dow: number;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function toDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function formatLongDate(key: string): string {
  const [y, m, d] = key.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return `${WEEKDAYS[dt.getDay()]}, ${MONTHS[m - 1]} ${d}, ${y}`;
}

// Builds the next `count` bookable days starting today (call from effects / client-only code).
export function buildBookingDays(count = 7): BookingDay[] {
  const out: BookingDay[] = [];
  const base = new Date();
  for (let i = 0; i < count; i++) {
    const dt = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i);
    const key = toDateKey(dt);
    const weekday = WEEKDAYS[dt.getDay()];
    out.push({
      id: `d-${i}`,
      key,
      weekday,
      day: dt.getDate(),
      label: `${weekday}, ${MONTHS[dt.getMonth()]} ${dt.getDate()}`,
      long: formatLongDate(key),
      dow: dt.getDay()
    });
  }
  return out;
}

export const statusStyles: Record<BookingStatus, string> = {
  Pending: 'bg-warning/10 text-warning',
  Confirmed: 'bg-info/10 text-info',
  'In Progress': 'bg-primary/10 text-primary',
  Completed: 'bg-success/10 text-success',
  Rejected: 'bg-destructive/10 text-destructive',
  Cancelled: 'bg-muted text-muted-foreground',
  'No-show': 'bg-destructive/10 text-destructive'
};

export const roleHome: Record<Role, string> = {
  customer: '/customer-dashboard',
  provider: '/provider-dashboard',
  admin: '/admin-dashboard'
};
function demoCredentials(...args: any[]): any {
  // eslint-disable-next-line no-console
  console.warn('Placeholder: demoCredentials is not implemented yet.', args);
  return null;
}

export { demoCredentials };
function PaymentStatus(...args: any[]): any {
  // eslint-disable-next-line no-console
  console.warn('Placeholder: PaymentStatus is not implemented yet.', args);
  return null;
}

export { PaymentStatus };