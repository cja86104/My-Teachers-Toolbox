import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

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

    // Get comment counts for each resource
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

    const body = await request.json();
    const { resource_type, title, description, subject, standards, content } =
      body;

    if (!title || !content) {
      return NextResponse.json(
        { error: "Missing required fields" },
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

    // Create activity log entry
    await supabase.from("team_activity").insert({
      team_id: id,
      user_id: user.id,
      activity_type: "shared_resource",
      activity_data: {
        resource_id: resource.id,
        resource_type,
        title,
      },
    });

    // Notify team members (except the creator)
    const { data: members } = await supabase
      .from("grade_team_members")
      .select("user_id")
      .eq("team_id", id)
      .neq("user_id", user.id);

    if (members && members.length > 0) {
      const notifications = members.map((member) => ({
        user_id: member.user_id,
        notification_type: "new_resource",
        title: "New Resource Shared",
        content: `${title} was shared to the team`,
        link: `/team/grade/${id}/resources/${resource.id}`,
      }));

      await supabase.from("team_notifications").insert(notifications);
    }

    return NextResponse.json(resource);
  } catch (error) {
    console.error("Resources POST error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
