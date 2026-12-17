import { useEffect, useState } from 'react';
import { getFurniture, saveConfiguration } from './api.js';
import Editor from './Editor.jsx';

export default function App() {
  const [items, setItems] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getFurniture()
      .then((list) => { setItems(list); setSelectedId(list[0]?.id); })
      .catch((e) => setError(e.message));
  }, []);

  async function handleSave(id, config) {
    const saved = await saveConfiguration(id, config);
    setItems((list) => list.map((i) => (i.id === id ? saved : i)));
  }

  const selected = items.find((i) => i.id === selectedId);

  return (
    <main>
      <nav>
        <h1>OnyxView</h1>
        {error && <p role="alert">{error}</p>}
        {items.map((i) => (
          <button key={i.id} className="item" aria-pressed={i.id === selectedId} onClick={() => setSelectedId(i.id)}>
            <strong>{i.name}</strong>
            <span>{i.length} × {i.width} × {i.height} mm</span>
          </button>
        ))}
      </nav>
      {selected && <Editor key={selected.id} item={selected} onSave={handleSave} />}
    </main>
  );
}
