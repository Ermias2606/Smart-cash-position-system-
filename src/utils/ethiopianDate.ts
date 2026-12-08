/**
 * Ethiopian Calendar Converter
 * Converts Gregorian YYYY-MM-DD date to Ethiopian Calendar (E.C.)
 */
export function gregorianToEthiopian(dateStr: string): string {
  if (!dateStr) return '';
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || isNaN(parts[0]) || isNaN(parts[1]) || isNaN(parts[2])) {
    return '';
  }
  const [y, m, d] = parts;
  let ethYear = y - 8;
  const isLeapYear = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  const ethMonthNames = [
    'Meskerem',
    'Tikimt',
    'Hidar',
    'Tahsas',
    'Tir',
    'Yakatit',
    'Magabit',
    'Miyazya',
    'Ginbot',
    'Sene',
    'Hamle',
    'Nehase',
    'Pagume',
  ];

  const dateObj = new Date(y, m - 1, d);
  const jan1 = new Date(y, 0, 1);
  const dayOfYear = Math.floor((dateObj.getTime() - jan1.getTime()) / (24 * 60 * 60 * 1000)) + 1;

  let ethMonth = 0;
  let ethDay = 0;

  if (dayOfYear >= 254 + (isLeapYear ? 1 : 0)) {
    ethYear = y - 7;
    const mesk1 = 254 + (isLeapYear ? 1 : 0);
    const diff = dayOfYear - mesk1;
    ethMonth = Math.floor(diff / 30) + 1;
    ethDay = (diff % 30) + 1;
  } else {
    ethYear = y - 8;
    const diff = dayOfYear + (isLeapYear ? 111 : 110);
    ethMonth = Math.floor(diff / 30) + 1;
    ethDay = (diff % 30) + 1;
  }

  if (ethMonth > 13) ethMonth = 13;
  return `${ethMonthNames[ethMonth - 1] || 'Meskerem'} ${ethDay}, ${ethYear} E.C.`;
}

export function formatETB(val: number | string | undefined | null): string {
  const n = typeof val === 'number' ? val : parseFloat(String(val || 0).replace(/,/g, '')) || 0;
  return n.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function parseNum(val: unknown): number {
  if (typeof val === 'number') return isNaN(val) ? 0 : val;
  const clean = String(val || '').replace(/,/g, '').trim();
  const res = parseFloat(clean);
  return isNaN(res) ? 0 : res;
}
