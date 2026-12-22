'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { apiFetch, apiGet } from '@/lib/api';

const GROUPS = [
  {
    key: 'torso_size',
    label: 'Haut du corps',
    fields: [
      { key: 'height', label: 'Stature', help: 'Pieds nus, mesure du sommet de la tête au sol.' },
      { key: 'head', label: 'Tour de tête', help: 'Autour du front, au-dessus des oreilles.' },
      { key: 'neck', label: 'Tour de cou', help: 'Autour de la base du cou, sans serrer.' },
      { key: 'shoulders', label: 'Largeur des épaules', help: 'Dans le dos, entre les pointes des épaules.' },
      { key: 'chest', label: 'Tour de poitrine', help: 'À l’endroit le plus fort, ruban horizontal.' },
      { key: 'underbust', label: 'Tour sous poitrine', help: 'Juste sous la poitrine, ruban horizontal.' },
      { key: 'waist', label: 'Tour de taille', help: 'Autour du creux naturel de la taille, sans rentrer le ventre.' },
      { key: 'upper_arm', label: 'Tour de bras', help: 'Autour de la partie la plus large du haut du bras.' },
      { key: 'arm_length', label: 'Longueur de bras', help: 'De la pointe de l’épaule au poignet, bras légèrement plié.' },
      { key: 'wrist', label: 'Tour de poignet', help: 'Autour du poignet, au niveau de l’os.' },
    ],
  },
  {
    key: 'legs_size',
    label: 'Bas du corps',
    fields: [
      { key: 'hips', label: 'Tour de hanches', help: 'Autour du bassin et des fesses à l’endroit le plus fort.' },
      { key: 'thigh', label: 'Tour de cuisse', help: 'Autour de la partie la plus large de la cuisse.' },
      { key: 'inseam', label: 'Entrejambe', help: 'De l’entrejambe jusqu’au sol, pieds nus.' },
      { key: 'leg_length', label: 'Longueur de jambe', help: 'Sur le côté, de la taille naturelle jusqu’au sol.' },
      { key: 'calf', label: 'Tour de mollet', help: 'Autour de la partie la plus large du mollet.' },
      { key: 'ankle', label: 'Tour de cheville', help: 'Autour de la partie la plus fine de la cheville.' },
      { key: 'foot_length', label: 'Longueur du pied', help: 'Du talon à l’orteil le plus long, pied posé au sol.' },
    ],
  },
] as const;

type MeasurementKey = typeof GROUPS[number]['fields'][number]['key'];
type Values = Partial<Record<MeasurementKey | 'feet_size', string>>;
type Measurements = {
  torso_size: Record<string, number | null> | null;
  legs_size: Record<string, number | null> | null;
  feet_size: number | null;
};

function toValues(data: Measurements): Values {
  const values: Values = {};
  for (const group of GROUPS) {
    for (const field of group.fields) {
      const value = data[group.key]?.[field.key];
      values[field.key] = value == null ? '' : String(value);
    }
  }
  values.feet_size = data.feet_size == null ? '' : String(data.feet_size);
  return values;
}

export default function ProfileMeasurements() {
  const [values, setValues] = useState<Values | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiGet<Measurements>('/api/profile/measurements');
      setValues(toValues(data));
    } catch (err) {
      console.error('Failed to load measurements', err);
      setError('Impossible de charger tes mensurations.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!values || saving) return;
    setSaving(true);
    setError(null);
    setSaved(false);
    const body: { torso_size: Record<string, number | null>; legs_size: Record<string, number | null>; feet_size: number | null } = {
      torso_size: {}, legs_size: {}, feet_size: values.feet_size ? Number(values.feet_size) : null,
    };
    for (const group of GROUPS) {
      const measurements = body[group.key];
      for (const field of group.fields) {
        measurements[field.key] = values[field.key] ? Number(values[field.key]) : null;
      }
    }
    try {
      await apiFetch('/api/profile/measurements', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      setSaved(true);
    } catch (err) {
      console.error('Failed to save measurements', err);
      setError('Impossible d’enregistrer tes mensurations. Réessaie.');
    } finally {
      setSaving(false);
    }
  }

  function update(key: MeasurementKey | 'feet_size', value: string) {
    setValues(current => current ? { ...current, [key]: value } : current);
    setSaved(false);
  }

  return (
    <section className="px-5 mb-5">
      <h2 className="text-[11px] font-bold uppercase tracking-widest text-dim mb-2.5">Mes mensurations</h2>
      <div className="card p-4">
        <p className="text-xs text-dim mb-3">
          Facultatives, ces mesures sont enregistrées dans ton profil pour un usage futur.
          Elles ne sont pas encore utilisées pour les publicités. Pour les effacer, vide les champs et enregistre.
        </p>
        <p className="text-xs text-dim mb-3">
          Utilise un mètre ruban souple, au contact du corps sans serrer. Demande de l’aide si nécessaire.
        </p>
        {loading && <p role="status" className="text-xs text-dim">Chargement…</p>}
        {error && <p role="alert" className="text-xs text-red-600 mb-2">{error}</p>}
        {!loading && !values && (
          <button type="button" onClick={load} className="text-xs font-semibold text-primary">Réessayer</button>
        )}
        {values && (
          <form onSubmit={save}>
            <fieldset disabled={loading || saving} className="space-y-4">
              {GROUPS.map(group => (
                <div key={group.key}>
                  <h3 className="text-sm font-bold mb-2">{group.label}</h3>
                  <div className="space-y-3">
                    {group.fields.map(field => (
                      <div key={field.key}>
                        <label htmlFor={`measurement-${field.key}`} className="block text-xs font-semibold mb-1">
                          {field.label} (cm)
                        </label>
                        <input
                          id={`measurement-${field.key}`}
                          type="number" min="0.1" max="300" step="0.1" inputMode="decimal"
                          value={values[field.key] ?? ''}
                          onChange={event => update(field.key, event.target.value)}
                          aria-describedby={`help-${field.key}`}
                          className="w-full px-3 py-2 bg-card border border-border rounded-xl text-sm outline-none focus:border-secondary"
                        />
                        <p id={`help-${field.key}`} className="text-[11px] text-dim mt-1">{field.help}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              <div>
                <label htmlFor="measurement-feet-size" className="block text-xs font-semibold mb-1">Pointure européenne</label>
                <input
                  id="measurement-feet-size"
                  type="number" min="1" max="60" step="1" inputMode="numeric"
                  value={values.feet_size ?? ''}
                  onChange={event => update('feet_size', event.target.value)}
                  aria-describedby="help-feet-size"
                  className="w-full px-3 py-2 bg-card border border-border rounded-xl text-sm outline-none focus:border-secondary"
                />
                <p id="help-feet-size" className="text-[11px] text-dim mt-1">Pointure habituelle, distincte de la longueur du pied en cm.</p>
              </div>
              <button type="submit" className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-semibold disabled:opacity-50">
                {saving ? 'Enregistrement…' : 'Enregistrer mes mensurations'}
              </button>
            </fieldset>
          </form>
        )}
        {saved && <p role="status" className="text-xs text-primary mt-2">Mensurations enregistrées.</p>}
      </div>
    </section>
  );
}
