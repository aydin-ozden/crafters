/**
 * Kaynak notları (yaklaşık, kamuya açık e-atık raporlarından derlenmiştir —
 * bağımsız doğrulanmamıştır, /etki sayfası sunum/demo amaçlıdır):
 *
 *  - CO2: UN Global E-waste Monitor ve genel yaşam döngüsü analizi (LCA)
 *    tahminlerine dayanan kaba bir ortalama. E-atığın gömülmek/yakılmak
 *    yerine geri kazanılması, ham metal madenciliğine kıyasla karbon
 *    tasarrufu sağlar.
 *  - Bakır/altın: baskılı devre kartı (PCB) hurdası için endüstri
 *    literatüründe sık atıfta bulunulan kaba yoğunluk değerleri (ör. "1 ton
 *    devre kartı hurdası, 17 tona kadar altın cevherinden daha fazla altın
 *    içerebilir" gibi yaygın referanslar).
 *
 * Gerçek bir çevresel iddia için bu katsayılar bağımsız kaynaklarla
 * doğrulanmalıdır; ASSUMPTIONS.md içinde de belirtilmiştir.
 */
export const CO2_KG_AVOIDED_PER_KG_EWASTE = 1.9;
export const COPPER_G_PER_KG_EWASTE = 130;
export const GOLD_G_PER_KG_EWASTE = 0.25;

export interface ImpactTotals {
  totalGrams: number;
  co2KgAvoided: number;
  copperGramsRecovered: number;
  goldGramsRecovered: number;
}

export function computeImpact(totalGrams: number): ImpactTotals {
  const kg = totalGrams / 1000;
  return {
    totalGrams,
    co2KgAvoided: Number((kg * CO2_KG_AVOIDED_PER_KG_EWASTE).toFixed(2)),
    copperGramsRecovered: Number((kg * COPPER_G_PER_KG_EWASTE).toFixed(1)),
    goldGramsRecovered: Number((kg * GOLD_G_PER_KG_EWASTE).toFixed(3)),
  };
}
