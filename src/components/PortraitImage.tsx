import { useState } from 'react';
import { Crown } from 'lucide-react';
import { AdvisorId } from '../game/types';
import { ADVISORS } from '../game/deck';

import vizierImg from '../assets/images/portrait_vizier.jpg';
import generalImg from '../assets/images/portrait_general.jpg';
import merchantImg from '../assets/images/portrait_merchant.jpg';
import scholarImg from '../assets/images/portrait_scholar.jpg';
import envoyImg from '../assets/images/portrait_envoy.jpg';

const PORTRAIT_MAP: Record<AdvisorId, string> = {
  vizier: vizierImg,
  general: generalImg,
  merchant: merchantImg,
  scholar: scholarImg,
  envoy: envoyImg,
};

interface PortraitImageProps {
  advisor: AdvisorId;
  className?: string;
}

export function PortraitImage({ advisor, className = '' }: PortraitImageProps) {
  const [failed, setFailed] = useState(false);
  const profile = ADVISORS[advisor];

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-800 via-slate-900 to-slate-950 text-amber-300/90 ${className}`}
        role="img"
        aria-label={profile.portraitAlt}
      >
        <Crown className="h-10 w-10 mb-2 opacity-80" strokeWidth={1.5} />
        <span className="font-display text-xs tracking-wide text-amber-100/80 px-2 text-center">
          {profile.name}
        </span>
      </div>
    );
  }

  return (
    <img
      src={PORTRAIT_MAP[advisor]}
      alt={profile.portraitAlt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover object-top select-none pointer-events-none ${className}`}
      draggable={false}
    />
  );
}
