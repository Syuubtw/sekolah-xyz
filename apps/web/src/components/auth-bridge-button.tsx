'use client';

import { useEffect, useState } from 'react';
import type { ApiResponse, AuthUserDto } from '@sekolah-xyz/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';
const LMS_URL = process.env.NEXT_PUBLIC_LMS_URL ?? 'http://localhost:3001';

export function AuthBridgeButton() {
  const [user, setUser] = useState<AuthUserDto | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(`${API_URL}/auth/me`, {
      method: 'GET',
      credentials: 'include',
      cache: 'no-store',
    })
      .then(async (res) => {
        if (!res.ok) return null;
        const body = (await res.json()) as ApiResponse<{ user: AuthUserDto }>;
        return body.data.user;
      })
      .then((foundUser) => {
        if (active) {
          setUser(foundUser);
        }
      })
      .catch(() => {
        if (active) {
          setUser(null);
        }
      })
      .finally(() => {
        if (active) {
          setChecked(true);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  if (!checked) {
    return (
      <a
        href={`${LMS_URL}/login`}
        className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-emerald-800 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-800 focus-visible:ring-offset-2"
      >
        Login LMS
      </a>
    );
  }

  if (user) {
    return (
      <a
        href={LMS_URL}
        className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-emerald-800 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-800 focus-visible:ring-offset-2"
      >
        Ke Dashboard ({user.name.split(' ')[0]})
      </a>
    );
  }

  return (
    <a
      href={`${LMS_URL}/login`}
      className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-emerald-800 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-800 focus-visible:ring-offset-2"
    >
      Login LMS
    </a>
  );
}
