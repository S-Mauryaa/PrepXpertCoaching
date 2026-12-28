/// <reference types="vite/client" />
export function getApiUrl(path: string): string {
  const baseUrl = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');
  return `${baseUrl}${path}`;
}

export async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const token = localStorage.getItem('prepxpert_token');
  const headers = new Headers(init.headers);
  if (token) headers.set('Authorization', `Bearer ${token}`);
  return fetch(getApiUrl(path), { ...init, headers });
}
