import { COURSE } from '@course';
import { useCallback, useState } from 'react';
import { AudioButton, Icon, Modal } from '../components/common';
import { PetArt } from '../components/PetArt';
import { PetStamp } from '../components/PetStamp';
import { PETS, PET_GROUPS, RARITIES, RARITY_NAMES, bestRarity, oddsFor, petLevel, petsFound, stampsFound, type Pet, type PetGroup, type Rarity } from '../lib/pets';
import { useAppState, type PetCounts } from '../lib/store';
import { LearnTabs, TopStats } from './Learn';

const summary = (counts: PetCounts) =>
  RARITIES.filter((r) => counts[r])
    .map((r) => `${RARITY_NAMES[r]} ${counts[r]}-mal`)
    .join(', ');

/** Alle fünf Stempel eines Pets, darunter die Anzahl */
function Stamps({ counts }: { counts: PetCounts }) {
  return (
    <span className="pet-stamps">
      {RARITIES.map((r) => (
        <span key={r} className={counts[r] ? 'got' : ''}>
          <PetStamp r={r} off={!counts[r]} />
          <span className="pet-count">{counts[r] ? `×${counts[r]}` : '–'}</span>
        </span>
      ))}
    </span>
  );
}

function PetCard({ pet, counts, nr, onOpen }: { pet: Pet; counts?: PetCounts; nr: number; onOpen: () => void }) {
  return (
    <button className={`pet-card ${counts ? '' : 'missing'}`} disabled={!counts} onClick={onOpen} aria-label={counts ? `${pet.es}: ${summary(counts)}` : `Pet Nummer ${nr}, noch nicht gefunden`}>
      <span className="pet-nr">{nr}</span>
      <PetArt id={pet.id} />
      <span className="pet-title" lang={counts ? 'es' : undefined}>
        {counts ? pet.es : '???'}
      </span>
      <Stamps counts={counts || {}} />
    </button>
  );
}

function PetDetail({ pet, counts, onClose }: { pet: Pet; counts: PetCounts; onClose: () => void }) {
  const [shown, setShown] = useState<Rarity>(() => bestRarity(counts));
  return (
    <Modal onClose={onClose}>
      <div className="pet-detail">
        <button className="icon-btn pet-close" onClick={onClose} aria-label="Schließen">
          <Icon name="close" />
        </button>
        <div className="pet-stage">
          <PetArt id={pet.id} />
          <PetStamp r={shown} label />
        </div>
        <div className="pet-name">
          <span lang="es">{pet.es}</span>
          <AudioButton text={pet.es} size="sm" />
        </div>
        <div className="muted">{pet.de}</div>
        <p>{pet.textDe}</p>
        <div className="pet-text-es">
          <p lang="es">{pet.textEs}</p>
          <AudioButton text={pet.textEs} size="sm" />
        </div>
        <div className="pet-pick">
          {RARITIES.map((r) => (
            <button key={r} className={r === shown ? 'on' : ''} aria-pressed={r === shown} disabled={!counts[r]} onClick={() => setShown(r)}>
              <PetStamp r={r} off={!counts[r]} />
              <span className="tiny">{RARITY_NAMES[r]}</span>
              <strong>×{counts[r] || 0}</strong>
            </button>
          ))}
        </div>
      </div>
    </Modal>
  );
}

/** Das Sammelheft: je Gruppe eine Seite, zu jedem Pet die Stempel mit Anzahl */
export function PetsScreen() {
  const state = useAppState((s) => s);
  const pets = state.pets || {};
  const [page, setPage] = useState<PetGroup>(PET_GROUPS[0].id);
  const [open, setOpen] = useState<Pet | null>(null);
  const close = useCallback(() => setOpen(null), []);
  const level = petLevel(state);
  const found = petsFound(state);
  return (
    <div className="screen">
      <header className="home-head">
        <span className="brand-mark" role="img" aria-label={COURSE.name}>{COURSE.mark}</span>
        <TopStats />
      </header>
      <LearnTabs on="pets" />

      <div className="pet-total">
        <div>
          <strong>
            {found}/{PETS.length}
          </strong>
          <span className="small muted">Pets gefunden</span>
        </div>
        <div>
          <strong>
            {stampsFound(state)}/{PETS.length * RARITIES.length}
          </strong>
          <span className="small muted">Stempel gesammelt</span>
        </div>
      </div>
      {found === 0 && <p className="small center-text pet-hint">Schaffe eine Lektion oder ein Minispiel, dann zieht hier dein erstes Pet ein.</p>}

      <div className="booklet">
        <div className="booklet-tabs" role="tablist" aria-label="Seiten im Sammelheft">
          {PET_GROUPS.map((g) => (
            <button key={g.id} role="tab" aria-selected={page === g.id} className={page === g.id ? 'on' : ''} onClick={() => setPage(g.id)}>
              {g.short}
              <span className="tiny">
                {PETS.filter((p) => p.group === g.id && pets[p.id]).length}/{PETS.filter((p) => p.group === g.id).length}
              </span>
            </button>
          ))}
        </div>
        <div className="booklet-page" key={page}>
          <h2>{PET_GROUPS.find((g) => g.id === page)!.title}</h2>
          {PETS.map((p, i) => p.group === page && <PetCard key={p.id} pet={p} counts={pets[p.id]} nr={i + 1} onOpen={() => setOpen(p)} />)}
        </div>
      </div>

      <div className="card pet-odds">
        <h3>Deine Chancen in {COURSE.level(level)}</h3>
        {RARITIES.map((r, i) => (
          <div key={r} className="pet-odd">
            <PetStamp r={r} />
            <span>{RARITY_NAMES[r]}</span>
            <strong>{oddsFor(level)[i]} %</strong>
          </div>
        ))}
        <p className="small muted">{level < 4 ? 'Mit jeder Stufe im Kurs werden seltene Stempel wahrscheinlicher.' : 'Besser werden die Chancen nicht: Du bist auf der höchsten Stufe.'}</p>
      </div>

      {open && pets[open.id] && <PetDetail pet={open} counts={pets[open.id]} onClose={close} />}
    </div>
  );
}
