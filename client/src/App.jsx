import { useEffect, useState } from 'react';
import { getFurniture, saveConfiguration } from './api.js';
import Editor from './Editor.jsx';

export default function App() {
  const [items, setItems] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getFurniture().then(setItems).catch((e) => setError(e.message));
  }, []);

  async function handleSave(id, config) {
    const saved = await saveConfiguration(id, config);
    setItems((list) => list.map((i) => (i.id === id ? saved : i)));
  }

  const selected = items.find((i) => i.id === selectedId);

  return (
    <main>
      <h1>Furniture configurator</h1>
      {error && <p role="alert">{error}</p>}
      <div className="layout">
        <ul>
          {items.map((i) => (
            <li key={i.id}>
              <button className="item" aria-pressed={i.id === selectedId} onClick={() => setSelectedId(i.id)}>
                <strong>{i.name}</strong>
                <span>L {i.length} × W {i.width} × H {i.height} mm</span>
              </button>
            </li>
          ))}
        </ul>
        {selected
          ? <Editor key={selected.id} item={selected} onSave={handleSave} />
          : <p>Select a product to edit it.</p>}
      </div>
    </main>
  );
}
