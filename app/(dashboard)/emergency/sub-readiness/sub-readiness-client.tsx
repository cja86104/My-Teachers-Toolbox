"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, ClipboardList, BookOpen, Copy } from "lucide-react";
import { SubPlansGenerator } from "./sub-plans-generator";
import { useToast } from "@/components/ui/use-toast";

interface Profile {
  id: string;
  grade_level: string | null;
}

export function SubReadinessClient({ profile }: { profile: Profile }) {
  const { toast } = useToast();

  const procedures = {
    arrival: [
      "Students line up outside classroom door",
      "Greet each student at the door",
      "Students unpack backpacks and put away materials",
      "Students turn in homework to designated basket",
      "Students begin morning work on their desks",
      "Take attendance during morning work time",
    ],
    transitions: [
      "Give 2-minute warning before transitions",
      "Use attention signal (clap pattern, chime, or call-and-response)",
      "Students freeze and make eye contact",
      "Give clear, step-by-step directions",
      "Dismiss by table/row when ready",
      "Acknowledge tables following directions",
    ],
    dismissal: [
      "Begin pack-up 10 minutes before dismissal",
      "Students clean area around desks",
      "Check that chairs are pushed in",
      "Call students by dismissal type (bus, car, walker)",
      "Students line up quietly at door",
      "Walk students to designated dismissal areas",
    ],
    bathroom: [
      "Students use hand signal to request bathroom",
      "Only one student out at a time per gender",
      "Students take hall pass from designated spot",
      "5-minute maximum bathroom time",
      "Students return pass to designated spot",
      "No bathroom during first/last 10 minutes of class",
    ],
  };

  const emergencyActivities = [
    {
      title: "Silent Reading",
      duration: "15-30 min",
      materials: "Classroom library books",
      instructions:
        "Students select a book and read quietly at their seats. Can include reading response journal.",
    },
    {
      title: "Math Fact Practice",
      duration: "15-20 min",
      materials: "Flashcards or worksheets in sub folder",
      instructions:
        "Students practice math facts independently or with a partner using inside voices.",
    },
    {
      title: "Journal Writing",
      duration: "20-30 min",
      materials: "Notebooks and pencils",
      instructions:
        "Write prompt on board. Students write in journals. Prompts in sub folder.",
    },
    {
      title: "Educational Video",
      duration: "20-45 min",
      materials: "Computer/projector",
      instructions:
        "Approved videos bookmarked on computer desktop in 'Sub Videos' folder.",
    },
    {
      title: "Coloring/Art",
      duration: "20-30 min",
      materials: "Coloring sheets in sub folder, crayons in supply area",
      instructions:
        "Distribute coloring sheets. Students color quietly at seats.",
    },
    {
      title: "Board Games/Puzzles",
      duration: "20-30 min",
      materials: "Games cabinet in back of room",
      instructions:
        "Groups of 2-4 play quietly. Students responsible for cleanup.",
    },
  ];

  const copyProcedures = (category: string, items: string[]) => {
    const text = `${category.toUpperCase()} PROCEDURES:\n\n${items.map((item, i) => `${i + 1}. ${item}`).join("\n")}`;
    navigator.clipboard.writeText(text);
    toast({ title: "Copied!", description: "Procedures copied to clipboard" });
  };

  const copyAllProcedures = () => {
    let text = "CLASSROOM PROCEDURES FOR SUBSTITUTE\n\n";
    text +=
      "ARRIVAL:\n" +
      procedures.arrival.map((item, i) => `${i + 1}. ${item}`).join("\n") +
      "\n\n";
    text +=
      "TRANSITIONS:\n" +
      procedures.transitions.map((item, i) => `${i + 1}. ${item}`).join("\n") +
      "\n\n";
    text +=
      "DISMISSAL:\n" +
      procedures.dismissal.map((item, i) => `${i + 1}. ${item}`).join("\n") +
      "\n\n";
    text +=
      "BATHROOM:\n" +
      procedures.bathroom.map((item, i) => `${i + 1}. ${item}`).join("\n");
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied!",
      description: "All procedures copied to clipboard",
    });
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-4xl font-bold text-slate-900">Sub Readiness</h1>
        <p className="text-slate-900 mt-2 text-lg">
          Everything you need to prepare for a substitute teacher
        </p>
      </div>

      <Tabs defaultValue="subplans" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="subplans" className="text-slate-900">
            <FileText className="h-4 w-4 mr-2" />
            Sub Plans
          </TabsTrigger>
          <TabsTrigger value="procedures" className="text-slate-900">
            <ClipboardList className="h-4 w-4 mr-2" />
            Procedures
          </TabsTrigger>
          <TabsTrigger value="activities" className="text-slate-900">
            <BookOpen className="h-4 w-4 mr-2" />
            Emergency Activities
          </TabsTrigger>
        </TabsList>

        <TabsContent value="subplans">
          <SubPlansGenerator profile={profile} />
        </TabsContent>

        <TabsContent value="procedures">
          <div className="space-y-6">
            <Card className="bg-white/60 backdrop-blur-sm border-blue-300/50">
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle className="text-slate-900">
                      Classroom Procedures
                    </CardTitle>
                    <CardDescription className="text-slate-900">
                      Standard procedures for substitutes to follow
                    </CardDescription>
                  </div>
                  <Button variant="outline" onClick={copyAllProcedures}>
                    <Copy className="h-4 w-4 mr-2" />
                    Copy All
                  </Button>
                </div>
              </CardHeader>
            </Card>

            <div className="grid md:grid-cols-2 gap-6">
              <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <CardTitle className="text-slate-900">
                      🌅 Arrival Procedures
                    </CardTitle>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() =>
                        copyProcedures("Arrival", procedures.arrival)
                      }
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <ol className="space-y-2">
                    {procedures.arrival.map((item, index) => (
                      <li
                        key={index}
                        className="text-slate-900 text-sm flex items-start gap-2"
                      >
                        <span className="bg-green-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs flex-shrink-0">
                          {index + 1}
                        </span>
                        {item}
                      </li>
                    ))}
                  </ol>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200">
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <CardTitle className="text-slate-900">
                      🔄 Transition Procedures
                    </CardTitle>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() =>
                        copyProcedures("Transitions", procedures.transitions)
                      }
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <ol className="space-y-2">
                    {procedures.transitions.map((item, index) => (
                      <li
                        key={index}
                        className="text-slate-900 text-sm flex items-start gap-2"
                      >
                        <span className="bg-blue-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs flex-shrink-0">
                          {index + 1}
                        </span>
                        {item}
                      </li>
                    ))}
                  </ol>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-orange-50 to-amber-50 border-orange-200">
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <CardTitle className="text-slate-900">
                      🌇 Dismissal Procedures
                    </CardTitle>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() =>
                        copyProcedures("Dismissal", procedures.dismissal)
                      }
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <ol className="space-y-2">
                    {procedures.dismissal.map((item, index) => (
                      <li
                        key={index}
                        className="text-slate-900 text-sm flex items-start gap-2"
                      >
                        <span className="bg-orange-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs flex-shrink-0">
                          {index + 1}
                        </span>
                        {item}
                      </li>
                    ))}
                  </ol>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200">
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <CardTitle className="text-slate-900">
                      🚻 Bathroom Procedures
                    </CardTitle>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() =>
                        copyProcedures("Bathroom", procedures.bathroom)
                      }
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <ol className="space-y-2">
                    {procedures.bathroom.map((item, index) => (
                      <li
                        key={index}
                        className="text-slate-900 text-sm flex items-start gap-2"
                      >
                        <span className="bg-purple-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs flex-shrink-0">
                          {index + 1}
                        </span>
                        {item}
                      </li>
                    ))}
                  </ol>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="activities">
          <div className="space-y-6">
            <Card className="bg-white/60 backdrop-blur-sm border-green-300/50">
              <CardHeader>
                <CardTitle className="text-slate-900">
                  Emergency Activities
                </CardTitle>
                <CardDescription className="text-slate-900">
                  Ready-to-use activities when plans fall through or extra time
                  is needed
                </CardDescription>
              </CardHeader>
            </Card>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {emergencyActivities.map((activity, index) => (
                <Card
                  key={index}
                  className="bg-white/60 backdrop-blur-sm border-slate-200"
                >
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-slate-900 text-lg">
                        {activity.title}
                      </CardTitle>
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-semibold rounded">
                        {activity.duration}
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <p className="text-xs font-semibold text-slate-900 uppercase">
                        Materials:
                      </p>
                      <p className="text-sm text-slate-900">
                        {activity.materials}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-900 uppercase">
                        Instructions:
                      </p>
                      <p className="text-sm text-slate-900">
                        {activity.instructions}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
