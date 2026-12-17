import { useState } from 'react';
import Preview from './Preview.jsx';
import { TEXTURES } from './textures.js';

const FIELDS = ['length', 'width', 'height'];
const pick = (i) => ({ length: i.length, width: i.width, height: i.height, texture: i.texture });

export default function Editor({ item, onSave }) {
  const [form, setForm] = useState(pick(item));
  const [status, setStatus] = useState('');
  const [saving, setSaving] = useState(false);
  const changed = Object.entries(pick(item)).some(([k, v]) => String(form[k]) !== String(v));

  function change(field, value) {
    setForm({ ...form, [field]: value });
    setStatus('');
  }

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const config = { texture: form.texture };
      FIELDS.forEach((f) => (config[f] = Number(form[f])));
      await onSave(item.id, config);
      setStatus('Configuration saved');
    } catch (err) {
      setStatus(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <section className="stage">
        <h2>{item.name}</h2>
        <Preview name={item.name} {...form} />
        <p>{form.length} × {form.width} × {form.height} mm. Drag to rotate.</p>
      </section>
      <form onSubmit={submit}>
        {FIELDS.map((f) => (
          <fieldset key={f}>
            <legend>{f[0].toUpperCase() + f.slice(1)} (mm)</legend>
            <input type="range" aria-label={`${f} slider`} min="100" max="5000" step="10"
              value={form[f]} onChange={(e) => change(f, e.target.value)} />
            <input type="number" aria-label={f} min="100" max="5000" step="1" required
              value={form[f]} onChange={(e) => change(f, e.target.value)} />
          </fieldset>
        ))}
        <fieldset className="swatches">
          <legend>Finish: {TEXTURES[form.texture].label}</legend>
          {Object.entries(TEXTURES).map(([key, t]) => (
            <input key={key} type="radio" name="texture" aria-label={t.label} title={t.label}
              style={{ background: t.color }} checked={form.texture === key}
              onChange={() => change('texture', key)} />
          ))}
        </fieldset>
        <button className="save" disabled={saving || !changed}>{saving ? 'Saving…' : 'Save changes'}</button>
        <button type="button" disabled={!changed} onClick={() => setForm(pick(item))}>Undo changes</button>
        <p role="status">{status || (changed ? 'You have unsaved changes' : '')}</p>
      </form>
    </>
  );
}
