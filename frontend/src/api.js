const BASE = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL}/api`
  : '/api';

function getHeaders() {
  const headers = { 'Content-Type': 'application/json' };
  const token = localStorage.getItem('token');
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
}

async function req(method, path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: getHeaders(),
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Something went wrong');
  return data;
}

export const api = {
  // Auth
  register:   (d) => req('POST', '/auth/register', d),
  login:      (d) => req('POST', '/auth/login', d),
  me:         ()  => req('GET',  '/auth/me'),

  // Trips
  createTrip: (d)  => req('POST',   '/trips', d),
  getTrips:   ()   => req('GET',    '/trips'),
  getTrip:    (id) => req('GET',    `/trips/${id}`),
  joinTrip:   (d)  => req('POST',   '/trips/join', d),
  deleteTrip: (id) => req('DELETE', `/trips/${id}`),

  // Expenses
  getExpenses:    (tid)       => req('GET',    `/trips/${tid}/expenses`),
  addExpense:     (tid, d)    => req('POST',   `/trips/${tid}/expenses`, d),
  deleteExpense:  (tid, eid)  => req('DELETE', `/trips/${tid}/expenses/${eid}`),
  getSettlements: (tid)       => req('GET',    `/trips/${tid}/settlements`),
};
