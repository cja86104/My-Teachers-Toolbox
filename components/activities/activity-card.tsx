"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { Heart, Clock, Users, Eye } from "lucide-react";
import type { Activity } from "@/types/activity";

interface ActivityCardProps {
  activity: Activity;
  userId: string;
}

export function ActivityCard({ activity, userId }: ActivityCardProps) {
  const [isFavorited, setIsFavorited] = useState(activity.is_favorite ?? false);
  const [isToggling, setIsToggling] = useState(false);
  const { toast } = useToast();

  const handleFavorite = async () => {
    const newValue = !isFavorited;
    setIsFavorited(newValue); // Optimistic update

    setIsToggling(true);
    try {
      const response = await fetch(`/api/activities/${activity.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_favorite: newValue }),
      });

      if (!response.ok) {
        // Revert optimistic update on failure
        setIsFavorited(!newValue);
        toast({
          title: "Failed to update favorite",
          variant: "destructive",
        });
        return;
      }

      toast({
        title: newValue ? "Added to favorites" : "Removed from favorites",
      });
    } catch {
      setIsFavorited(!newValue);
      toast({
        title: "Failed to update favorite",
        variant: "destructive",
      });
    } finally {
      setIsToggling(false);
    }
  };

  const getTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      bell_ringer: "Bell Ringer",
      brain_break: "Brain Break",
      transition: "Transition",
      morning_circle: "Morning Circle",
      closing_circle: "Closing Circle",
      fast_finisher: "Fast Finisher",
      filler: "Emergency Filler",
    };
    return labels[type] || type;
  };

  const getEnergyColor = (level: string | null) => {
    if (!level) return "secondary";
    const colors: Record<string, "default" | "secondary" | "destructive"> = {
      calm: "secondary",
      moderate: "default",
      high: "destructive",
    };
    return colors[level] || "secondary";
  };

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="space-y-1 flex-1">
            <CardTitle className="text-lg">{activity.title}</CardTitle>
            <CardDescription
              className="text-slate-900 line-clamp-2"
            >
              {activity.description}
            </CardDescription>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleFavorite}
            disabled={isToggling}
            className="shrink-0"
          >
            <Heart
              className={`h-5 w-5 ${
                isFavorited
                  ? "fill-red-500 text-red-500"
                  : "text-muted-foreground"
              }`}
            />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline">{getTypeLabel(activity.type)}</Badge>
          {activity.energy_level && (
            <Badge variant={getEnergyColor(activity.energy_level)}>
              {activity.energy_level}
            </Badge>
          )}
          {activity.duration_minutes && (
            <Badge variant="secondary">
              <Clock className="h-3 w-3 mr-1" />
              {activity.duration_minutes} min
            </Badge>
          )}
        </div>

        {activity.grade_levels && activity.grade_levels.length > 0 && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Users className="h-4 w-4" />
            <span>Grades: {activity.grade_levels.join(", ")}</span>
          </div>
        )}

        {activity.materials_needed && activity.materials_needed.length > 0 && (
          <div className="text-sm">
            <span className="font-medium">Materials:</span>{" "}
            <span className="text-muted-foreground">
              {activity.materials_needed.join(", ")}
            </span>
          </div>
        )}

        <Button variant="outline" className="w-full">
          <Eye className="mr-2 h-4 w-4" />
          View Details
        </Button>
      </CardContent>
    </Card>
  );
}
