'use client';

import { useCallback, useEffect, useState } from 'react';
import { EmptyState } from '@/components/EmptyState';
import { BookmarkIcon } from '@/components/Icons';
import { FoodCard } from '@/components/FoodCard';
import { PlayerDialog } from '@/components/PlayerDialog';
import { useRequireRole } from '@/hooks/useRole';
import { api, errorMessage } from '@/lib/api';
import type { FoodPost } from '@/lib/types';

export default function SavedPage() {
  const allowed = useRequireRole('customer');
  const [posts, setPosts] = useState<FoodPost[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState<FoodPost | null>(null);
  const [removing, setRemoving] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    setPosts(null);
    try {
      setPosts(await api.getSaved());
    } catch (e) {
      setError(errorMessage(e));
    }
  }, []);

  useEffect(() => {
    if (allowed) void load();
  }, [allowed, load]);

  async function unsave(post: FoodPost) {
    setRemoving(post.id);
    try {
      await api.toggleSave(post.id);
      setPosts((prev) => prev?.filter((p) => p.id !== post.id) ?? prev);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setRemoving(null);
    }
  }

  return (
    <div className="container page">
      <title>Saved | Bite</title>
      <div className="page__head">
        <h1 className="page__title">Saved dishes</h1>
        {posts && posts.length > 0 && <p className="muted">{posts.length} saved</p>}
      </div>

      {error ? (
        <EmptyState title="We couldn't load your saved dishes" text={error} action={{ onClick: load, label: 'Try again' }} />
      ) : !posts ? (
        <ul className="grid" aria-busy="true">
          {Array.from({ length: 6 }).map((_, i) => (
            <li key={i} className="tile">
              <div className="tile__media skeleton" />
            </li>
          ))}
        </ul>
      ) : posts.length === 0 ? (
        <EmptyState
          icon={<BookmarkIcon size={28} />}
          title="Nothing saved yet"
          text="Tap the bookmark on any video and it will show up here."
          action={{ href: '/feed', label: 'Find something to eat' }}
        />
      ) : (
        <ul className="grid">
          {posts.map((post) => (
            <FoodCard
              key={post.id}
              post={post}
              onOpen={setOpen}
              action={
                <button
                  type="button"
                  className="btn btn--line btn--sm"
                  onClick={() => unsave(post)}
                  disabled={removing === post.id}
                >
                  Remove
                </button>
              }
            />
          ))}
        </ul>
      )}

      <PlayerDialog post={open} onClose={() => setOpen(null)} />
    </div>
  );
}
