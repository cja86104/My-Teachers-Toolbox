"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface ActivityFilterValues {
  duration: [number, number]
  setupTime: string
  spaceNeeded: string[]
  materials: string[]
}

interface ActivityFiltersProps {
  onFilterChange: (filters: ActivityFilterValues) => void;
}

export function ActivityFilters({ onFilterChange }: ActivityFiltersProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Filters</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label className="text-slate-900">
            Duration
          </Label>
          <Slider defaultValue={[5, 30]} max={60} step={5} className="w-full" />
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>5 min</span>
            <span>30 min</span>
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-slate-900">
            Setup Time
          </Label>
          <Select>
            <SelectTrigger aria-label="Filter">
              <SelectValue placeholder="Any" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">No setup</SelectItem>
              <SelectItem value="5min">5 minutes</SelectItem>
              <SelectItem value="10min">10 minutes</SelectItem>
              <SelectItem value="30min">30 minutes</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label className="text-slate-900">
            Space Needed
          </Label>
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline" className="cursor-pointer">
              Desk
            </Badge>
            <Badge variant="outline" className="cursor-pointer">
              Carpet
            </Badge>
            <Badge variant="outline" className="cursor-pointer">
              Gym
            </Badge>
            <Badge variant="outline" className="cursor-pointer">
              Outside
            </Badge>
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-slate-900">
            Materials
          </Label>
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline" className="cursor-pointer">
              No materials
            </Badge>
            <Badge variant="outline" className="cursor-pointer">
              Paper/pencil
            </Badge>
            <Badge variant="outline" className="cursor-pointer">
              Tech
            </Badge>
          </div>
        </div>

        <Button variant="outline" className="w-full">
          Clear All Filters
        </Button>
      </CardContent>
    </Card>
  );
}
