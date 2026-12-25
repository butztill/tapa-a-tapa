import { useEffect } from 'react';
import { RARITY_NAMES, type PetCatch } from '../lib/pets';
import { navigate } from '../lib/router';
import { playSound, vibrate } from '../lib/sound';
import { AudioButton } from './common';
import { PetArt } from './PetArt';
import { PetStamp } from './PetStamp';

/** Der Stempel landet, wenn das Pet zu sehen ist (passend zu pets.css) */
const STAMP_MS = 1100;

const headline = ({ news, n }: PetCatch) => (news === 'pet' ? 'Neues Pet!' : news === 'stamp' ? 'Neuer Stempel!' : `Schon zum ${n}. Mal`);

/** Belohnung auf der Ergebnisseite: erst die Silhouette, dann das Pet, dann der Stempel */
export function PetReveal({ got }: { got: PetCatch }) {
  const { pet, rarity } = got;
  useEffect(() => {
    const t = setTimeout(() => {
      vibrate(30);
      if (rarity === 'e' || rarity === 'l') playSound('rare');
    }, STAMP_MS);
    return () => clearTimeout(t);
  }, [rarity]);
  return (
    <section className={`card pet-reveal stamp-${rarity}`} aria-label={`${headline(got)} ${pet.es}, ${RARITY_NAMES[rarity]}`}>
      <div className="pet-stage">
        <PetArt id={pet.id} />
        <PetStamp r={rarity} label />
      </div>
      <strong className="pet-news">{headline(got)}</strong>
      <div className="pet-name">
        <span lang="es">{pet.es}</span>
        <AudioButton text={pet.es} size="sm" />
      </div>
      <div className="small muted">{pet.de}</div>
      <button className="link-btn" onClick={() => navigate('/sammelheft')}>
        Zum Sammelheft
      </button>
    </section>
  );
}
