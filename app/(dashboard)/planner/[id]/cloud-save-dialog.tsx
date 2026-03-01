"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Cloud, Copy, Check } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

interface CloudSaveDialogProps {
  lessonPlanId: string;
  weekDate: string;
}

export function CloudSaveDialog({
  lessonPlanId,
  weekDate,
}: CloudSaveDialogProps) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const { toast } = useToast();

  const formats = [
    { name: "Word Document", ext: "docx", icon: "📄" },
    { name: "PDF", ext: "pdf", icon: "📕" },
    { name: "Plain Text", ext: "txt", icon: "📝" },
    { name: "Markdown", ext: "md", icon: "📋" },
    { name: "HTML", ext: "html", icon: "🌐" },
  ];

  const getDownloadUrl = (format: string) => {
    return `${window.location.origin}/api/planner/export/${lessonPlanId}?format=${format}`;
  };

  const handleCopyUrl = (format: string) => {
    const url = getDownloadUrl(format);
    navigator.clipboard.writeText(url);
    setCopied(format);

    toast({
      title: "Link Copied!",
      description: "Download link copied to clipboard",
    });

    setTimeout(() => setCopied(null), 2000);
  };

  const handleOpenInNewTab = (format: string) => {
    window.open(getDownloadUrl(format), "_blank");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className="border-slate-300 bg-white text-slate-900"
        >
          <Cloud className="h-4 w-4 mr-2" />
          Save to Cloud
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[525px]">
        <DialogHeader>
          <DialogTitle>Save to Your Cloud</DialogTitle>
          <DialogDescription>
            Download files directly or copy links to save to Google Drive,
            OneDrive, Dropbox, iCloud, pCloud, or any cloud service
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-4">
          <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
            <p className="text-sm text-slate-700 font-medium mb-2">
              💡 How to save to your cloud:
            </p>
            <ol className="text-sm text-slate-600 space-y-1 list-decimal list-inside">
              <li>Click "Download" to save locally</li>
              <li>Upload the file to your cloud service, OR</li>
              <li>
                Copy the link and paste it into your cloud's "Add from URL"
                feature
              </li>
            </ol>
          </div>

          <div className="space-y-2">
            {formats.map((format) => (
              <div
                key={format.ext}
                className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-200 hover:bg-slate-100 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{format.icon}</span>
                  <div>
                    <p className="font-medium text-slate-900">{format.name}</p>
                    <p className="text-xs text-slate-500">
                      lesson-plan-{weekDate}.{format.ext}
                    </p>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleCopyUrl(format.ext)}
                    className="border-slate-300"
                  >
                    {copied === format.ext ? (
                      <>
                        <Check className="h-3 w-3 mr-1" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3 mr-1" />
                        Copy Link
                      </>
                    )}
                  </Button>

                  <Button
                    size="sm"
                    onClick={() => handleOpenInNewTab(format.ext)}
                    className="bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white"
                  >
                    Download
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
            <p className="text-xs text-slate-600">
              <strong>Tip:</strong> Most cloud services let you upload files by
              dragging them into the browser window, or use their "Upload"
              button. Some also support pasting download links directly.
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
