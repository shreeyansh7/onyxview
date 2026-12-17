import { useState } from 'react';
import Preview from './Preview.jsx';
import { TEXTURES } from './textures.js';

export default function Editor({ item, onSave }) {
  const [form, setForm] = useState({
    length: item.length, width: item.width, height: item.height, texture: item.texture,
  });
  const [status, setStatus] = useState('');
  const [saving, setSaving] = useState(false);

  function change(field, value) {
    setForm({ ...form, [field]: value });
    setStatus('');
  }

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(item.id, {
        length: Number(form.length),
        width: Number(form.width),
        height: Number(form.height),
        texture: form.texture,
      });
      setStatus('Saved');
    } catch (err) {
      setStatus(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit}>
      <h2>{item.name}</h2>
      <Preview {...form} />
      {['length', 'width', 'height'].map((field) => (
        <label key={field}>
          {field[0].toUpperCase() + field.slice(1)} (mm)
          <input type="number" min="100" max="5000" step="1" required
            value={form[field]} onChange={(e) => change(field, e.target.value)} />
        </label>
      ))}
      <label>
        Texture
        <select value={form.texture} onChange={(e) => change('texture', e.target.value)}>
          {Object.entries(TEXTURES).map(([key, t]) => <option key={key} value={key}>{t.label}</option>)}
        </select>
      </label>
      <button disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
      <p role="status">{status}</p>
    </form>
  );
}
