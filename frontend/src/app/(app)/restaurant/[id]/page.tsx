'use client';

import { useParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { EmptyState } from '@/components/EmptyState';
import { FoodCard } from '@/components/FoodCard';
import { PhoneIcon, PinIcon, VideoIcon } from '@/components/Icons';
import { PlayerDialog } from '@/components/PlayerDialog';
import { useRequireRole } from '@/hooks/useRole';
import { api, errorMessage } from '@/lib/api';
import type { FoodPost, PartnerProfile } from '@/lib/types';

const ID_PATTERN = /^[A-Za-z0-9_-]{6,64}$/;

export default function RestaurantPage() {
  const allowed = useRequireRole('customer');
  const { id } = useParams<{ id: string }>();
  const [profile, setProfile] = useState<PartnerProfile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState<FoodPost | null>(null);

  const load = useCallback(async () => {
    setError(null);
    setProfile(null);
    if (!ID_PATTERN.test(id)) return setError("We couldn't find that restaurant.");
    try {
      setProfile(await api.getPartner(id));
    } catch (e) {
      setError(errorMessage(e));
    }
  }, [id]);

  useEffect(() => {
    if (allowed) void load();
  }, [allowed, load]);

  if (error) {
    return (
      <div className="container page">
        <EmptyState title="Restaurant unavailable" text={error} action={{ href: '/feed', label: 'Back to discover' }} />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="container page" aria-busy="true">
        <div className="skeleton venue__skeleton" />
      </div>
    );
  }

  const { partner, posts } = profile;

  return (
    <div className="container page">
      <title>{`${partner.name} | Bite`}</title>
      <section className="venue">
        <div className="venue__avatar" aria-hidden="true">
          {partner.name.charAt(0).toUpperCase()}
        </div>
        <div className="venue__info">
          <h1 className="page__title">{partner.name}</h1>
          <ul className="venue__facts">
            {partner.address && (
              <li>
                <PinIcon size={18} /> {partner.address}
              </li>
            )}
            {partner.phone && (
              <li>
                <PhoneIcon size={18} /> <a href={`tel:${partner.phone.replace(/[^\d+]/g, '')}`}>{partner.phone}</a>
              </li>
            )}
            {partner.contactName && <li className="muted">Contact: {partner.contactName}</li>}
          </ul>
        </div>
        <p className="venue__count">
          <strong>{posts.length}</strong> {posts.length === 1 ? 'video' : 'videos'}
        </p>
      </section>

      {posts.length === 0 ? (
        <EmptyState
          icon={<VideoIcon size={28} />}
          title="No videos yet"
          text="This restaurant hasn't posted anything. Check back soon."
        />
      ) : (
        <ul className="grid">
          {posts.map((post) => (
            <FoodCard key={post.id} post={post} onOpen={setOpen} />
          ))}
        </ul>
      )}

      <PlayerDialog post={open} onClose={() => setOpen(null)} />
    </div>
  );
}
