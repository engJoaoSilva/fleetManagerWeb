export const formatMoney = (value: number) =>
  value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export const formatKm = (value: number) =>
  `${value.toLocaleString('pt-BR')} km`;

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('pt-BR');

// Converte texto digitado ("12,5" ou "12.5") em número
export const parseNumber = (text: string) => Number(text.replace(',', '.'));
