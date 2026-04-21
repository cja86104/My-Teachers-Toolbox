import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { requireActiveSubscription } from "@/lib/supabase/subscription";
import { checkGradeTeamAccess } from "@/lib/supabase/team-access";

// GET /api/teams/grade/[id]/resources
// Returns shared resources for this grade team.
// The requesting user must be a confirmed team member.
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    const hasAccess = await checkGradeTeamAccess(id, user.id);
    if (!hasAccess) {
      return NextResponse.json(
        {
          error:
            "You're not a member of this grade team. Ask your team owner to add you if you need access.",
        },
        { status: 403 },
      );
    }

    const { data: resources, error } = await supabase
      .from("shared_resources")
      .select(
        `
        id,
        resource_type,
        title,
        description,
        subject,
        standards,
        created_at,
        shared_by,
        profiles:shared_by (
          full_name
        )
      `,
      )
      .eq("team_id", id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching resources:", error);
      return NextResponse.json(
        { error: "Failed to fetch resources" },
        { status: 500 },
      );
    }

    // Fetch comment counts for each resource in parallel
    const resourcesWithCounts = await Promise.all(
      (resources || []).map(async (resource) => {
        const { count } = await supabase
          .from("resource_comments")
          .select("*", { count: "exact", head: true })
          .eq("resource_id", resource.id);

        return {
          ...resource,
          comment_count: count || 0,
        };
      }),
    );

    return NextResponse.json(resourcesWithCounts);
  } catch (error) {
    console.error("Resources GET error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

// POST /api/teams/grade/[id]/resources
// Any confirmed team member may share a resource with the team.
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    const hasAccess = await checkGradeTeamAccess(id, user.id);
    if (!hasAccess) {
      return NextResponse.json(
        {
          error:
            "You're not a member of this grade team and cannot share resources here. Ask your team owner to add you if you need access.",
        },
        { status: 403 },
      );
    }

    const body = await request.json();
    const { resource_type, title, description, subject, standards, content } =
      body;

    if (!title || !content) {
      return NextResponse.json(
        { error: "Title and content are required" },
        { status: 400 },
      );
    }

    const { data: resource, error } = await supabase
      .from("shared_resources")
      .insert({
        team_id: id,
        shared_by: user.id,
        resource_type,
        title,
        description,
        subject,
        standards,
        content,
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating resource:", error);
      return NextResponse.json(
        { error: "Failed to create resource" },
        { status: 500 },
      );
    }

    // Activity log — non-critical, failure should not block the response
    await supabase
      .from("team_activity")
      .insert({
        team_id: id,
        user_id: user.id,
        activity_type: "shared_resource",
        activity_data: {
          resource_id: resource.id,
          resource_type,
          title,
        },
      })
      .then(({ error: logError }) => {
        if (logError) console.error("Failed to log resource activity:", logError);
      });

    // Notify other team members — non-critical, failure should not block the response
    await supabase
      .from("grade_team_members")
      .select("user_id")
      .eq("team_id", id)
      .neq("user_id", user.id)
      .then(async ({ data: members, error: membersError }) => {
        if (membersError || !members || members.length === 0) return;

        const notifications = members.map((member) => ({
          user_id: member.user_id,
          notification_type: "new_resource",
          title: "New Resource Shared",
          content: `${title} was shared to the team`,
          link: `/team/grade/${id}/resources/${resource.id}`,
        }));

        const { error: notifyError } = await supabase
          .from("team_notifications")
          .insert(notifications);

        if (notifyError) {
          console.error("Failed to send resource notifications:", notifyError);
        }
      });

    return NextResponse.json(resource);
  } catch (error) {
    console.error("Resources POST error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
