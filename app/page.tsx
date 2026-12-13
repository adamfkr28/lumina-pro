"use client";

import { useState, useRef, useCallback } from "react";
import { Jimp, parseCubeLut } from "jimp";
import Webcam from "react-webcam";

export default function Home() {
  const [activeTab, setActiveTab] = useState<"studio" | "camera">("studio");

  return (
    <main className="min-h-screen bg-[#f4f0ec] text-[#3e322c] font-sans selection:bg-[#8c6f5e]/30">
      {/* HEADER */}
      <header className="border-b border-[#e1d6cc] bg-[#f4f0ec]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#5c463a] flex items-center justify-center font-bold text-[#f4f0ec] shadow-sm">L</div>
            <h1 className="text-xl font-bold tracking-tight text-[#3e322c]">Lumina Pro</h1>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setActiveTab("studio")} className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${activeTab === "studio" ? "bg-[#5c463a] text-[#f4f0ec]" : "text-[#7a6559] hover:bg-[#e8dfd5]"}`}>Studio Edit</button>
            <button onClick={() => setActiveTab("camera")} className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${activeTab === "camera" ? "bg-[#5c463a] text-[#f4f0ec]" : "text-[#7a6559] hover:bg-[#e8dfd5]"}`}>Kamera Pro</button>
          </div>
          <div className="hidden md:block text-xs font-semibold text-[#7a6559] bg-[#e8dfd5] px-4 py-1.5 rounded-full border border-[#d6c8bc]">
            made.by addamfkr28
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-8">
        {activeTab === "studio" ? <StudioEditor /> : <ProCamera />}
      </div>

      <footer className="border-t border-[#e1d6cc] py-8 text-center text-[#9c887a] text-sm mt-auto font-medium">
        <p>© 2026 Lumina Pro. Crafted with Next.js & Jimp.</p>
      </footer>
    </main>
  );
}

