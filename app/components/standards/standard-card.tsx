import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Plus } from "lucide-react";
import type { Standard } from "@/types/standard";

interface StandardCardProps {
  standard: Standard;
}

export function StandardCard({ standard }: StandardCardProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <CardTitle className="text-base">
                {standard.standard_code}
              </CardTitle>
              <Badge variant="outline">Grade {standard.grade_level}</Badge>
              <Badge variant="secondary">{standard.subject}</Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              {standard.standard_text}
            </p>
          </div>
          <Button size="sm" variant="ghost">
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      {(standard.kid_friendly_version ||
        standard.teaching_ideas.length > 0) && (
        <CardContent>
          <Accordion type="single" collapsible>
            {standard.kid_friendly_version && (
              <AccordionItem value="kid-friendly">
                <AccordionTrigger className="text-sm">
                  Kid-Friendly Version
                </AccordionTrigger>
                <AccordionContent>
                  <p className="text-sm text-muted-foreground">
                    {standard.kid_friendly_version}
                  </p>
                </AccordionContent>
              </AccordionItem>
            )}
            {standard.teaching_ideas.length > 0 && (
              <AccordionItem value="teaching-ideas">
                <AccordionTrigger className="text-sm">
                  Teaching Ideas
                </AccordionTrigger>
                <AccordionContent>
                  <ul className="list-disc list-inside space-y-1">
                    {standard.teaching_ideas.map((idea, index) => (
                      <li key={index} className="text-sm text-muted-foreground">
                        {idea}
                      </li>
                    ))}
                  </ul>
                </AccordionContent>
              </AccordionItem>
            )}
          </Accordion>
        </CardContent>
      )}
    </Card>
  );
}
