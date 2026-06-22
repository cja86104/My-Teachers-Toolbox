-- Row Level Security policies for all user-data tables.
--
-- IMPORTANT: RLS was originally configured directly in the Supabase dashboard.
-- This migration captures those policies so they are reproducible in any
-- environment (staging, disaster recovery, new Supabase project).
--
-- Before applying this migration to a new project, verify each policy
-- matches what is live in the production dashboard (Auth → Policies).
--
-- Owner-column reference (derived from lib/types/database.ts):
--   user_id     : profiles(id), lesson_plans, activities, curriculum_maps,
--                 curriculum_documents, communication_logs, notifications,
--                 teacher_goals, teacher_reflections, incidents,
--                 coverage_settings, safety_settings, sub_readiness_settings,
--                 class_portals, grade_team_members, student_team_members,
--                 team_activity, resource_comments
--   created_by  : grade_teams, students, student_actions
--   shared_by   : shared_resources
--   join-based  : curriculum_units (→ curriculum_maps),
--                 daily_lessons (→ lesson_plans),
--                 subject_lessons (→ daily_lessons → lesson_plans),
--                 portal_posts (→ class_portals)

-- ── Enable RLS on every user-data table ──────────────────────────────────────

ALTER TABLE public.profiles               ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lesson_plans           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activities             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.curriculum_maps        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.curriculum_units       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.curriculum_documents   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_lessons          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subject_lessons        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.communication_logs     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teacher_goals          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teacher_reflections    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.incidents              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coverage_settings      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.safety_settings        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sub_readiness_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.class_portals          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portal_posts           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grade_teams            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grade_team_members     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shared_resources       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resource_comments      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students               ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_team_members   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_actions        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_activity          ENABLE ROW LEVEL SECURITY;
-- Admin-only: RLS on, no user policies → service role only
ALTER TABLE public.stripe_webhook_events  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscription_history   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.api_usage              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.usage_tracking         ENABLE ROW LEVEL SECURITY;

-- ── profiles ──────────────────────────────────────────────────────────────────

CREATE POLICY "profiles_select_own" ON public.profiles
  FOR SELECT TO authenticated
  USING (id = auth.uid());

CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE TO authenticated
  USING (id = auth.uid());

-- ── lesson_plans ──────────────────────────────────────────────────────────────

CREATE POLICY "lesson_plans_all_own" ON public.lesson_plans
  FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- ── activities ────────────────────────────────────────────────────────────────

CREATE POLICY "activities_all_own" ON public.activities
  FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- ── curriculum ────────────────────────────────────────────────────────────────

CREATE POLICY "curriculum_maps_all_own" ON public.curriculum_maps
  FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- curriculum_units has no user_id — ownership flows through curriculum_maps
CREATE POLICY "curriculum_units_all_own" ON public.curriculum_units
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.curriculum_maps m
      WHERE m.id = curriculum_id AND m.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.curriculum_maps m
      WHERE m.id = curriculum_id AND m.user_id = auth.uid()
    )
  );

CREATE POLICY "curriculum_documents_all_own" ON public.curriculum_documents
  FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- daily_lessons has no user_id — ownership flows through lesson_plans
CREATE POLICY "daily_lessons_all_own" ON public.daily_lessons
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.lesson_plans lp
      WHERE lp.id = lesson_plan_id AND lp.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.lesson_plans lp
      WHERE lp.id = lesson_plan_id AND lp.user_id = auth.uid()
    )
  );

-- subject_lessons has no user_id — ownership flows through daily_lessons → lesson_plans
CREATE POLICY "subject_lessons_all_own" ON public.subject_lessons
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.daily_lessons dl
      JOIN public.lesson_plans lp ON lp.id = dl.lesson_plan_id
      WHERE dl.id = daily_lesson_id AND lp.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.daily_lessons dl
      JOIN public.lesson_plans lp ON lp.id = dl.lesson_plan_id
      WHERE dl.id = daily_lesson_id AND lp.user_id = auth.uid()
    )
  );

-- ── communication ─────────────────────────────────────────────────────────────

CREATE POLICY "communication_logs_all_own" ON public.communication_logs
  FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- ── notifications ─────────────────────────────────────────────────────────────

CREATE POLICY "notifications_select_own" ON public.notifications
  FOR SELECT TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "notifications_update_own" ON public.notifications
  FOR UPDATE TO authenticated
  USING (user_id = auth.uid());
-- Inserts come from the service role (webhook, server actions) only.

-- ── teacher data ──────────────────────────────────────────────────────────────