// ==========================================
// KOMPONEN 1: STUDIO EDITOR (Yang tadi)
// ==========================================
function StudioEditor() {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [editedImage, setEditedImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [sliderPosition, setSliderPosition] = useState(50);
  const sliderRef = useRef<HTMLDivElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      setOriginalImage(event.target?.result as string);
      setEditedImage(null);
      setSliderPosition(50);
    };
    reader.readAsDataURL(file);
  };

  const applyLut = async (hdMode: boolean = false) => {
    if (!originalImage) return;
    setIsProcessing(true);
    try {
      const lutResponse = await fetch("/portra400.cube");
      const lutText = await lutResponse.text();
      const lut = parseCubeLut(lutText);
      const image = await Jimp.read(originalImage);

      image.colorGrade(lut, { strength: 0.85 });

      if (hdMode) {
        // Algoritma HD: Sharpen, Contrast, & Normalize
        image.contrast(0.1);
        image.normalize();
        image.convolute([
          [0, -1, 0],
          [-1, 5, -1],
          [0, -1, 0]
        ]); // Kernel Sharpening
      }

      const resultDataUrl = await image.getBase64("image/jpeg", { quality: 100 });
      setEditedImage(resultDataUrl);
    } catch (error: any) {
      alert(`Error: ${error.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSliderMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!sliderRef.current) return;
    const rect = sliderRef.current.getBoundingClientRect();
    let clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    const position = ((clientX - rect.left) / rect.width) * 100;
    setSliderPosition(Math.max(0, Math.min(100, position)));
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-extrabold mb-2 text-[#3e322c]">Studio Edit</h2>
        <p className="text-[#7a6559]">Terapkan color science sinematik & HD Sharpening.</p>
      </div>

      {!originalImage ? (
        <div onClick={() => fileInputRef.current?.click()} className="border-2 border-dashed border-[#cbb9aa] hover:border-[#8c6f5e] bg-[#e8dfd5]/50 hover:bg-[#e8dfd5] rounded-3xl p-16 text-center cursor-pointer transition-all duration-300">
          <div className="w-16 h-16 bg-[#d6c8bc] rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-[#5c463a]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"></path></svg>
          </div>
          <h3 className="text-xl font-bold mb-2">Upload Foto Lo</h3>
        </div>
      ) : (
        <div className="space-y-4">
          <div ref={sliderRef} className="relative w-full aspect-video bg-[#2a221d] rounded-2xl overflow-hidden border-4 border-[#e8dfd5] shadow-xl" onMouseMove={(e) => e.buttons === 1 && handleSliderMove(e)} onTouchMove={handleSliderMove}>
            <img src={originalImage} className="absolute inset-0 w-full h-full object-contain pointer-events-none" />
            {editedImage && (
              <div className="absolute inset-0 w-full h-full pointer-events-none" style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}>
                <img src={editedImage} className="absolute inset-0 w-full h-full object-contain" />
              </div>
            )}
            {editedImage && (
              <div className="absolute top-0 bottom-0 w-1 bg-[#f4f0ec] cursor-ew-resize z-10 flex items-center justify-center" style={{ left: `${sliderPosition}%`, transform: 'translateX(-50%)' }}>
                <div className="w-8 h-8 bg-[#f4f0ec] rounded-full shadow-lg border-2 border-[#cbb9aa]"></div>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-3 items-center justify-between bg-[#e8dfd5] p-4 rounded-2xl border border-[#d6c8bc]">
            <div className="flex gap-3">
              <button onClick={() => fileInputRef.current?.click()} className="px-4 py-2 bg-[#f4f0ec] rounded-xl font-semibold border border-[#d6c8bc]">Ganti</button>
              <button onClick={() => applyLut(false)} disabled={isProcessing} className="px-4 py-2 bg-[#5c463a] text-[#f4f0ec] rounded-xl font-semibold">Lumina Look</button>
              <button onClick={() => applyLut(true)} disabled={isProcessing} className="px-4 py-2 bg-[#8c6f5e] text-white rounded-xl font-bold shadow-md flex gap-2 items-center">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                {isProcessing ? "Proses..." : "Lumina HD (Pro)"}
              </button>
            </div>
            {editedImage && (
              <a href={editedImage} download="Lumina-HD.jpg" className="px-4 py-2 bg-[#3e322c] text-white rounded-xl font-bold">Download</a>
            )}
          </div>
        </div>
      )}
      <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
    </div>
  );
}

// ==========================================
// KOMPONEN 2: PRO CAMERA (Kamera Bawaan Web)
// ==========================================
function ProCamera() {
  const webcamRef = useRef<Webcam>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [showGrid, setShowGrid] = useState(true);
  const [lightMode, setLightMode] = useState<"normal" | "golden" | "dramatic">("normal");
  const [facingMode, setFacingMode] = useState<"user" | "environment">("environment");

  const capture = useCallback(() => {
    const imageSrc = webcamRef.current?.getScreenshot();
    if (imageSrc) setCapturedImage(imageSrc);
  }, [webcamRef]);

  const applyLighting = async () => {
    if (!capturedImage) return;
    const image = await Jimp.read(capturedImage);
    
    if (lightMode === "golden") {
      image.color([{ apply: 'red', params: [15] }, { apply: 'green', params: [5] }]);
      image.brightness(0.1);
    } else if (lightMode === "dramatic") {
      image.contrast(0.3);
      image.color([{ apply: 'blue', params: [-10] }]);
    }
    
    // Simulasi HD Super Resolution
    image.normalize();
    image.convolute([[0, -1, 0], [-1, 5, -1], [0, -1, 0]]); // Sharpening
    
    const result = await image.getBase64("image/jpeg", { quality: 100 });
    setCapturedImage(result);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-extrabold mb-2 text-[#3e322c]">Kamera Pro</h2>
        <p className="text-[#7a6559]">Bidikan maksimal (48MP) dengan bantuan AI Super-Res & Grid.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* VIEWFINDER */}
        <div className="md:col-span-2 relative aspect-[4/3] bg-black rounded-2xl overflow-hidden border-4 border-[#e8dfd5] shadow-xl">
          {!capturedImage ? (
            <Webcam
              audio={false}
              ref={webcamRef}
              screenshotFormat="image/jpeg"
              videoConstraints={{ facingMode }}
              className="w-full h-full object-cover"
            />
          ) : (
            <img src={capturedImage} className="w-full h-full object-cover" />
          )}

          {/* Grid Overlay */}
          {showGrid && !capturedImage && (
            <div className="absolute inset-0 pointer-events-none opacity-50">
              <div className="absolute left-1/3 top-0 bottom-0 w-px bg-white"></div>
              <div className="absolute left-2/3 top-0 bottom-0 w-px bg-white"></div>
              <div className="absolute top-1/3 left-0 right-0 h-px bg-white"></div>
              <div className="absolute top-2/3 left-0 right-0 h-px bg-white"></div>
            </div>
          )}

          {/* Top Bar */}
          <div className="absolute top-4 left-4 right-4 flex justify-between z-10 text-white font-mono text-xs">
            <div className="bg-black/50 px-2 py-1 rounded">48MP MAX</div>
            <div className="bg-black/50 px-2 py-1 rounded">ISO 100 • 1/120s</div>
          </div>
        </div>

        {/* CONTROLS */}
        <div className="bg-[#e8dfd5] p-5 rounded-2xl border border-[#d6c8bc] space-y-4 flex flex-col justify-center">
          {!capturedImage ? (
            <>
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[#7a6559]">Lighting & Mood</p>
                <select value={lightMode} onChange={(e) => setLightMode(e.target.value as any)} className="w-full bg-[#f4f0ec] border border-[#cbb9aa] text-[#3e322c] rounded-lg p-2 text-sm font-semibold">
                  <option value="normal">Natural (Normal)</option>
                  <option value="golden">Golden Hour (Hangat)</option>
                  <option value="dramatic">Dramatic (Kontras)</option>
                </select>
              </div>
              
              <div className="flex items-center gap-2">
                <input type="checkbox" id="grid" checked={showGrid} onChange={(e) => setShowGrid(e.target.checked)} className="w-4 h-4 accent-[#5c463a]" />
                <label htmlFor="grid" className="text-sm font-semibold text-[#3e322c]">Tampilkan Grid (Rule of Thirds)</label>
              </div>

              <button onClick={() => setFacingMode(facingMode === "environment" ? "user" : "environment")} className="w-full py-2 bg-[#cbb9aa] text-[#3e322c] rounded-lg font-bold text-sm">Ganti Kamera (Depan/Belakang)</button>
              <button onClick={capture} className="w-full py-4 bg-[#5c463a] hover:bg-[#4a372d] text-white rounded-xl font-bold text-lg shadow-lg flex items-center justify-center gap-2">
                <div className="w-4 h-4 bg-red-500 rounded-full animate-pulse"></div> JEPRET
              </button>
            </>
          ) : (
            <>
              <p className="text-sm font-semibold text-center mb-2">Evaluasi Pencahayaan & HD</p>
              <button onClick={applyLighting} className="w-full py-3 bg-[#8c6f5e] text-white rounded-xl font-bold shadow-md">Terapkan Sinar AI & HD</button>
              <a href={capturedImage} download="Lumina-Camera-Pro.jpg" className="block text-center w-full py-3 bg-[#3e322c] text-white rounded-xl font-bold">Download HD</a>
              <button onClick={() => setCapturedImage(null)} className="w-full py-2 bg-transparent text-[#7a6559] font-semibold text-sm underline">Ambil Ulang Foto</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}