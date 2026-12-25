"use client";

import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ReportDownloadButton({ className = "" }) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={handlePrint}
      className={`cursor-pointer gap-1.5 border-white/15 bg-white/[0.04] text-zinc-200 hover:bg-white/10 hover:text-white ${className}`}
    >
      <Download className="h-3.5 w-3.5" />
      Download Report
    </Button>
  );
}
