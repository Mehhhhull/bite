'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import type { FoodPost } from '@/lib/types';

interface Props {
  post: FoodPost | null;
  onClose: () => void;
}

/** Native <dialog>: focus trap, Esc to close and backdrop handling come for free. */
export function PlayerDialog({ post, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (post && !d.open) d.showModal();
    if (!post && d.open) d.close();
  }, [post]);

  return (
    <dialog
      ref={ref}
      className="player"
      aria-label={post?.name ?? 'Video'}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      {post && (
        <div className="player__body">
          <video src={post.videoUrl} controls autoPlay playsInline />
          <div className="player__meta">
            <h2>{post.name}</h2>
            {post.description && <p className="muted">{post.description}</p>}
            <div className="player__actions">
              {post.partnerId && (
                <Link href={`/restaurant/${post.partnerId}`} className="btn btn--line btn--sm">
                  View restaurant
                </Link>
              )}
              <button type="button" className="btn btn--dark btn--sm" onClick={onClose}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
