export const VISITS_STORAGE_KEY = '@works-without-signal/visits-v1';

export const OUTCOMES = [
  'Order placed',
  'Follow-up needed',
  'No sale',
  'Shop closed',
  'Other',
];

export const COLORS = {
  ink: '#14251F',
  muted: '#68766F',
  green: '#286B50',
  greenDark: '#1E533E',
  greenLight: '#EAF4ED',
  canvas: '#F5F7F2',
  white: '#FFFFFF',
  border: '#E3E9E2',
  amber: '#8C5B13',
  amberLight: '#FFF4D8',
  red: '#A33F35',
  redLight: '#FCEAE7',
};

export function getLocalDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
