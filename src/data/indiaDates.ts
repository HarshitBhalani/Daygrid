import type { ImportantDate } from '../types/planner';

export const INDIA_HOLIDAYS_2027: ImportantDate[] = [
  { id: 'in-hol-1', date: '2027-01-01', title: "New Year's Day", kind: 'holiday' },
  { id: 'in-hol-2', date: '2027-01-15', title: 'Makar Sankranti / Pongal', kind: 'holiday' },
  { id: 'in-hol-3', date: '2027-01-26', title: 'Republic Day', kind: 'holiday' },
  { id: 'in-hol-4', date: '2027-03-06', title: 'Maha Shivaratri', kind: 'holiday' },
  { id: 'in-hol-5', date: '2027-03-10', title: 'Eid-ul-Fitr (tentative)', kind: 'holiday' },
  { id: 'in-hol-6', date: '2027-03-22', title: 'Holi', kind: 'holiday' },
  { id: 'in-hol-7', date: '2027-03-26', title: 'Good Friday', kind: 'holiday' },
  { id: 'in-hol-8', date: '2027-04-15', title: 'Ram Navami', kind: 'holiday' },
  { id: 'in-hol-9', date: '2027-04-19', title: 'Mahavir Jayanti', kind: 'holiday' },
  { id: 'in-hol-10', date: '2027-05-17', title: 'Eid-ul-Adha (tentative)', kind: 'holiday' },
  { id: 'in-hol-11', date: '2027-05-20', title: 'Buddha Purnima', kind: 'holiday' },
  { id: 'in-hol-12', date: '2027-08-15', title: 'Independence Day', kind: 'holiday' },
  { id: 'in-hol-13', date: '2027-08-25', title: 'Janmashtami', kind: 'holiday' },
  { id: 'in-hol-14', date: '2027-10-02', title: 'Gandhi Jayanti', kind: 'holiday' },
  { id: 'in-hol-15', date: '2027-10-09', title: 'Dussehra', kind: 'holiday' },
  { id: 'in-hol-16', date: '2027-10-29', title: 'Diwali', kind: 'holiday' },
  { id: 'in-hol-17', date: '2027-11-14', title: 'Guru Nanak Jayanti', kind: 'holiday' },
  { id: 'in-hol-18', date: '2027-12-25', title: 'Christmas Day', kind: 'holiday' },
];

export const INDIA_TAX_DATES_2027: ImportantDate[] = [
  { id: 'in-tax-1', date: '2027-03-15', title: 'Advance Tax — Final Instalment (FY 26-27)', kind: 'tax' },
  { id: 'in-tax-2', date: '2027-03-31', title: 'Tax-saving investments deadline (FY 26-27)', kind: 'tax' },
  { id: 'in-tax-3', date: '2027-06-15', title: 'Advance Tax — Q1 (15%)', kind: 'tax' },
  { id: 'in-tax-4', date: '2027-07-31', title: 'ITR Filing deadline (Non-audit)', kind: 'tax' },
  { id: 'in-tax-5', date: '2027-09-15', title: 'Advance Tax — Q2 (45%)', kind: 'tax' },
  { id: 'in-tax-6', date: '2027-12-15', title: 'Advance Tax — Q3 (75%)', kind: 'tax' },
];

export interface LongWeekendSuggestion {
  label: string;
  dates: string;
  tip: string;
}

export const INDIA_LONG_WEEKENDS_2027: LongWeekendSuggestion[] = [
  { label: 'New Year Escape', dates: 'Fri 1 Jan – Sun 3 Jan', tip: 'No leave needed (3 days)' },
  { label: 'Pongal / Sankranti', dates: 'Fri 15 Jan – Sun 17 Jan', tip: 'No leave needed (3 days)' },
  { label: 'Republic Day Break', dates: 'Sat 23 Jan – Tue 26 Jan', tip: 'Take Mon 25 Jan off (4 days)' },
  { label: 'Holi + Good Friday', dates: 'Sat 20 Mar – Sun 28 Mar', tip: 'Take Tue–Thu off (9 days)' },
  { label: 'Diwali Long Weekend', dates: 'Fri 29 Oct – Sun 31 Oct', tip: 'No leave needed (3 days)' },
  { label: 'Christmas Weekend', dates: 'Fri 24 Dec – Sun 26 Dec', tip: 'Take Fri 24 Dec off (3 days)' },
];
