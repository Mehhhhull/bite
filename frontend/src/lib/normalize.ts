import type { FoodPartner, FoodPost, PartnerProfile } from './types';

/**
 * The backend's response shapes are not fully fixed (like/save responses differ
 * between add and remove, lists may be wrapped in different keys). Everything
 * coming off the wire goes through these functions, so the UI only ever sees
 * the clean types in ./types. If the backend changes, fix it here once.
 */

type Raw = Record<string, unknown>;

const isObj = (v: unknown): v is Raw => typeof v === 'object' && v !== null && !Array.isArray(v);
const str = (v: unknown): string => (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '');
const num = (v: unknown): number =>
  typeof v === 'number' && Number.isFinite(v) ? v : Array.isArray(v) ? v.length : 0;

function listFrom(payload: unknown, keys: string[]): unknown[] {
  if (Array.isArray(payload)) return payload;
  if (!isObj(payload)) return [];
  for (const key of keys) {
    const value = payload[key];
    if (Array.isArray(value)) return value;
  }
  for (const value of Object.values(payload)) {
    if (Array.isArray(value)) return value;
  }
  return [];
}

export function toPost(raw: unknown, forceSaved = false): FoodPost | null {
  if (!isObj(raw)) return null;
  // Saved lists may wrap the post: { food: {...} }
  const src: Raw = isObj(raw.food) ? raw.food : isObj(raw.foodItem) ? raw.foodItem : raw;

  const id = str(src._id ?? src.id);
  const videoUrl = str(src.video ?? src.videoUrl);
  if (!id || !videoUrl) return null;

  const partner = src.foodPartner;
  return {
    id,
    videoUrl,
    name: str(src.name) || 'Untitled dish',
    description: str(src.description),
    partnerId: isObj(partner) ? str(partner._id ?? partner.id) : str(partner),
    likeCount: num(src.likeCount ?? src.likesCount ?? src.likes),
    saveCount: num(src.savesCount ?? src.saveCount ?? src.saves),
    liked: (src.isLiked ?? src.liked) === true,
    saved: forceSaved || (src.isSaved ?? src.saved) === true,
  };
}

export function toPosts(payload: unknown, forceSaved = false): FoodPost[] {
  return listFrom(payload, ['foodItems', 'foods', 'savedFoods', 'saved', 'posts', 'data'])
    .map((item) => toPost(item, forceSaved))
    .filter((p): p is FoodPost => p !== null);
}

export function toPartnerProfile(payload: unknown): PartnerProfile | null {
  if (!isObj(payload)) return null;
  const p: Raw = isObj(payload.foodPartner) ? payload.foodPartner : isObj(payload.partner) ? payload.partner : payload;

  const id = str(p._id ?? p.id);
  if (!id) return null;

  const partner: FoodPartner = {
    id,
    name: str(p.name) || 'Restaurant',
    address: str(p.address),
    phone: str(p.phone),
    contactName: str(p.contactName),
  };

  const rawPosts = p.foodItems ?? p.foods ?? payload.foodItems ?? payload.foods ?? [];
  const posts = toPosts(rawPosts).map((post) => ({ ...post, partnerId: post.partnerId || id }));
  return { partner, posts };
}
