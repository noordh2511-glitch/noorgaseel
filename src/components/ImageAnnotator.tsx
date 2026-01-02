import { useRef, useState } from 'react';

/* ===================================
   IMAGE ANNOTATOR
=================================== */

export default function ImageAnnotator({
  onSave,
}: {
  onSave: (dataUrl: string) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const [drawing, setDrawing] = useState(false);

  function startDraw(e: any) {
    setDrawing(true);
    draw(e);
  }

  function endDraw() {
    setDrawing(false);
  }

  function draw(e: any) {
    if (!drawing) return;

    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    const rect = canvas.getBoundingClientRect();

    ctx.strokeStyle = 'red';
    ctx.lineWidth = 4;

    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
  }

  function loadImage(file: File) {
    const img = imgRef.current!;
    const reader = new FileReader();
    reader.onload = () => {
      img.src = reader.result as string;
      img.onload = () => {
        const canvas = canvasRef.current!;
        canvas.width = img.width;
        canvas.height = img.height;
        canvas.getContext('2d')!.drawImage(img, 0, 0);
      };
    };
    reader.readAsDataURL(file);
  }

  function save() {
    const canvas = canvasRef.current!;
    onSave(canvas.toDataURL('image/png'));
  }

  return (
    <div>
      <input
        type="file"
        accept="image/*"
        onChange={(e) => e.target.files && loadImage(e.target.files[0])}
      />

      <div style={{ position: 'relative' }}>
        <img ref={imgRef} hidden />
        <canvas
          ref={canvasRef}
          style={{
            border: '1px solid #ccc',
            maxWidth: '100%',
          }}
          onMouseDown={startDraw}
          onMouseUp={endDraw}
          onMouseMove={draw}
          onTouchStart={startDraw}
          onTouchEnd={endDraw}
          onTouchMove={draw}
        />
      </div>

      <button onClick={save}>💾 حفظ الصورة</button>
    </div>
  );
}
