// Talks to the Express backend (server/). Replaces lib/supabaseClient.js.
//
// The login cookie is httpOnly, so this code never sees or stores the
// token - the browser sends it automatically with every /api request.
// In development, Vite forwards /api/... to http://localhost:5000
// (see vite.config.js), so the website and the API share one address.

export class ApiError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export async function api(path, { method = 'GET', body } = {}) {
  const options = { method, credentials: 'same-origin', headers: {} };
  if (body instanceof FormData) {
    options.body = body; // file uploads: the browser sets the content type
  } else if (body !== undefined) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(`/api${path}`, options);
  } catch {
    // status 0 = the server could not be reached at all
    throw new ApiError(0, 'Cannot reach the server. Please check your connection.');
  }

  const data = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(response.status, data?.error || `Request failed (${response.status})`, data?.details);
  }
  return data;
}
