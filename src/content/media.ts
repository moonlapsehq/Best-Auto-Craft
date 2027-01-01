// The clips on the workshop page. Each service's photos and video are uploaded in the dashboard.
import type { Pair } from './types.ts';

export const CLIP: Record<string, { alt: string; caption: Pair; width: number; height: number }> = {
  "wash-bay": { alt: "Two vans in the wash bay at night, spray in the air and a worker beside them", caption: ["Washing vans in our wash bay","वासिङ बेमा गाडी धुँदै"], width: 540, height: 960 },
  "underneath": { alt: "Two mechanics working under a van on the ramp", caption: ["Two mechanics working under a van","एउटै गाडीमुनि दुई मेकानिक"], width: 540, height: 960 },
  "yard": { alt: "Vans parked in the yard and under the workshop roof", caption: ["A look around our workshop","यार्डको एक झलक"], width: 540, height: 960 }
};
