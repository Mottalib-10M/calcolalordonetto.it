import { describe, it, expect } from 'vitest';
import { calcolaPensione, COEFFICIENTI_TRASFORMAZIONE, COEFFICIENTI_TRASFORMAZIONE_2027 } from './finanz-engine';

// Coefficienti 2027-2028: tabella allegata al Decreto direttoriale Lavoro/MEF del 16 ottobre 2026 (letta il 2026-12-23).
// Ogni valore è 1 / divisore della stessa tabella, arrotondato a 3 decimali di percentuale.
const DIVISORI_2027: Record<number, number> = { 57: 24.080, 58: 23.507, 59: 22.929, 60: 22.345, 61: 21.756, 62: 21.163,
  63: 20.565, 64: 19.963, 65: 19.357, 66: 18.747, 67: 18.136, 68: 17.523, 69: 16.908, 70: 16.290, 71: 15.669 };

const base = { etaAttuale: 35, etaPensionamento: 67, ralAttuale: 35000, crescitaRALAnnua: 0.02,
  anniContributiVersati: 10, montanteAccumulato: 0, aliquotaContributiva: 0.33 };

describe('coefficienti di trasformazione', () => {
  it('tabella 2027-2028 = 1 / divisore del decreto', () => {
    for (const [eta, div] of Object.entries(DIVISORI_2027)) {
      expect(COEFFICIENTI_TRASFORMAZIONE_2027[+eta]).toBeCloseTo(1 / div, 5);
    }
    expect(COEFFICIENTI_TRASFORMAZIONE_2027[67]).toBe(0.05514);
  });
  it('tabella 2025-2026 invariata', () => {
    expect(COEFFICIENTI_TRASFORMAZIONE[57]).toBe(0.04204);
    expect(COEFFICIENTI_TRASFORMAZIONE[67]).toBe(0.05608);
    expect(COEFFICIENTI_TRASFORMAZIONE[71]).toBe(0.0651);
  });
  it('pensionamento nel 2026: coefficienti 2025-2026', () => {
    const r = calcolaPensione({ ...base, etaAttuale: 67, anniContributiVersati: 40, annoCorrente: 2026 });
    expect(r.coefficienteTrasformazione).toBe(0.05608);
    expect(r.pensioneAnnuaLorda).toBeCloseTo(r.montanteFinale * 0.05608, 2);
  });
  it('pensionamento dal 2027: coefficienti 2027-2028', () => {
    const tra1 = calcolaPensione({ ...base, etaAttuale: 66, annoCorrente: 2026 });   // 2027
    const oggi27 = calcolaPensione({ ...base, etaAttuale: 67, annoCorrente: 2027 }); // 2027
    const futuro = calcolaPensione({ ...base, annoCorrente: 2026 });                 // 2058
    for (const r of [tra1, oggi27, futuro]) {
      expect(r.coefficienteTrasformazione).toBe(0.05514);
      expect(r.pensioneAnnuaLorda).toBeCloseTo(r.montanteFinale * 0.05514, 2);
    }
    // il montante non dipende dalla tabella
    expect(futuro.montanteFinale).toBe(calcolaPensione({ ...base, annoCorrente: 2020, etaAttuale: 35 }).montanteFinale);
  });
  it('età fuori tabella riportata a 57-71 nelle due tabelle', () => {
    expect(calcolaPensione({ ...base, etaAttuale: 50, etaPensionamento: 57, annoCorrente: 2026 }).coefficienteTrasformazione).toBe(0.04153);
    expect(calcolaPensione({ ...base, etaAttuale: 71, etaPensionamento: 71, annoCorrente: 2026 }).coefficienteTrasformazione).toBe(0.0651);
  });
});
