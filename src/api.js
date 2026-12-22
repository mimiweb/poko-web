async function req(method, url, body) {
  const res = await fetch(url, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    credentials: 'same-origin',
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) { const e = new Error(data.error || '요청에 실패했어요'); e.status = res.status; e.data = data; throw e; }
  return data;
}
export const api = {
  create: (b) => req('POST', '/api/wishes', b),
  mine: () => req('GET', '/api/mine'),
  space: (slug) => req('GET', `/api/w/${encodeURIComponent(slug)}`),
  owner: (slug) => req('GET', `/api/w/${encodeURIComponent(slug)}/owner`),
  editWish: (slug, wish) => req('PATCH', `/api/w/${encodeURIComponent(slug)}/owner`, { wish }),
  cheer: (slug, name) => req('POST', `/api/w/${encodeURIComponent(slug)}/cheers`, { name }),
};
