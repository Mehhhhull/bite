'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { BookmarkIcon, HeartIcon, PinIcon, PlayIcon, VolumeIcon, VolumeOffIcon } from '@/components/Icons';
import { api, errorMessage } from '@/lib/api';
import type { FoodPost } from '@/lib/types';

interface Props {
  post: FoodPost;
  muted: boolean;
  onToggleMute: () => void;
  onChange: (post: FoodPost) => void;
}

const compact = new Intl.NumberFormat('en', { notation: 'compact' });

export function Reel({ post, muted, onToggleMute, onChange }: Props) {
  const box = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false); // load the video only when close to the viewport
  const [paused, setPaused] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '100% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = box.current;
    const v = video.current;
    if (!el || !v) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          v.play().then(() => setPaused(false)).catch(() => setPaused(true));
        } else {
          v.pause();
          v.currentTime = 0;
        }
      },
      { threshold: 0.65 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [near]);

  useEffect(() => {
    if (video.current) video.current.muted = muted;
  }, [muted]);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 3200);
    return () => clearTimeout(t);
  }, [notice]);

  function togglePlay() {
    const v = video.current;
    if (!v) return;
    if (v.paused) {
      void v.play();
      setPaused(false);
    } else {
      v.pause();
      setPaused(true);
    }
  }

  async function toggle(kind: 'like' | 'save') {
    if (busy) return;
    setBusy(true);
    const before = post;
    const delta = (on: boolean) => (on ? -1 : 1);
    const after =
      kind === 'like'
        ? { ...post, liked: !post.liked, likeCount: Math.max(0, post.likeCount + delta(post.liked)) }
        : { ...post, saved: !post.saved, saveCount: Math.max(0, post.saveCount + delta(post.saved)) };
    onChange(after); // optimistic
    try {
      if (kind === 'like') await api.toggleLike(post.id);
      else await api.toggleSave(post.id);
    } catch (e) {
      onChange(before);
      setNotice(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  const long = post.description.length > 90;

  return (
    <article ref={box} className="reel" aria-label={post.name}>
      <video
        ref={video}
        className="reel__video"
        src={near ? post.videoUrl : undefined}
        loop
        muted
        playsInline
        preload="metadata"
        onClick={togglePlay}
      />
      {paused && (
        <button type="button" className="reel__play" onClick={togglePlay} aria-label={`Play ${post.name}`}>
          <PlayIcon size={34} />
        </button>
      )}
      <div className="reel__shade" />

      <button
        type="button"
        className="reel__mute"
        onClick={onToggleMute}
        aria-label={muted ? 'Turn sound on' : 'Turn sound off'}
      >
        {muted ? <VolumeOffIcon size={20} /> : <VolumeIcon size={20} />}
      </button>

      <div className="reel__info">
        {post.partnerId && (
          <Link href={`/restaurant/${post.partnerId}`} className="reel__venue">
            <PinIcon size={16} /> View restaurant
          </Link>
        )}
        <h2 className="reel__title">{post.name}</h2>
        {post.description && (
          <p className={expanded ? 'reel__desc' : 'reel__desc reel__desc--clamp'}>{post.description}</p>
        )}
        {long && (
          <button type="button" className="reel__more" onClick={() => setExpanded((v) => !v)}>
            {expanded ? 'Show less' : 'Show more'}
          </button>
        )}
      </div>

      <div className="reel__rail">
        <button
          type="button"
          className={post.liked ? 'rail-btn is-on is-like' : 'rail-btn'}
          onClick={() => toggle('like')}
          aria-pressed={post.liked}
          aria-label={post.liked ? 'Unlike' : 'Like'}
        >
          <HeartIcon size={26} filled={post.liked} />
          <span>{compact.format(post.likeCount)}</span>
        </button>
        <button
          type="button"
          className={post.saved ? 'rail-btn is-on' : 'rail-btn'}
          onClick={() => toggle('save')}
          aria-pressed={post.saved}
          aria-label={post.saved ? 'Remove from saved' : 'Save'}
        >
          <BookmarkIcon size={26} filled={post.saved} />
          <span>{compact.format(post.saveCount)}</span>
        </button>
      </div>

      {notice && (
        <div className="reel__notice" role="status">
          {notice}
        </div>
      )}
    </article>
  );
}
