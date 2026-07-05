import client, { API_BASE } from './client'

export function normalizeReport(report = {}) {
  const eventType = report.event_type || report.hazard_type || 'Unknown';
  const lat = report.lat ?? report.latitude;
  const lng = report.lng ?? report.longitude;
  const isVerified = report.is_verified ?? (report.status === 'verified' ? 'True' : 'False');

  return {
    ...report,
    event_type: eventType,
    hazard_type: report.hazard_type || eventType,
    severity: report.severity || "Unknown",
    description: report.description || report.text || '',
    text: report.text || report.description || '',
    latitude: report.latitude ?? lat,
    longitude: report.longitude ?? lng,
    lat,
    lng,
    is_verified: isVerified,
    platform: report.platform || 'App',
    user_name: report.user_name || (report.user_id ? `User #${report.user_id}` : 'Community'),
    timestamp: report.timestamp || report.created_at || new Date().toISOString(),
    language: report.language || 'en',
    likes: report.likes || 0
  };
}

export async function listReports(user, token, params = {}) {
  const role = user?.role?.toLowerCase();
  let url = '/reports/public';
  const request = { params };

  if (role === 'citizen') {
    url = `/reports/user/${user.id}`;
  } else if (role === 'officer') {
    url = `/reports`;
  } else if (role === 'analyst') {
    url = `/reports`;
  }

  if (token) {
    request.headers = { Authorization: `Bearer ${token}` };
  }

  const { data } = await client.get(url, {
    ...request
  });

  return Array.isArray(data) ? data.map(normalizeReport) : data;
}

export async function listPublicReports(params = {}) {
  const { data } = await client.get('/reports/public', { params });
  return Array.isArray(data) ? data.map(normalizeReport) : data;
}

export async function submitReport(formData, token) {
  const res = await fetch(API_BASE + '/api/reports', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || 'Report submission failed');
  }
  return normalizeReport(data);
}



export async function verifyReport(id, status, severity, token) {
  const { data } = await client.patch(
    `/reports/${id}/status`,
    {
      status,
      severity,
    },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return normalizeReport(data);
}

export async function getMetrics(token) {
  const { data } = await client.get('/admin/metrics', {
    headers: { Authorization: `Bearer ${token}` }
  });
  return data;
}
