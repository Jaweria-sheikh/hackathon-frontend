import { Wind, Wrench, Zap, Sparkles, Hammer, PaintRoller, Stethoscope, Syringe, Activity, FlaskConical, HeartHandshake, Droplets } from 'lucide-react';

export const ICONS = { wind: Wind, wrench: Wrench, zap: Zap, sparkles: Sparkles, hammer: Hammer, paint: PaintRoller, stethoscope: Stethoscope, syringe: Syringe, activity: Activity, flask: FlaskConical, care: HeartHandshake, droplets: Droplets };

export const STATUS_STYLE = {
  Requested: 'bg-amber-100 text-amber-800 ring-amber-200',
  Accepted: 'bg-sky-100 text-sky-800 ring-sky-200',
  'On the way': 'bg-indigo-100 text-indigo-800 ring-indigo-200',
  'In Progress': 'bg-violet-100 text-violet-800 ring-violet-200',
  Completed: 'bg-emerald-100 text-emerald-800 ring-emerald-200',
  Cancelled: 'bg-rose-100 text-rose-800 ring-rose-200',
};
export const FLOW = ['Requested', 'Accepted', 'On the way', 'In Progress', 'Completed'];
export const NEXT = { Requested: ['Accepted', 'Cancelled'], Accepted: ['On the way', 'Cancelled'], 'On the way': ['In Progress'], 'In Progress': ['Completed'] };

export const CITIES = {
  Karachi: ['DHA', 'Clifton', 'Gulshan-e-Iqbal', 'North Nazimabad', 'PECHS', 'Saddar', 'Gulistan-e-Johar', 'Malir'],
  Lahore: ['DHA', 'Gulberg', 'Johar Town', 'Model Town', 'Bahria Town', 'Wapda Town'],
  Islamabad: ['F-7', 'F-10', 'G-11', 'E-11', 'I-8', 'Bahria Town'],
  Rawalpindi: ['Saddar', 'Satellite Town', 'Chaklala', 'Bahria Town'],
  Faisalabad: ['Madina Town', 'Peoples Colony', 'D Ground'],
};

export const money = (n) => `Rs. ${Number(n || 0).toLocaleString('en-PK')}`;
export const fmtDateTime = (d) => new Date(d).toLocaleString('en-PK', { dateStyle: 'medium', timeStyle: 'short' });
export const fmtDay = (d) => new Date(`${d}T00:00:00`).toLocaleDateString('en-PK', { dateStyle: 'medium' });
export const fmtTime = (t) => { const [h, m] = t.split(':'); const hh = Number(h); return `${((hh + 11) % 12) + 1}:${m} ${hh >= 12 ? 'PM' : 'AM'}`; };

export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
export const isPkPhone = (v) => /^(\+92|0)3\d{9}$/.test(v.replace(/[\s-]/g, ''));