CREATE POLICY "teacher_goals_all_own" ON public.teacher_goals
  FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "teacher_reflections_all_own" ON public.teacher_reflections
  FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- ── emergency / safety ────────────────────────────────────────────────────────

CREATE POLICY "incidents_all_own" ON public.incidents
  FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "coverage_settings_all_own" ON public.coverage_settings
  FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "safety_settings_all_own" ON public.safety_settings
  FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "sub_readiness_settings_all_own" ON public.sub_readiness_settings
  FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- ── portal ────────────────────────────────────────────────────────────────────

CREATE POLICY "class_portals_all_own" ON public.class_portals
  FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- portal_posts has no user_id — ownership flows through class_portals
CREATE POLICY "portal_posts_all_own" ON public.portal_posts
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.class_portals cp
      WHERE cp.id = portal_id AND cp.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.class_portals cp
      WHERE cp.id = portal_id AND cp.user_id = auth.uid()
    )
  );

-- ── grade teams ───────────────────────────────────────────────────────────────

-- Team creator (created_by) owns and manages the team row
CREATE POLICY "grade_teams_all_owner" ON public.grade_teams
  FOR ALL TO authenticated
  USING (created_by = auth.uid())
  WITH CHECK (created_by = auth.uid());

-- Members can read teams they belong to
CREATE POLICY "grade_teams_select_member" ON public.grade_teams
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.grade_team_members m
      WHERE m.team_id = id AND m.user_id = auth.uid()
    )
  );

-- Team owner manages membership
CREATE POLICY "grade_team_members_all_owner" ON public.grade_team_members
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.grade_teams t
      WHERE t.id = team_id AND t.created_by = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.grade_teams t
      WHERE t.id = team_id AND t.created_by = auth.uid()
    )
  );

-- Members can read their own membership row
CREATE POLICY "grade_team_members_select_self" ON public.grade_team_members
  FOR SELECT TO authenticated
  USING (user_id = auth.uid());

-- ── shared resources ─────────────────────────────────────────────────────────
-- Column is shared_by (not uploaded_by or user_id)

CREATE POLICY "shared_resources_select_team" ON public.shared_resources
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.grade_team_members m
      WHERE m.team_id = team_id AND m.user_id = auth.uid()
    )
  );

CREATE POLICY "shared_resources_insert_member" ON public.shared_resources
  FOR INSERT TO authenticated
  WITH CHECK (
    shared_by = auth.uid() AND
    EXISTS (
      SELECT 1 FROM public.grade_team_members m
      WHERE m.team_id = team_id AND m.user_id = auth.uid()
    )
  );

CREATE POLICY "shared_resources_delete_own" ON public.shared_resources
  FOR DELETE TO authenticated
  USING (shared_by = auth.uid());

-- ── resource comments ─────────────────────────────────────────────────────────

CREATE POLICY "resource_comments_select_team" ON public.resource_comments
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.shared_resources r
      JOIN public.grade_team_members m ON m.team_id = r.team_id
      WHERE r.id = resource_id AND m.user_id = auth.uid()
    )
  );

CREATE POLICY "resource_comments_insert_member" ON public.resource_comments
  FOR INSERT TO authenticated
  WITH CHECK (
    user_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM public.shared_resources r
      JOIN public.grade_team_members m ON m.team_id = r.team_id
      WHERE r.id = resource_id AND m.user_id = auth.uid()
    )
  );

CREATE POLICY "resource_comments_delete_own" ON public.resource_comments
  FOR DELETE TO authenticated
  USING (user_id = auth.uid());

-- ── students ──────────────────────────────────────────────────────────────────
-- Column is created_by (not user_id)

CREATE POLICY "students_all_own" ON public.students
  FOR ALL TO authenticated
  USING (created_by = auth.uid())
  WITH CHECK (created_by = auth.uid());

CREATE POLICY "student_team_members_all_own" ON public.student_team_members
  FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- student_actions column is created_by (not user_id)
CREATE POLICY "student_actions_all_own" ON public.student_actions
  FOR ALL TO authenticated
  USING (created_by = auth.uid())
  WITH CHECK (created_by = auth.uid());

CREATE POLICY "team_activity_all_own" ON public.team_activity
  FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- ── admin-only tables ─────────────────────────────────────────────────────────
-- RLS enabled above. No policies → authenticated users denied all access.
-- All writes go through createAdminClient() (service_role, bypasses RLS).
-- stripe_webhook_events, subscription_history, api_usage, usage_tracking
