"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Star, Heart, Plus, Share2, Clock, Users, Zap } from "lucide-react";
import type { Activity } from "@/types/activity";

interface ActivityDetailProps {
  activity: Activity;
  onAddToPlan?: () => void;
  onFavorite?: () => void;
}

export function ActivityDetail({
  activity,
  onAddToPlan,
  onFavorite,
}: ActivityDetailProps) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <CardTitle className="text-2xl">{activity.title}</CardTitle>
              <CardDescription
                className="text-slate-900"
                className="text-slate-900"
              >
                {activity.description}
              </CardDescription>
              <div className="flex flex-wrap gap-2 mt-2">
                <Badge variant="outline">{activity.type}</Badge>
                {activity.energy_level && (
                  <Badge variant="secondary">{activity.energy_level}</Badge>
                )}
                {activity.duration_minutes && (
                  <Badge variant="secondary">
                    <Clock className="h-3 w-3 mr-1" />
                    {activity.duration_minutes} min
                  </Badge>
                )}
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="ghost" size="icon" onClick={onFavorite}>
                <Heart className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="icon">
                <Share2 className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex gap-2">
            <Button onClick={onAddToPlan} className="flex-1">
              <Plus className="mr-2 h-4 w-4" />
              Add to Plan
            </Button>
            <Button variant="outline" className="flex-1">
              <Zap className="mr-2 h-4 w-4" />
              Try Now
            </Button>
          </div>

          <Separator />

          <div className="space-y-4">
            <div>
              <h3 className="font-semibold mb-2">Instructions</h3>
              <div className="text-sm text-muted-foreground whitespace-pre-wrap">
                {activity.instructions}
              </div>
            </div>

            {activity.materials_needed.length > 0 && (
              <div>
                <h3 className="font-semibold mb-2">Materials Needed</h3>
                <ul className="list-disc list-inside text-sm text-muted-foreground">
                  {activity.materials_needed.map((material, index) => (
                    <li key={index}>{material}</li>
                  ))}
                </ul>
              </div>
            )}

            {activity.grade_levels.length > 0 && (
              <div>
                <h3 className="font-semibold mb-2">Appropriate Grades</h3>
                <div className="flex gap-2">
                  {activity.grade_levels.map((grade) => (
                    <Badge key={grade} variant="outline">
                      {grade === "K" ? "Kindergarten" : `Grade ${grade}`}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Separator />

          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                <span>{activity.avg_rating?.toFixed(1) || "N/A"}</span>
              </div>
              <div className="flex items-center gap-1">
                <Users className="h-4 w-4 text-muted-foreground" />
                <span>{activity.uses_count} uses</span>
              </div>
              <div className="flex items-center gap-1">
                <Heart className="h-4 w-4 text-muted-foreground" />
                <span>{activity.favorites_count} favorites</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
