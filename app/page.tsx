"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { Jimp } from "jimp";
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
            <span className="text-[10px] bg-[#8c6f5e] text-white px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">V2.0 AI</span>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setActiveTab("studio")} className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${activeTab === "studio" ? "bg-[#5c463a] text-[#f4f0ec]" : "text-[#7a6559] hover:bg-[#e8dfd5]"}`}>Smart Studio</button>
            <button onClick={() => setActiveTab("camera")} className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${activeTab === "camera" ? "bg-[#5c463a] text-[#f4f0ec]" : "text-[#7a6559] hover:bg-[#e8dfd5]"}`}>Pro Camera</button>
          </div>
          <div className="hidden md:block text-xs font-semibold text-[#7a6559] bg-[#e8dfd5] px-4 py-1.5 rounded-full border border-[#d6c8bc]">
            made.by addamfkr28
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-8">
        {activeTab === "studio" ? <SmartStudio /> : <ProCamera />}
      </div>

      <footer className="border-t border-[#e1d6cc] py-8 text-center text-[#9c887a] text-sm mt-auto font-medium">
        <p>© 2026 Lumina Pro. Computational Photography Engine.</p>
      </footer>
    </main>
  );
}

// ==========================================
// KOMPONEN 1: SMART STUDIO (AI Auto-Edit)
// ==========================================
function SmartStudio() {
  const [image, setImage] = useState<string | null>(null);
  const [imageObj, setImageObj] = useState<any>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [aiStatus, setAiStatus] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = async (event) => {
      const b64 = event.target?.result as string;
      setImage(b64);
      const img = await Jimp.read(b64);
      setImageObj(img);
      setAiStatus("Siap dianalisis. Klik Smart Auto-Edit.");
    };
    reader.readAsDataURL(file);
  };

  const calculateHistogram = (img: any) => {
    let totalBrightness = 0;
    let count = 0;
    // Sampling pixel untuk kecepatan (skip tiap 10 pixel)
    for (let y = 0; y < img.bitmap.height; y += 10) {
      for (let x = 0; x < img.bitmap.width; x += 10) {
        const idx = (img.bitmap.width * y + x) << 2;
        const r = img.bitmap.data[idx];
        const g = img.bitmap.data[idx + 1];
        const b = img.bitmap.data[idx + 2];
        // Rumus Luminance (Tingkat Kecerahan)
        totalBrightness += (0.299 * r + 0.587 * g + 0.114 * b);
        count++;
      }
    }
    return totalBrightness / count;
  };

  const smartAutoEdit = async () => {
    if (!imageObj) return;
    setIsProcessing(true);
    setAiStatus("Menganalisis Histogram...");

    try {
      // Clone gambar biar asli ga rusak
      const img = imageObj.clone();
      const avgBrightness = calculateHistogram(img);
      
      let selectedLut = "normal";

      // LOGIKA AI (Histogram & Scene Detection)
      if (avgBrightness < 90) {
        // Foto Gelap (Low-light / Night)
        setAiStatus("Terdeteksi: Foto Gelap. Menerapkan 'Night Cinematic'...");
        selectedLut = "cinematic";
      } else if (avgBrightness > 180) {
        // Foto Terang (Overexposed / Outdoor)
        setAiStatus("Terdeteksi: Terlalu Terang. Menerapkan 'Portra 400 & Highlight Recovery'...");
        selectedLut = "portra";
      } else {
        // Foto Normal
        setAiStatus("Terdeteksi: Pencahayaan Seimbang. Menerapkan 'Lumina Natural HD'...");
        selectedLut = "portra";
      }

      // 1. Terapkan Base Tone (Tanpa LUT File, pakai Jimp Color Matrix)
      if (selectedLut === "cinematic") {
        img.contrast(0.15);
        img.color([{ apply: 'blue', params: [-10] }, { apply: 'red', params: [5] }]);
        img.brightness(0.1); // Angkat shadow
      } else {
        img.contrast(0.05);
        img.color([{ apply: 'red', params: [10] }, { apply: 'green', params: [5] }]); // Warmth Portra
      }

      // 2. Algoritma Super HD Sharpening (Edge-Directed)
      setAiStatus("Menerapkan Edge-Sharpening...");
      img.convolute([
        [0, -0.5, 0],
        [-0.5, 3, -0.5],
        [0, -0.5, 0]
      ]);

      // 3. Final Polish: Normalize (Bikin dynamic range maksimal)
      img.normalize();

      const result = await img.getBase64("image/jpeg", { quality: 100 });
      setImage(result);
      setAiStatus("Selesai! Hasil sudah di-optimasi AI.");
    } catch (err) {
      console.error(err);
      setAiStatus("Gagal memproses gambar.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-extrabold mb-2 text-[#3e322c]">Smart AI Studio</h2>
        <p className="text-[#7a6559]">Biarkan AI yang menganalisis kecerahan dan memilih *tone* terbaik.</p>
      </div>

      {!image ? (
        <div onClick={() => fileInputRef.current?.click()} className="border-2 border-dashed border-[#cbb9aa] hover:border-[#8c6f5e] bg-[#e8dfd5]/50 hover:bg-[#e8dfd5] rounded-3xl p-16 text-center cursor-pointer transition-all duration-300">
          <div className="w-16 h-16 bg-[#d6c8bc] rounded-full flex items-center justify-center mx-auto mb-4">
             <svg className="w-8 h-8 text-[#5c463a]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
          </div>
          <h3 className="text-xl font-bold mb-2">Upload Foto Lo</h3>
          <p className="text-sm text-[#7a6559]">Sistem akan otomatis mendeteksi *Lighting*.</p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="relative w-full aspect-video bg-[#2a221d] rounded-2xl overflow-hidden border-4 border-[#e8dfd5] shadow-xl">
            <img src={image} className="w-full h-full object-contain" />
          </div>

          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between bg-[#e8dfd5] p-4 rounded-2xl border border-[#d6c8bc]">
            <div className="flex gap-3 w-full sm:w-auto">
              <button onClick={() => fileInputRef.current?.click()} className="px-4 py-2 bg-[#f4f0ec] rounded-xl font-semibold border border-[#d6c8bc]">Ganti</button>
              <button onClick={smartAutoEdit} disabled={isProcessing} className="px-6 py-2.5 bg-[#5c463a] text-[#f4f0ec] rounded-xl font-bold shadow-md flex items-center justify-center gap-2 w-full sm:w-auto">
                {isProcessing ? <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path></svg> : "✨ Smart Auto-Edit"}
              </button>
            </div>
            <a href={image} download="Lumina-AI.jpg" className="px-4 py-2.5 bg-[#3e322c] text-white rounded-xl font-bold w-full sm:w-auto text-center">Download</a>
          </div>
          
          {/* AI STATUS LOG */}
          <div className="bg-[#2a221d] text-[#a3f7bf] font-mono text-xs p-4 rounded-xl shadow-inner">
            <span className="text-gray-400">&gt; System:</span> {aiStatus || "Menunggu instruksi..."}
          </div>
        </div>
      )}
      <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
    </div>
  );
}

// ==========================================
// KOMPONEN 2: PRO CAMERA (Tetap dipertahankan)
// ==========================================
function ProCamera() {
  const webcamRef = useRef<Webcam>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [showGrid, setShowGrid] = useState(true);
  const [facingMode, setFacingMode] = useState<"user" | "environment">("environment");

  const capture = useCallback(() => {
    const imageSrc = webcamRef.current?.getScreenshot();
    if (imageSrc) setCapturedImage(imageSrc);
  }, [webcamRef]);

  const applyLighting = async () => {
    if (!capturedImage) return;
    const image = await Jimp.read(capturedImage);
    
    // Simulasi HD Super Resolution
    image.normalize();
    image.convolute([[0, -1, 0], [-1, 5, -1], [0, -1, 0]]); 
    
    const result = await image.getBase64("image/jpeg", { quality: 100 });
    setCapturedImage(result);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-extrabold mb-2 text-[#3e322c]">Kamera Pro</h2>
        <p className="text-[#7a6559]">Bidikan maksimal dengan Edge-Sharpening HD.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 relative aspect-[4/3] bg-black rounded-2xl overflow-hidden border-4 border-[#e8dfd5] shadow-xl">
          {!capturedImage ? (
            <Webcam audio={false} ref={webcamRef} screenshotFormat="image/jpeg" videoConstraints={{ facingMode }} className="w-full h-full object-cover" />
          ) : (
            <img src={capturedImage} className="w-full h-full object-cover" />
          )}

          {showGrid && !capturedImage && (
            <div className="absolute inset-0 pointer-events-none opacity-50">
              <div className="absolute left-1/3 top-0 bottom-0 w-px bg-white"></div>
              <div className="absolute left-2/3 top-0 bottom-0 w-px bg-white"></div>
              <div className="absolute top-1/3 left-0 right-0 h-px bg-white"></div>
              <div className="absolute top-2/3 left-0 right-0 h-px bg-white"></div>
            </div>
          )}
        </div>

        <div className="bg-[#e8dfd5] p-5 rounded-2xl border border-[#d6c8bc] space-y-4 flex flex-col justify-center">
          {!capturedImage ? (
            <>
              <div className="flex items-center gap-2 mb-2">
                <input type="checkbox" id="grid" checked={showGrid} onChange={(e) => setShowGrid(e.target.checked)} className="w-4 h-4 accent-[#5c463a]" />
                <label htmlFor="grid" className="text-sm font-semibold text-[#3e322c]">Grid (Rule of Thirds)</label>
              </div>
              <button onClick={() => setFacingMode(facingMode === "environment" ? "user" : "environment")} className="w-full py-2 bg-[#cbb9aa] text-[#3e322c] rounded-lg font-bold text-sm">Ganti Kamera</button>
              <button onClick={capture} className="w-full py-4 bg-[#5c463a] hover:bg-[#4a372d] text-white rounded-xl font-bold text-lg shadow-lg flex items-center justify-center gap-2">
                <div className="w-4 h-4 bg-red-500 rounded-full animate-pulse"></div> JEPRET
              </button>
            </>
          ) : (
            <>
              <button onClick={applyLighting} className="w-full py-3 bg-[#8c6f5e] text-white rounded-xl font-bold shadow-md">Terapkan Super HD</button>
              <a href={capturedImage} download="Lumina-Pro-Camera.jpg" className="block text-center w-full py-3 bg-[#3e322c] text-white rounded-xl font-bold">Download Foto</a>
              <button onClick={() => setCapturedImage(null)} className="w-full py-2 text-[#7a6559] font-semibold text-sm underline">Ambil Ulang</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}