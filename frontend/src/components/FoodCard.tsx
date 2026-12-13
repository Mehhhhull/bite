'use client';

import { useRef, type ReactNode } from 'react';
import type { FoodPost } from '@/lib/types';

interface Props {
  post: FoodPost;
  onOpen: (post: FoodPost) => void;
  action?: ReactNode;
}

export function FoodCard({ post, onOpen, action }: Props) {
  const video = useRef<HTMLVideoElement>(null);

  return (
    <li className="tile">
      <button
        type="button"
        className="tile__media"
        onClick={() => onOpen(post)}
        onMouseEnter={() => void video.current?.play().catch(() => undefined)}
        onMouseLeave={() => {
          const v = video.current;
          if (v) {
            v.pause();
            v.currentTime = 0.1;
          }
        }}
        aria-label={`Play ${post.name}`}
      >
        {/* #t=0.1 makes browsers paint the first frame as a poster */}
        <video ref={video} src={`${post.videoUrl}#t=0.1`} muted loop playsInline preload="metadata" />
      </button>
      <div className="tile__body">
        <div>
          <h3 className="tile__title">{post.name}</h3>
          {post.description && <p className="tile__desc">{post.description}</p>}
        </div>
        {action}
      </div>
    </li>
  );
}
