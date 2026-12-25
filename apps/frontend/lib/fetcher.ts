// lib/fetcher.ts
export async function fetcher<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${url}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  // Si la respuesta es 204 No Content, no intentamos parsear JSON
  if (res.status === 204) {
    return {} as T;
  }

  // Si la petición falla, extraemos el mensaje explícito del backend
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    const message = errorData.detail || errorData.message || res.statusText;
    throw new Error(`Error ${res.status}: ${message}`);
  }

  return res.json();
}