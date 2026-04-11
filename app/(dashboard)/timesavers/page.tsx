import { redirect } from 'next/navigation'

// This route is superseded by /emergency/timesavers which is the canonical location.
// Redirect here so any bookmarks or stale links still work.
export default function TimesaversPage() {
  redirect('/emergency/timesavers')
}
