/**
 * Sensör Matematiği — Mobil
 *
 * Backend (analysis/utils.ts) ve web (sensorMath.ts) ile aynı matematiği
 * kullanır. Üç platformda tutarlı yorumlama sağlar.
 */

/** Yerçekimi ivmesi (m/s²). */
export const GRAVITY = 9.81;

/** Düşme tespit eşikleri — backend env varsayılanlarıyla aynı. */
export const FALL_THRESHOLD = 25;
export const FALL_CRITICAL_THRESHOLD = 40;

/** 3 eksenli vektör büyüklüğü: |a| = √(x² + y² + z²) */
export function magnitude3D(data: {
  x?: number;
  y?: number;
  z?: number;
}): number {
  const { x = 0, y = 0, z = 0 } = data;
  return Math.sqrt(x * x + y * y + z * z);
}

/** Hareket yoğunluğu seviyesi. */
export type MotionLevel = 'still' | 'normal' | 'intense' | 'impact';

/**
 * İvme büyüklüğünü insan-anlamlı bir hareket seviyesine çevir.
 *
 * - still:   cihaz neredeyse sabit (~yerçekimi)
 * - normal:  normal hareket (yürüme vb.)
 * - intense: yoğun hareket (koşma, ani hareket)
 * - impact:  düşme/darbe seviyesinde
 */
export function classifyMotion(magnitude: number): MotionLevel {
  if (magnitude >= FALL_THRESHOLD) return 'impact';
  if (magnitude >= 18) return 'intense';
  if (magnitude >= 11) return 'normal';
  return 'still';
}

/** Hareket seviyesinin kullanıcıya gösterilecek Türkçe etiketi. */
export function motionLabel(level: MotionLevel): string {
  switch (level) {
    case 'impact':
      return 'Güçlü darbe';
    case 'intense':
      return 'Yoğun hareket';
    case 'normal':
      return 'Normal hareket';
    case 'still':
      return 'Durağan';
  }
}
