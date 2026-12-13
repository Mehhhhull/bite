export type Role = 'customer' | 'partner';

export interface FoodPost {
  id: string;
  videoUrl: string;
  name: string;
  description: string;
  partnerId: string;
  likeCount: number;
  saveCount: number;
  liked: boolean;
  saved: boolean;
}

export interface FoodPartner {
  id: string;
  name: string;
  address: string;
  phone: string;
  contactName: string;
}

export interface PartnerProfile {
  partner: FoodPartner;
  posts: FoodPost[];
}
