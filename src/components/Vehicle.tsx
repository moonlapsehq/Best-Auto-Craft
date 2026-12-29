import Image from 'next/image';
import { CAR, CAR_PANELS, PANELS, VAN } from '@/content/drawings.ts';
import { SERVICE_IDS, type ServiceId } from '@/content/services.ts';
import type { RideKind } from './ride.ts';

const RIDES = {
  hiace: { file: 'van', alt: 'Side view of a silver high-roof Toyota HiAce', parts: VAN, panels: PANELS },
  car: { file: 'car', alt: 'Side view of a white Hyundai Creta', parts: CAR, panels: CAR_PANELS }
};
const SIZES = '(max-width: 1000px) 100vw, 60vw';

interface Props {
  kind: RideKind;
  /** The parts that are lit. */
  on?: string[];
  /** False holds the x-ray back until the page is ready to scan. */
  scan?: boolean;
  /** Show the x-ray even when no lit part sits inside the bodywork. */
  xray?: boolean;
  /** Zoom in on a part at the front. */
  zoom?: boolean;
  still?: boolean;
  leaving?: boolean;
  /** Load the hidden vehicle's pictures too. */
  warm?: boolean;
  onSpot?: (id: ServiceId) => void;
  onHover?: (id: ServiceId | null) => void;
}

/** The van and the car, one shown at a time, with the lit parts drawn over them. */
export function Vehicle({ kind, on = [], scan = true, xray, zoom, still, leaving, warm, onSpot, onHover }: Props) {
  return (Object.keys(RIDES) as RideKind[]).map(k => {
    const { file, alt, parts, panels } = RIDES[k], hide = k !== kind;
    const seen = scan && (xray ?? on.some(id => parts[id as ServiceId]?.inside));
    const view = scan && zoom && on.length === 1 ? parts[on[0] as ServiceId]?.view : undefined;
    const loading = hide && !warm ? 'lazy' : 'eager';
    return (
      <div key={k} className={['stage', seen && 'xray', still && 'still', leaving && 'leaving'].filter(Boolean).join(' ')} data-ride={k} data-view={view} hidden={hide}>
        <div className="rig">
          <Image className="real" src={`/photos/${file}.webp`} alt={alt} width={1455} height={650} sizes={SIZES} loading={loading} />
          <svg className="coat" viewBox="80 215 1455 650" aria-hidden="true"><path fillRule="evenodd" d={panels} /></svg>
          <div className="ray"><Image src={`/photos/${file}-xray.webp`} alt="" width={1455} height={650} sizes={SIZES} loading={loading} /></div>
          <svg className="parts" viewBox="80 215 1455 650" aria-hidden="true">
            {SERVICE_IDS.map(id => <g key={id} data-s={id} className={`${parts[id].inside ? 'inside' : 'outside'}${on.includes(id) ? ' on' : ''}`} dangerouslySetInnerHTML={{ __html: parts[id].d }} />)}
          </svg>
          <i className="beam" />
          {onSpot && SERVICE_IDS.map(id => (
            <button key={id} className={`spot${on.includes(id) ? ' on' : ''}`} type="button" data-s={id} tabIndex={-1} aria-hidden="true"
              style={{ left: `${((parts[id].at[0] - 80) / 14.55).toFixed(2)}%`, top: `${((parts[id].at[1] - 215) / 6.5).toFixed(2)}%` }}
              onClick={() => onSpot(id)} onMouseEnter={() => onHover?.(id)} onMouseLeave={() => onHover?.(null)} />
          ))}
        </div>
      </div>
    );
  });
}
