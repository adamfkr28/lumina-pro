"use client";

import { useState, useRef } from "react";
import { Jimp, parseCubeLut } from "jimp";

export default function Home() {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [editedImage, setEditedImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // State untuk Before/After Slider
  const [sliderPosition, setSliderPosition] = useState(50);
  const sliderRef = useRef<HTMLDivElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setOriginalImage(event.target?.result as string);
      setEditedImage(null);
      setSliderPosition(50); // Reset slider
    };
    reader.readAsDataURL(file);
  };

  const applyLut = async () => {
    if (!originalImage) return;
    setIsProcessing(true);

    try {
      const lutResponse = await fetch("/portra400.cube");
      if (!lutResponse.ok) throw new Error("File LUT tidak ditemukan!");
      
      const lutText = await lutResponse.text();
      const lut = parseCubeLut(lutText);
      const image = await Jimp.read(originalImage);

      image.colorGrade(lut, { strength: 0.85 });
      const resultDataUrl = await image.getBase64("image/jpeg", { quality: 95 });
      setEditedImage(resultDataUrl);
    } catch (error: any) {
      console.error("Gagal apply LUT:", error);
      alert(`Error: ${error.message || "Gagal memproses gambar."}`);
    } finally {
      setIsProcessing(false);
    }
  };

  // Fungsi untuk geser Before/After
  const handleSliderMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!sliderRef.current) return;
    
    const rect = sliderRef.current.getBoundingClientRect();
    let clientX = 0;
    
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
    } else {
      clientX = (e as React.MouseEvent).clientX;
    }

    const position = ((clientX - rect.left) / rect.width) * 100;
    setSliderPosition(Math.max(0, Math.min(100, position)));
  };

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-blue-500/30">
      {/* HEADER */}
      <header className="border-b border-zinc-800/50 bg-zinc-950/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center font-bold text-white shadow-lg">L</div>
            <h1 className="text-xl font-bold tracking-tight">Lumina Pro</h1>
          </div>
          <div className="text-sm text-zinc-400 font-mono bg-zinc-900 px-3 py-1 rounded-full border border-zinc-800">
            made.by addamfkr28
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-12">
        {/* HERO SECTION */}
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-extrabold mb-4 tracking-tight">
            Ubah Foto Biasa Jadi <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">Sinematik.</span>
          </h2>
          <p className="text-zinc-400 max-w-xl mx-auto text-lg">
            Editor berbasis web dengan algoritma warna presisi tinggi. Meniru color science kamera pro secara natural, tanpa hasil yang lebay.
          </p>
        </div>

        {/* UPLOAD AREA */}
        {!originalImage && (
          <div 
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-zinc-700 hover:border-blue-500 bg-zinc-900/30 hover:bg-zinc-900/80 rounded-2xl p-16 text-center cursor-pointer transition-all duration-300 group"
          >
            <div className="w-16 h-16 bg-zinc-800 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
              <svg className="w-8 h-8 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"></path></svg>
            </div>
            <h3 className="text-xl font-semibold mb-2">Upload Foto Lo</h3>
            <p className="text-zinc-500">Format JPG, PNG, atau WEBP. Upload foto original (jangan yang udah di-WhatsApp).</p>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />

        {/* EDITOR AREA */}
        {originalImage && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            
            {/* BEFORE/AFTER SLIDER */}
            <div 
              ref={sliderRef}
              className="relative w-full aspect-video md:aspect-[4/3] bg-zinc-900 rounded-2xl overflow-hidden border border-zinc-800 shadow-2xl select-none"
              onMouseMove={(e) => e.buttons === 1 && handleSliderMove(e)}
              onTouchMove={handleSliderMove}
            >
              {/* Gambar Original (Background) */}
              <img 
                src={originalImage} 
                alt="Original" 
                className="absolute inset-0 w-full h-full object-contain pointer-events-none"
              />
              
              {/* Gambar Hasil Edit (Foreground dengan Clip) */}
              {editedImage && (
                <div 
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
                >
                  <img 
                    src={editedImage} 
                    alt="Edited" 
                    className="absolute inset-0 w-full h-full object-contain"
                  />
                </div>
              )}

              {/* Garis Slider & Handle */}
              {editedImage && (
                <div 
                  className="absolute top-0 bottom-0 w-1 bg-white cursor-ew-resize shadow-[0_0_10px_rgba(0,0,0,0.5)] z-10 flex items-center justify-center"
                  style={{ left: `${sliderPosition}%`, transform: 'translateX(-50%)' }}
                  onMouseDown={() => {}} // trigger mouse move
                >
                  <div className="w-8 h-8 bg-white rounded-full shadow-lg flex items-center justify-center">
                    <svg className="w-4 h-4 text-zinc-800" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 9l4-4 4 4m0 6l-4 4-4-4"></path></svg>
                  </div>
                </div>
              )}

              {/* Label Before/After */}
              <div className="absolute top-4 left-4 bg-black/60 backdrop-blur text-white text-xs px-3 py-1 rounded-full z-0">
                Original
              </div>
              {editedImage && (
                <div className="absolute top-4 right-4 bg-blue-600/80 backdrop-blur text-white text-xs px-3 py-1 rounded-full z-0">
                  Lumina Pro Look
                </div>
              )}
            </div>

            {/* CONTROLS */}
            <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-zinc-900/50 p-4 rounded-xl border border-zinc-800">
              <div className="flex gap-3 w-full sm:w-auto">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2 text-sm bg-zinc-800 hover:bg-zinc-700 text-white rounded-lg transition-colors font-medium border border-zinc-700"
                >
                  Ganti Foto
                </button>
                <button
                  onClick={applyLut}
                  disabled={isProcessing}
                  className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-semibold rounded-lg shadow-lg shadow-blue-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
                >
                  {isProcessing ? (
                    <>
                      <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path></svg>
                      Memproses...
                    </>
                  ) : "Terapkan Lumina Look"}
                </button>
              </div>

              {/* Tombol Download */}
              {editedImage && !isProcessing && (
                <a
                  href={editedImage}
                  download="Lumina-Pro-Result.jpg"
                  className="w-full sm:w-auto text-center px-6 py-2 bg-white text-black font-bold rounded-lg hover:bg-zinc-200 transition-colors flex items-center justify-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                  Download Hasil
                </a>
              )}
            </div>

          </div>
        )}
      </div>

      {/* FOOTER */}
      <footer className="border-t border-zinc-900 py-8 text-center text-zinc-600 text-sm mt-auto">
        <p>© {new Date().getFullYear()} Lumina Pro. Crafted with Next.js & Jimp.</p>
      </footer>
    </main>
  );
}