import { useCallback, useState } from "react";
import Cropper, { Area } from "react-easy-crop";
import { X } from "lucide-react";

type Props = {
  file: File;
  aspect?: number;
  cropShape?: "rect" | "round";
  onCancel: () => void;
  onCropped: (blob: Blob) => void;
};

async function getCroppedBlob(imageSrc: string, area: Area, mime = "image/jpeg"): Promise<Blob> {
  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = imageSrc;
  });
  const canvas = document.createElement("canvas");
  canvas.width = area.width;
  canvas.height = area.height;
  const ctx = canvas.getContext("2d")!;
  // Keep transparency for PNG/WebP — clearRect ensures the canvas starts fully transparent.
  ctx.clearRect(0, 0, area.width, area.height);
  ctx.drawImage(image, area.x, area.y, area.width, area.height, 0, 0, area.width, area.height);
  const quality = mime === "image/png" ? undefined : 0.92;
  return await new Promise<Blob>((resolve) => canvas.toBlob((b) => resolve(b!), mime, quality));
}

export function ImageCropDialog({ file, aspect = 1, cropShape = "round", onCancel, onCropped }: Props) {
  const [src] = useState(() => URL.createObjectURL(file));
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [areaPixels, setAreaPixels] = useState<Area | null>(null);
  const [busy, setBusy] = useState(false);

  const onComplete = useCallback((_: Area, pixels: Area) => setAreaPixels(pixels), []);

  const handleSave = async () => {
    if (!areaPixels) return;
    setBusy(true);
    try {
      // Preserve transparency when the source is PNG/WebP, otherwise default to JPEG.
      const sourceType = (file as File).type || "";
      const mime = sourceType === "image/png" || sourceType === "image/webp" ? sourceType : "image/jpeg";
      const blob = await getCroppedBlob(src, areaPixels, mime);
      onCropped(blob);
    } finally {
      setBusy(false);
      URL.revokeObjectURL(src);
    }
  };

  return (
    <div className="fixed inset-0 z-[90] bg-foreground/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-background rounded-3xl w-full max-w-lg overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h3 className="text-lg">قص الصورة</h3>
          <button onClick={onCancel} className="p-2 hover:bg-secondary rounded-full">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="relative w-full h-[360px] bg-foreground">
          <Cropper
            image={src}
            crop={crop}
            zoom={zoom}
            aspect={aspect}
            cropShape={cropShape}
            showGrid={false}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={onComplete}
          />
        </div>
        <div className="p-4 space-y-3">
          <div>
            <label className="text-xs text-muted-foreground block mb-1">تكبير</label>
            <input
              type="range"
              min={1}
              max={3}
              step={0.01}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="w-full accent-[var(--gold)]"
            />
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleSave}
              disabled={busy || !areaPixels}
              className="flex-1 h-11 rounded-full bg-foreground text-background disabled:opacity-50"
            >
              {busy ? "جاري المعالجة..." : "تأكيد"}
            </button>
            <button onClick={onCancel} className="px-6 h-11 rounded-full border border-border">
              إلغاء
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
