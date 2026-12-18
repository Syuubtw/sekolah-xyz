import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '15s', target: 25 },
    { duration: '30s', target: 50 },
    { duration: '15s', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<500'],
  },
};

const BASE_URL = __ENV.API_URL || 'http://localhost:4000/api/v1';

export default function () {
  const healthRes = http.get(`${BASE_URL}/health`);
  check(healthRes, { 'health status 200': (r) => r.status === 200 });

  const profileRes = http.get(`${BASE_URL}/public/school-profile`);
  check(profileRes, { 'school-profile status 200': (r) => r.status === 200 });

  const loginRes = http.post(
    `${BASE_URL}/auth/login`,
    JSON.stringify({ email: 'andi.murid@sekolahxyz.sch.id', password: 'Password123!' }),
    { headers: { 'Content-Type': 'application/json' } },
  );
  check(loginRes, { 'login status 200': (r) => r.status === 200 });

  const examsRes = http.get(`${BASE_URL}/cbt/exams`);
  check(examsRes, { 'cbt exams status 200': (r) => r.status === 200 });

  sleep(1);
}
