const API_BASE = (import.meta.env.VITE_API_URL || '/api/infotech').replace(/\/$/, '');

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  token?: string;
  admin?: { email: string };
  emailStatus?: {
    sent: boolean;
    skipped: boolean;
    userNotified: boolean;
    ownerNotified: boolean;
    reason?: string;
  };
}

async function requestApi<T = unknown>(
  method: 'GET' | 'POST' | 'PUT' | 'DELETE',
  endpoint: string,
  payload?: Record<string, unknown>,
  token?: string | null
): Promise<ApiResponse<T>> {
  const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const headers: Record<string, string> = {};
  if (payload) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: payload ? JSON.stringify(payload) : undefined,
  });

  const json = (await response.json().catch(() => ({}))) as ApiResponse<T>;
  if (!response.ok || !json.success) {
    throw new Error(json.message || 'Request failed. Please try again.');
  }
  return json;
}

export function getApi<T = unknown>(endpoint: string, token?: string | null) {
  return requestApi<T>('GET', endpoint, undefined, token);
}

export function postApi<T = unknown>(
  endpoint: string,
  payload: Record<string, unknown>,
  token?: string | null
) {
  return requestApi<T>('POST', endpoint, payload, token);
}

export function putApi<T = unknown>(
  endpoint: string,
  payload: Record<string, unknown>,
  token?: string | null
) {
  return requestApi<T>('PUT', endpoint, payload, token);
}

export function deleteApi<T = unknown>(endpoint: string, token?: string | null) {
  return requestApi<T>('DELETE', endpoint, undefined, token);
}

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected file.'));
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64 = result.includes(',') ? result.slice(result.indexOf(',') + 1) : result;
      resolve(base64);
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Uploads an image to the Neon Object Storage bucket through the API and
 * returns a same-origin URL that can be stored in the CMS.
 */
export async function uploadImageToStorage(
  file: File,
  token: string
): Promise<string> {
  const dataBase64 = await readFileAsBase64(file);
  const res = await postApi<{ key: string; url: string }>(
    '/admin/uploads',
    {
      filename: file.name,
      contentType: file.type || 'image/png',
      dataBase64,
    },
    token
  );
  if (!res.data?.url) throw new Error('The upload did not return a URL.');
  return res.data.url;
}


