// Maps the institution's chosen landing template (music, agri, tech, etc.) to
// a brand mark (lucide icon) for the auth/login/register pages. The same
// `landingTemplate` value drives the public landing page in
// `frontend/src/components/landing/*Landing.tsx`, so the auth UI now visually
// matches whatever theme the admin picked under /admin/site.
//
// The marketing copy (tagline, subTagline, learnersLabel) that used to live
// here is now translated via the `auth` i18n namespace — see
// `messages/{en,fr}/auth.json`'s `brands.<id>` entries. Components look it up
// themselves with `t(`brands.${brand.id}.tagline`)` etc.

import {
  GraduationCap, Layers, Circle, BookOpen, Sparkles, Briefcase, School,
  Cpu, Palette, ShoppingBag, Scissors, Smile, ChefHat, Trophy, Music,
  Languages, Stethoscope, Sprout,
  type LucideIcon,
} from 'lucide-react';
import { LANDING_TEMPLATES, type LandingTemplateId } from '@/components/landing/types';

export type TemplateBrand = {
  id: LandingTemplateId;
  /** Icon used in the auth pages' brand mark (top-left logo, hero badge). */
  icon: LucideIcon;
};

const BRANDS: Record<LandingTemplateId, TemplateBrand> = {
  classic:   { id: 'classic',   icon: GraduationCap },
  modern:    { id: 'modern',    icon: Layers },
  minimal:   { id: 'minimal',   icon: Circle },
  editorial: { id: 'editorial', icon: BookOpen },
  vibrant:   { id: 'vibrant',   icon: Sparkles },
  corporate: { id: 'corporate', icon: Briefcase },
  academic:  { id: 'academic',  icon: School },
  tech:      { id: 'tech',      icon: Cpu },
  art:       { id: 'art',       icon: Palette },
  boutique:  { id: 'boutique',  icon: ShoppingBag },
  salon:     { id: 'salon',     icon: Scissors },
  kids:      { id: 'kids',      icon: Smile },
  culinary:  { id: 'culinary',  icon: ChefHat },
  sports:    { id: 'sports',    icon: Trophy },
  music:     { id: 'music',     icon: Music },
  language:  { id: 'language',  icon: Languages },
  medical:   { id: 'medical',   icon: Stethoscope },
  agri:      { id: 'agri',      icon: Sprout },
};

const VALID: ReadonlyArray<LandingTemplateId> = LANDING_TEMPLATES.map((t) => t.id);

export function isLandingTemplateId(v: unknown): v is LandingTemplateId {
  return typeof v === 'string' && (VALID as readonly string[]).includes(v);
}

export function templateBrand(id: string | undefined | null): TemplateBrand {
  if (isLandingTemplateId(id)) return BRANDS[id];
  return BRANDS.classic;
}
