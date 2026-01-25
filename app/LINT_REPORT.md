# My Teachers Toolbox - Pre-Launch Lint Report
## Generated: January 7, 2025

---

## 🚨 CRITICAL - BUILD BLOCKERS (Must Fix Before Launch)

### 1. Missing Type Definitions (6 files)
**Files needed:**
- `types/notification.ts` - Used by 4 files
- `types/activity.ts` - Used by 5 files  
- `types/standard.ts` - Used by 2 files
- `types/user.ts` - Used by 1 file

**Affected imports:**
```
lib/notifications.ts:2
lib/database/queries.ts:2-5
components/activities/*.tsx
components/dashboard/activity-feed.tsx
components/standards/standard-card.tsx
components/notifications/notification-bell.tsx
app/(dashboard)/notifications/page.tsx
```

### 2. Missing Components (2 files)
- `app/(dashboard)/timesavers/batch-tasks.tsx` - BatchTasks component
- `app/(dashboard)/timesavers/quick-wins.tsx` - QuickWins component

### 3. Missing Hook
- `hooks/use-activities.ts` - used by components/activities/activity-search.tsx

### 4. Missing Dependency
```bash
npm install @radix-ui/react-progress
```
**Affected file:** `components/ui/progress.tsx`

### 5. Wrong Export Name
**File:** `components/settings/profile-form.tsx`
- Exports `PrivacyForm` but should export `ProfileForm`
- Page at `app/(dashboard)/settings/profile/page.tsx` imports `ProfileForm`

### 6. Async/Await Bug in API Routes
**Files:**
- `app/api/shared-items/route.ts:10` - Missing await on supabaseServer()
- `app/api/shared-items/create/route.ts:12` - Missing await on supabaseServer()

### 7. Missing Icon Import
**File:** `app/(dashboard)/emergency/coverage/coverage-organizer.tsx`
- Uses `<Users>` icon at line 263 but not imported from lucide-react

### 8. Component Props Mismatch
**File:** `app/(dashboard)/emergency/page.tsx:22`
- Passes `profile` prop to `EmergencyClient` but component doesn't accept props

### 9. File in Wrong Location
**File:** `app/api/emergency/emergency-tools-client.tsx`
- Client component in API directory - should be in components/

---

## 🔴 HIGH - Duplicate JSX Attributes (22 files, ~100 occurrences)

These cause runtime errors. All have duplicate `className` attributes:

| File | Lines with Issues |
|------|-------------------|
| app/(dashboard)/emergency/assessment/grade-entry.tsx | 128, 135, 154, 168, 180, 230, 237, 250, 273 |
| app/(dashboard)/emergency/coverage/coverage-organizer.tsx | 156, 167, 178, 192, 203, 216, 228 |
| app/(dashboard)/emergency/coverage/schedule-board.tsx | 150, 161, 189, 200, 214, 225, 238 |
| app/(dashboard)/emergency/management/contact-tracker.tsx | 161, 184, 198, 213, 238, 253, 268, 291 |
| app/(dashboard)/emergency/planning/pacing-triage.tsx | 115, 132, 146, 158, 169, 183 |
| app/(dashboard)/emergency/planning/standards-filler.tsx | 103, 119, 133, 146 |
| app/(dashboard)/emergency/planning/sub-bundle-generator.tsx | 100, 111, 131, 143, 156 |
| app/(dashboard)/emergency/sub-readiness/class-snapshot-form.tsx | 111, 124, 168, 181, 194, 207 |
| app/(dashboard)/emergency/sub-readiness/day-at-glance-form.tsx | 114, 128, 140, 156, 172, 197, 217, 237 |
| app/(dashboard)/emergency/sub-readiness/sub-feedback-view.tsx | 148, 159, 172, 192, 205, 218 |
| app/(dashboard)/emergency/safety/client.tsx | 77, 93, 108 |
| app/(dashboard)/emergency/emergency/emergency-tools-client.tsx | 188 |
| app/(dashboard)/planner/planner-client.tsx | 91 |
| app/(dashboard)/team/grade/grade-team-client.tsx | 156, 166, 185, 195 |
| app/(dashboard)/team/students/student-team-client.tsx | 158, 168, 179, 189 |
| app/(dashboard)/timesavers/automated-reminders.tsx | 181, 210, 224, 240, 260, 282 |
| components/activities/activity-card.tsx | 65 |
| components/activities/activity-detail.tsx | 42 |
| components/activities/activity-filters.tsx | 28, 39, 56, 76 |
| components/activities/activity-search.tsx | 112, 131, 153 |
| components/emergency/emergency-scenarios.tsx | 71, 96 |
| components/planner/subject-input.tsx | 63, 81, 101, 141, 160, 179 |
| app/api/emergency/emergency-tools-client.tsx | 174 |

