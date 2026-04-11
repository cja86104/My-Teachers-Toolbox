import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { PageHeader } from '@/components/shared/page-header'
import { StandardsSearch } from '@/components/standards/standards-search'
import { BookMarked } from 'lucide-react'

// The standards API uses lowercase snake_case keys (e.g. 'virginia', 'west_virginia').
// Profile state may be stored as a full name ("Virginia"), abbreviation ("VA"), or
// already-normalized ("virginia"). This converts all formats to the API key format.
function normalizeStateForSearch(rawState: string | null | undefined): string | undefined {
  if (!rawState) return undefined

  const ABBREV_MAP: Record<string, string> = {
    al: 'alabama', ak: 'alaska', az: 'arizona', ar: 'arkansas',
    ca: 'california', co: 'colorado', ct: 'connecticut', de: 'delaware',
    fl: 'florida', ga: 'georgia', hi: 'hawaii', id: 'idaho',
    il: 'illinois', in: 'indiana', ia: 'iowa', ks: 'kansas',
    ky: 'kentucky', la: 'louisiana', me: 'maine', md: 'maryland',
    ma: 'massachusetts', mi: 'michigan', mn: 'minnesota', ms: 'mississippi',
    mo: 'missouri', mt: 'montana', ne: 'nebraska', nv: 'nevada',
    nh: 'new_hampshire', nj: 'new_jersey', nm: 'new_mexico', ny: 'new_york',
    nc: 'north_carolina', nd: 'north_dakota', oh: 'ohio', ok: 'oklahoma',
    or: 'oregon', pa: 'pennsylvania', ri: 'rhode_island', sc: 'south_carolina',
    sd: 'south_dakota', tn: 'tennessee', tx: 'texas', ut: 'utah',
    vt: 'vermont', va: 'virginia', wa: 'washington', wv: 'west_virginia',
    wi: 'wisconsin', wy: 'wyoming', dc: 'district_of_columbia',
  }

  const trimmed = rawState.trim()
  const lower = trimmed.toLowerCase()

  // 2-letter abbreviation
  if (trimmed.length === 2 && ABBREV_MAP[lower]) {
    return ABBREV_MAP[lower]
  }

  // Full name or already-normalized — lowercase and replace spaces with underscores
  return lower.replace(/\s+/g, '_')
}

export default async function StandardsPage() {
  const supabase = await createClient()
  
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Get user's profile for default state
  const { data: profile } = await supabase
    .from('profiles')
    .select('grade_level, state')
    .eq('id', user.id)
    .single()

  return (
    <div className="space-y-6">
      <PageHeader
        icon={BookMarked}
        title="Standards Library"
        description="Search for accurate, state-specific educational standards using AI"
      />

      <StandardsSearch 
        defaultState={normalizeStateForSearch(profile?.state)}
        defaultGradeLevel={profile?.grade_level ?? undefined}
      />
    </div>
  )
}
