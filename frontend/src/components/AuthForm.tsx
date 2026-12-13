'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { api, errorMessage } from '@/lib/api';
import { homeFor, safeNext, setRole } from '@/lib/auth';
import type { Role } from '@/lib/types';

interface Props {
  mode: 'login' | 'register';
  initialRole: Role;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^[+\d][\d\s-]{6,17}$/;

export function AuthForm({ mode, initialRole }: Props) {
  const router = useRouter();
  const [role, setRoleState] = useState<Role>(initialRole);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const isLogin = mode === 'login';

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const fd = new FormData(e.currentTarget);
    const v = (k: string) => String(fd.get(k) ?? '').trim();
    const email = v('email');
    const password = String(fd.get('password') ?? '');

    if (!EMAIL.test(email)) return setError('Enter a valid email address.');
    if (!password) return setError('Enter your password.');

    if (!isLogin) {
      if (password.length < 6) return setError('Use a password with at least 6 characters.');
      if (role === 'customer' && v('fullName').length < 2) return setError('Enter your full name.');
      if (role === 'partner') {
        if (v('name').length < 2) return setError('Enter your restaurant name.');
        if (v('contactName').length < 2) return setError('Enter a contact name.');
        if (!PHONE.test(v('phone'))) return setError('Enter a valid phone number.');
        if (v('address').length < 5) return setError('Enter your restaurant address.');
      }
    }

    setError(null);
    setBusy(true);
    try {
      if (isLogin) {
        if (role === 'partner') await api.loginPartner({ email, password });
        else await api.loginUser({ email, password });
      } else if (role === 'partner') {
        await api.registerPartner({
          name: v('name'),
          email,
          password,
          phone: v('phone'),
          address: v('address'),
          contactName: v('contactName'),
        });
      } else {
        await api.registerUser({ fullName: v('fullName'), email, password });
      }
      setRole(role);
      const next = safeNext(new URLSearchParams(window.location.search).get('next'), homeFor(role));
      router.replace(next);
      router.refresh();
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  const roles: { value: Role; label: string }[] = [
    { value: 'customer', label: 'I want to eat' },
    { value: 'partner', label: 'I run a restaurant' },
  ];

  return (
    <>
      <div className="seg" role="radiogroup" aria-label="Account type">
        {roles.map((r) => (
          <button
            key={r.value}
            type="button"
            role="radio"
            aria-checked={role === r.value}
            onClick={() => {
              setRoleState(r.value);
              setError(null);
            }}
          >
            {r.label}
          </button>
        ))}
      </div>

      <form onSubmit={onSubmit} noValidate key={role}>
        {error && (
          <div className="alert" role="alert">
            {error}
          </div>
        )}

        {!isLogin && role === 'customer' && (
          <Field label="Full name" name="fullName" autoComplete="name" />
        )}

        {!isLogin && role === 'partner' && (
          <>
            <Field label="Restaurant name" name="name" autoComplete="organization" />
            <div className="form-row">
              <Field label="Contact name" name="contactName" autoComplete="name" />
              <Field label="Phone" name="phone" type="tel" autoComplete="tel" />
            </div>
            <Field label="Address" name="address" autoComplete="street-address" />
          </>
        )}

        <Field label="Email" name="email" type="email" autoComplete="email" />
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete={isLogin ? 'current-password' : 'new-password'}
          hint={isLogin ? undefined : 'At least 6 characters.'}
        />

        <button type="submit" className="btn btn--primary btn--block" disabled={busy}>
          {busy ? (isLogin ? 'Logging in' : 'Creating account') : isLogin ? 'Log in' : 'Create account'}
        </button>
      </form>

      <p className="auth__switch muted">
        {isLogin ? 'New to Bite? ' : 'Already have an account? '}
        <Link href={`${isLogin ? '/register' : '/login'}${role === 'partner' ? '?as=partner' : ''}`}>
          {isLogin ? 'Create an account' : 'Log in'}
        </Link>
      </p>
    </>
  );
}

function Field({
  label,
  name,
  type = 'text',
  autoComplete,
  hint,
}: {
  label: string;
  name: string;
  type?: string;
  autoComplete?: string;
  hint?: string;
}) {
  const id = `f-${name}`;
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} name={name} type={type} autoComplete={autoComplete} aria-describedby={hint ? `${id}-hint` : undefined} />
      {hint && (
        <span id={`${id}-hint`} className="field__hint">
          {hint}
        </span>
      )}
    </div>
  );
}
