"use client";

import { useState } from "react";
import { PDFDocument } from "pdf-lib";
import { Upload, Loader2, Merge, X, ArrowUp, ArrowDown, ChevronLeft, Settings as SettingsIcon, Home, Files } from "lucide-react";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export default function MergePdfPage() {
  const { toast } = useToast();
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      const newFiles = Array.from(files).filter(f => f.type === "application/pdf");
      setSelectedFiles(prev => [...prev, ...newFiles]);
    }
  };
  
  const moveFile = (index: number, direction: 'up' | 'down') => {
    const newFiles = [...selectedFiles];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex >= 0 && targetIndex < newFiles.length) {
      [newFiles[index], newFiles[targetIndex]] = [newFiles[targetIndex], newFiles[index]];
      setSelectedFiles(newFiles);
    }
  };

  const handleMergePdfs = async () => {
    if (selectedFiles.length < 2) {
      toast({ variant: "destructive", title: "Select at least 2 files" });
      return;
    }

    setIsLoading(true);

    try {
      const mergedPdf = await PDFDocument.create();
      for (const file of selectedFiles) {
        const pdfBytes = await file.arrayBuffer();
        const pdfDoc = await PDFDocument.load(pdfBytes);
        const copiedPages = await mergedPdf.copyPages(pdfDoc, pdfDoc.getPageIndices());
        copiedPages.forEach(p => mergedPdf.addPage(p));
      }
      const mergedPdfBytes = await mergedPdf.save();
      const blob = new Blob([mergedPdfBytes], { type: "application/pdf" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = "merged-document.pdf";
      link.click();
      toast({ title: "PDFs Merged Successfully" });
    } catch (error) {
      toast({ variant: "destructive", title: "Error merging PDFs" });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="border-b bg-card px-6 py-4">
        <div className="container mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-4">
            <Button asChild variant="ghost" size="sm">
              <Link href="/dashboard">
                <ChevronLeft className="size-4 mr-1" />
                Back
              </Link>
            </Button>
            <span className="text-xl font-black tracking-tighter uppercase text-primary">PDF STUDIO</span>
          </div>
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="icon" className="rounded-full">
              <Link href="/">
                <Home className="size-5" />
              </Link>
            </Button>
            <Button asChild variant="ghost" size="icon" className="rounded-full">
              <Link href="/settings">
                <SettingsIcon className="size-5" />
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 p-4 md:p-8 bg-slate-50/50 dark:bg-slate-950/20">
        <div className="container mx-auto max-w-4xl">
          <Card className="mx-auto border-none shadow-sm bg-white dark:bg-card">
            <CardHeader className="flex flex-row items-start justify-between">
              <div className="space-y-1">
                <CardTitle>Merge Multiple PDFs</CardTitle>
                <CardDescription>Combine multiple documents into a single, professional PDF file.</CardDescription>
              </div>
              <div className="hidden sm:flex p-2 rounded-xl bg-indigo-50 dark:bg-indigo-900/20">
                <Files className="size-6 text-indigo-600" />
              </div>
            </CardHeader>
            <CardContent className="space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="pdf-upload" className={cn(buttonVariants({variant: 'outline'}), "cursor-pointer w-full")}>
                    <Upload className="size-4 mr-2" /> Select Files
                  </Label>
                  <Input id="pdf-upload" type="file" accept="application/pdf" multiple onChange={handleFileChange} className="hidden" disabled={isLoading} />
                </div>
                <Button onClick={handleMergePdfs} disabled={selectedFiles.length < 2 || isLoading} className="w-full font-bold shadow-lg shadow-indigo-500/10">
                  {isLoading ? <Loader2 className="animate-spin mr-2 h-4 w-4" /> : <Merge className="size-4 mr-2" />}
                  Merge {selectedFiles.length > 0 ? selectedFiles.length : ""} Documents
                </Button>
              </div>

              {selectedFiles.length > 0 ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500">Document Queue</h3>
                    <Button variant="ghost" size="sm" onClick={() => setSelectedFiles([])} className="text-destructive h-7 text-xs">Clear List</Button>
                  </div>
                  <ul className="space-y-3">
                    {selectedFiles.map((file, i) => (
                      <li key={i} className="group flex items-center justify-between p-4 border rounded-xl bg-slate-50/50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 transition-all hover:border-indigo-200 dark:hover:border-indigo-900">
                        <div className="flex items-center gap-4 truncate">
                          <span className="flex items-center justify-center size-8 rounded-lg bg-white dark:bg-slate-800 text-xs font-bold shadow-sm">{i + 1}</span>
                          <span className="font-semibold text-sm truncate text-slate-700 dark:text-slate-300">{file.name}</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <Button size="icon" variant="ghost" className="h-8 w-8 rounded-full" onClick={() => moveFile(i, 'up')} disabled={i === 0}><ArrowUp className="h-4 w-4"/></Button>
                            <Button size="icon" variant="ghost" className="h-8 w-8 rounded-full" onClick={() => moveFile(i, 'down')} disabled={i === selectedFiles.length - 1}><ArrowDown className="h-4 w-4"/></Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full text-destructive hover:bg-destructive/10" onClick={() => setSelectedFiles(s => s.filter((_, idx) => idx !== i))}><X className="h-4 w-4"/></Button>
                        </div>
                      </li>
                    ))}
                  </ul>
                  <p className="text-center text-[11px] text-slate-400 italic">Drag-and-drop support coming soon. Use arrows to reorder.</p>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-16 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl bg-slate-50/50 dark:bg-slate-950/20">
                  <div className="p-4 rounded-full bg-slate-100 dark:bg-slate-900 mb-4 text-slate-300">
                    <Files className="size-8" />
                  </div>
                  <p className="text-slate-500 text-sm font-medium">Ready to combine?</p>
                  <p className="text-slate-400 text-xs mt-1">Upload at least 2 PDF files to begin.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
