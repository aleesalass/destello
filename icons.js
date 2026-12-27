const ICONS = {
  meditar: '<circle cx="12" cy="5.5" r="2.2"/><path d="M4 19c2.6 0 4.2-1.5 5.200-3.600L12 10.500l2.800 4.900c1 2.100 2.600 3.600 5.200 3.600"/><path d="M8 19.500h8"/>',
  agradecer: '<path d="M12 20s-7-4.400-7-10a4 4 0 0 1 7-2.500A4 4 0 0 1 19 10c0 5.600-7 10-7 10z"/>',
  entrenar: '<path d="M6 8v8M3.500 10v4M18 8v8M20.500 10v4M6 12h12"/>',
  deep: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".8" fill="currentColor"/>',
  skool: '<path d="M12 16V5M7.500 9.500 12 5l4.500 4.500M5 19h14"/>',
  leer: '<path d="M4 5.500C6.500 4.500 9.500 4.500 12 6c2.500-1.500 5.500-1.500 8-.5V18c-2.500-1-5.500-1-8 .5-2.500-1.500-5.500-1.500-8-.5z"/><path d="M12 6v12.500"/>',
  dormir: '<path d="M19 14.500A7.500 7.500 0 0 1 9.500 5a7.500 7.500 0 1 0 9.500 9.500z"/>',
  movil: '<rect x="7" y="3" width="10" height="18" rx="2.200"/><path d="M11 18h2M4 4l16 16"/>',
  confort: '<path d="M12 21c4 0 6.500-2.600 6.500-6 0-2.500-1.400-4.200-2.700-5.600-.4 1.600-1.300 2.600-2.300 3 .5-3-.8-6.200-3.500-8.400C10 8 6 10.500 5.600 14.500 5.300 18 8 21 12 21z"/>',
  bolt: '<path d="M13 3 5 13.500h6L10 21l9-11h-6z"/>'
};
const svg = (n, extra = "") => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${ICONS[n]}</svg>`;

