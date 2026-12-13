'use client';

import { useCallback, useEffect, useState } from 'react';
import { EmptyState } from '@/components/EmptyState';
import { VideoIcon } from '@/components/Icons';
import { Reel } from '@/components/Reel';
import { useRequireRole } from '@/hooks/useRole';
import { api, errorMessage } from '@/lib/api';
import type { FoodPost } from '@/lib/types';

export default function FeedPage() {
  const allowed = useRequireRole('customer');
  const [posts, setPosts] = useState<FoodPost[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [muted, setMuted] = useState(true);

  const load = useCallback(async () => {
    setError(null);
    setPosts(null);
    try {
      setPosts(await api.getFeed());
    } catch (e) {
      setError(errorMessage(e));
    }
  }, []);

  useEffect(() => {
    if (allowed) void load();
  }, [allowed, load]);

  const update = useCallback((next: FoodPost) => {
    setPosts((prev) => prev?.map((p) => (p.id === next.id ? next : p)) ?? prev);
  }, []);

  return (
    <div className="feed-wrap">
      <title>Discover | Bite</title>
      {error ? (
        <EmptyState
          title="We couldn't load your feed"
          text={error}
          action={{ onClick: load, label: 'Try again' }}
        />
      ) : !posts ? (
        <div className="feed" aria-busy="true" aria-label="Loading videos">
          <div className="reel skeleton" />
        </div>
      ) : posts.length === 0 ? (
        <EmptyState
          icon={<VideoIcon size={28} />}
          title="No dishes yet"
          text="Restaurants haven't posted any videos. Check back soon."
          action={{ onClick: load, label: 'Refresh' }}
        />
      ) : (
        <div className="feed" tabIndex={0} aria-label="Food videos">
          {posts.map((post) => (
            <Reel
              key={post.id}
              post={post}
              muted={muted}
              onToggleMute={() => setMuted((m) => !m)}
              onChange={update}
            />
          ))}
        </div>
      )}
    </div>
  );
}
