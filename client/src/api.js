async function request(url, options) {
  const res = await fetch(url, options);
  const data = await res.json().catch(() => null);
  if (!res.ok || !data) throw new Error(data?.error || 'Cannot reach the server');
  return data;
}
export const getFurniture = () => request('/api/furniture');
export const saveConfiguration = (id, config) =>
  request(`/api/furniture/${id}/configuration`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(config),
  });
