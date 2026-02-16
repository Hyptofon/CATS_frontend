"use client";

import { useRef, useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Download, Printer, QrCode } from "lucide-react";

import { jsPDF } from "jspdf";

interface QrCodeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  containerCode: string;
}

export function QrCodeDialog({ open, onOpenChange, containerCode }: QrCodeDialogProps) {
  const svgRef = useRef<HTMLDivElement>(null);
  const appUrl = typeof window !== "undefined" ? window.location.origin : "";
  const qrUrl = `${appUrl}/containers/${containerCode}`;
  const [logoSrc, setLogoSrc] = useState<string | null>(null);
  const [logoSize, setLogoSize] = useState({ width: 48, height: 48 });

  useEffect(() => {
    if (open) {
      // Fetch logo and convert to base64 to ensure it works in downloads/canvas
      fetch("/logo.png")
        .then((res) => {
          if (res.ok) return res.blob();
          throw new Error("Logo not found");
        })
        .then((blob) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            const base64data = reader.result as string;
            setLogoSrc(base64data);

            // Calculate aspect ratio to avoid stretching
            const img = new Image();
            img.onload = () => {
              const maxSize = 80;
              const ratio = img.naturalWidth / img.naturalHeight;

              let width = maxSize;
              let height = maxSize;

              if (ratio > 1) {
                // Wider than tall
                height = maxSize / ratio;
              } else {
                // Taller than wide
                width = maxSize * ratio;
              }

              setLogoSize({ width, height });
            };
            img.src = base64data;
          };
          reader.readAsDataURL(blob);
        })
        .catch(() => setLogoSrc(null));
    }
  }, [open]);

  const getCanvasFromSvg = (callback: (canvas: HTMLCanvasElement) => void) => {
    const svgElement = svgRef.current?.querySelector("svg");
    if (!svgElement) return;

    const canvas = document.createElement("canvas");
    const size = 300;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const svgData = new XMLSerializer().serializeToString(svgElement);
    const img = new Image();
    img.crossOrigin = "anonymous";

    img.onload = () => {
      ctx.fillStyle = "#ffffffff";
      ctx.fillRect(0, 0, size, size);
      ctx.drawImage(img, 0, 0, size, size);
      callback(canvas);
    };

    img.src = `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svgData)))}`;
  };

  const handleDownloadPNG = () => {
    getCanvasFromSvg((canvas) => {
      const url = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      a.download = `qr-${containerCode}.png`;
      a.click();
    });
  };

  const handleDownloadJPEG = () => {
    getCanvasFromSvg((canvas) => {
      const url = canvas.toDataURL("image/jpeg", 0.9);
      const a = document.createElement("a");
      a.href = url;
      a.download = `qr-${containerCode}.jpg`;
      a.click();
    });
  };

  const handleDownloadPDF = () => {
    getCanvasFromSvg((canvas) => {
      const imgData = canvas.toDataURL("image/jpeg", 1.0);
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: [100, 150]
      });
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgSize = 80;
      const x = (pdfWidth - imgSize) / 2;
      const y = (pdfHeight - imgSize) / 2 - 10;
      pdf.addImage(imgData, "JPEG", x, y, imgSize, imgSize);
      pdf.setFontSize(16);
      pdf.text(containerCode, pdfWidth / 2, y + imgSize + 10, { align: "center" });
      pdf.setFontSize(10);
      pdf.text(qrUrl, pdfWidth / 2, y + imgSize + 20, { align: "center" });

      pdf.save(`qr-${containerCode}.pdf`);
    });
  };

  const handlePrint = () => {
    const svgElement = svgRef.current?.querySelector("svg");
    if (!svgElement) return;
    const svgData = new XMLSerializer().serializeToString(svgElement);
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;
    printWindow.document.write(`
      <html><head><title>QR - ${containerCode}</title></head>
      <body style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh;margin:0;font-family:sans-serif;">
        ${svgData}
        <p style="margin-top:16px;font-size:24px;font-weight:bold;">${containerCode}</p>
        <p style="margin-top:8px;font-size:14px;color:#666;">${qrUrl}</p>
      </body></html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>QR-код тари {containerCode}</DialogTitle>
          <DialogDescription>
            Скануйте QR-код для швидкого доступу до тари
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col items-center gap-6 py-4">
          {/* QR with premium gradient border (no spin — scannable!) */}
          <div className="qr-gradient-border animate-fade-in-scale">
            <div ref={svgRef} className="rounded-xl bg-white p-4">
              <QRCodeSVG
                value={qrUrl}
                size={256}
                level="H"
                imageSettings={logoSrc ? {
                  src: logoSrc,
                  x: undefined,
                  y: undefined,
                  height: logoSize.height,
                  width: logoSize.width,
                  excavate: true,
                } : undefined}
              />
            </div>
          </div>

          {/* Container code badge */}
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-primary/10 via-primary/5 to-primary/10 border border-primary/15">
            <QrCode className="h-4 w-4 text-primary" />
            <span className="text-sm font-bold gradient-text tracking-wider">{containerCode}</span>
          </div>

          {/* Gradient divider */}
          <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-primary/20 to-transparent" />

          <div className="grid grid-cols-2 gap-3 w-full">
            <Button variant="outline" onClick={handleDownloadPNG} className="animate-fade-in-up" style={{ animationDelay: '0.1s', animationFillMode: 'backwards' }}>
              <Download className="h-4 w-4 mr-2" />
              PNG
            </Button>
            <Button variant="outline" onClick={handleDownloadJPEG} className="animate-fade-in-up" style={{ animationDelay: '0.15s', animationFillMode: 'backwards' }}>
              <Download className="h-4 w-4 mr-2" />
              JPEG
            </Button>
            <Button variant="outline" onClick={handleDownloadPDF} className="animate-fade-in-up" style={{ animationDelay: '0.2s', animationFillMode: 'backwards' }}>
              <Download className="h-4 w-4 mr-2" />
              PDF
            </Button>
            <Button variant="outline" onClick={handlePrint} className="animate-fade-in-up" style={{ animationDelay: '0.25s', animationFillMode: 'backwards' }}>
              <Printer className="h-4 w-4 mr-2" />
              Друк
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
