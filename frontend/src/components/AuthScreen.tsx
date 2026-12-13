import { AuthForm } from '@/components/AuthForm';
import { Logo } from '@/components/Logo';
import { PHOTOS } from '@/lib/site';
import type { Role } from '@/lib/types';

export function AuthScreen({ mode, initialRole }: { mode: 'login' | 'register'; initialRole: Role }) {
  const isLogin = mode === 'login';
  return (
    <main id="main" className="auth">
      <div className="auth__main">
        <Logo />
        <div className="auth__form">
          <h1 className="auth__title">{isLogin ? 'Welcome back' : 'Join Bite'}</h1>
          <p className="muted auth__lead">
            {isLogin
              ? 'Log in to keep watching and saving.'
              : 'Create a free account to discover food, or list your restaurant.'}
          </p>
          <AuthForm mode={mode} initialRole={initialRole} />
        </div>
      </div>
      <aside className="auth__art" style={{ backgroundImage: `url(${PHOTOS.pancakes})` }} aria-hidden="true">
        <p>Every dish starts with a video.</p>
      </aside>
    </main>
  );
}