---

## 🟠 MEDIUM - Supabase Type Issues (~150 occurrences)

Tables returning `never` type instead of proper types. This is because the database schema types are not generated.

**Solution:** Generate Supabase types:
```bash
npx supabase gen types typescript --project-id YOUR_PROJECT_ID > lib/types/database.ts
```

**Affected API routes (sample):**
- app/api/activity/route.ts
- app/api/ai/reflection/route.ts
- app/api/ai/reflection-insights/route.ts
- app/api/curriculum/route.ts
- app/api/goals/route.ts
- app/api/notifications/route.ts
- app/api/portal/route.ts
- app/api/stripe/checkout/route.ts
- app/api/stripe/usage/route.ts
- app/api/stripe/webhook/route.ts
- app/api/teams/**/*.ts

---

## 🟡 LOW - Code Quality Issues

### Console.log Statements (Remove for production)
| File | Line |
|------|------|
| app/api/planner/regenerate-subject/route.ts | 68 |
| app/api/planner/regenerate-day/route.ts | 63 |
| app/api/planner/generate/route.ts | 94, 95, 102, 113, 126, 138, 189, 191, 216, 231 |
| app/api/generate/route.ts | 89, 93, 104, 117, 129, 180, 182, 186, 215, 232 |

### Unescaped Entities (~50 occurrences)
Use `&apos;` instead of `'` and `&quot;` instead of `"` in JSX text content.

### Missing useEffect Dependencies (4 warnings)
- app/(dashboard)/team/grade/[id]/grade-team-detail-client.tsx:112
- app/(dashboard)/team/students/[id]/student-detail-client.tsx:171
- app/portal/[code]/portal-view-client.tsx:50
- components/documents/my-curriculum.tsx:86

### Stripe API Version Warning
**File:** `lib/stripe/config.ts:8`
- Using `2024-11-20.acacia` but type expects `2025-02-24.acacia`

### Anthropic SDK cache_control
Multiple files use `cache_control` in Anthropic SDK calls but it's not in the type definitions.
Consider using type assertion or updating SDK.

---

## ✅ ALREADY FIXED

1. ~~Corrupted subscription page~~ (Fixed)
2. ~~Wrong toast import path~~ (Fixed)

---

## 📋 RECOMMENDED FIX ORDER

1. **Install missing dependency:**
   ```bash
   npm install @radix-ui/react-progress
   ```

2. **Create missing type files** (types/ directory)

3. **Create missing components:**
   - batch-tasks.tsx
   - quick-wins.tsx
   - use-activities.ts hook

4. **Fix ProfileForm export**

5. **Fix async/await bugs in shared-items**

6. **Add missing Users import**

7. **Fix EmergencyClient props**

8. **Fix all duplicate className attributes**

9. **Generate Supabase types**

10. **Remove console.logs**

11. **Fix unescaped entities**

---

## 📊 SUMMARY

| Severity | Count | Status |
|----------|-------|--------|
| 🚨 Critical (Build Blockers) | 9 | Must fix |
| 🔴 High (Duplicate Props) | ~100 | Must fix |
| 🟠 Medium (Type Issues) | ~150 | Should fix |
| 🟡 Low (Code Quality) | ~80 | Nice to have |

**Total Issues: ~340**

---

*Report generated by comprehensive lint analysis*
