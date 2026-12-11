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
    // Palet warna: bg-[#f4f0ec] (Latar Cream/Brown Muda)
    <main className="min-h-screen bg-[#f4f0ec] text-[#3e322c] font-sans selection:bg-[#8c6f5e]/30">
      
      {/* HEADER */}
      <header className="border-b border-[#e1d6cc] bg-[#f4f0ec]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#5c463a] flex items-center justify-center font-bold text-[#f4f0ec] shadow-sm">
              L
            </div>
            <h1 className="text-xl font-bold tracking-tight text-[#3e322c]">Lumina Pro</h1>
          </div>
          <div className="text-xs font-semibold text-[#7a6559] bg-[#e8dfd5] px-4 py-1.5 rounded-full border border-[#d6c8bc]">
            made.by addamfkr28
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-12">
        {/* HERO SECTION */}
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-extrabold mb-4 tracking-tight text-[#3e322c]">
            Ubah Foto Biasa Jadi <span className="text-[#8c6f5e]">Sinematik.</span>
          </h2>
          <p className="text-[#7a6559] max-w-xl mx-auto text-lg leading-relaxed">
            Editor berbasis web dengan algoritma warna presisi tinggi. Meniru color science kamera pro secara natural, tanpa hasil yang lebay.
          </p>
        </div>

        {/* UPLOAD AREA */}
        {!originalImage && (
          <div 
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-[#cbb9aa] hover:border-[#8c6f5e] bg-[#e8dfd5]/50 hover:bg-[#e8dfd5] rounded-3xl p-16 text-center cursor-pointer transition-all duration-300 group shadow-sm"
          >
            <div className="w-16 h-16 bg-[#d6c8bc] rounded-full flex items-center justify-center mx-auto mb-5 group-hover:scale-110 transition-transform">
              <svg className="w-8 h-8 text-[#5c463a]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"></path></svg>
            </div>
            <h3 className="text-xl font-bold mb-2 text-[#3e322c]">Upload Foto Lo</h3>
            <p className="text-[#7a6559]">Format JPG, PNG, atau WEBP. Upload foto original (jangan yang udah di-WhatsApp).</p>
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
              className="relative w-full aspect-video md:aspect-[4/3] bg-[#2a221d] rounded-2xl overflow-hidden border-4 border-[#e8dfd5] shadow-xl select-none"
              onMouseMove={(e) => e.buttons === 1 && handleSliderMove(e)}
              onTouchMove={handleSliderMove}
            >
              {/* Gambar Original */}
              <img 
                src={originalImage} 
                alt="Original" 
                className="absolute inset-0 w-full h-full object-contain pointer-events-none"
              />
              
              {/* Gambar Hasil Edit */}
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
                  className="absolute top-0 bottom-0 w-1 bg-[#f4f0ec] cursor-ew-resize shadow-lg z-10 flex items-center justify-center"
                  style={{ left: `${sliderPosition}%`, transform: 'translateX(-50%)' }}
                  onMouseDown={() => {}} 
                >
                  <div className="w-10 h-10 bg-[#f4f0ec] rounded-full shadow-xl flex items-center justify-center border-2 border-[#cbb9aa]">
                    <svg className="w-5 h-5 text-[#5c463a]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 9l4-4 4 4m0 6l-4 4-4-4"></path></svg>
                  </div>
                </div>
              )}

              {/* Label Before/After */}
              <div className="absolute top-4 left-4 bg-black/50 backdrop-blur-md text-white text-xs font-medium px-4 py-1.5 rounded-full z-0 tracking-wide">
                Original
              </div>
              {editedImage && (
                <div className="absolute top-4 right-4 bg-[#8c6f5e]/90 backdrop-blur-md text-white text-xs font-medium px-4 py-1.5 rounded-full z-0 tracking-wide">
                  Lumina Pro Look
                </div>
              )}
            </div>

            {/* CONTROLS */}
            <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-[#e8dfd5] p-5 rounded-2xl border border-[#d6c8bc]">
              <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-5 py-2.5 text-sm bg-[#f4f0ec] hover:bg-[#dfd4c9] text-[#5c463a] rounded-xl transition-colors font-semibold border border-[#d6c8bc]"
                >
                  Ganti Foto
                </button>
                <button
                  onClick={applyLut}
                  disabled={isProcessing}
                  className="px-6 py-2.5 bg-[#5c463a] hover:bg-[#4a372d] text-[#f4f0ec] font-semibold rounded-xl shadow-md disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
                >
                  {isProcessing ? (
                    <>
                      <svg className="animate-spin h-4 w-4 text-[#f4f0ec]" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path></svg>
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
                  className="w-full sm:w-auto text-center px-6 py-2.5 bg-[#8c6f5e] text-white font-bold rounded-xl hover:bg-[#7a5e4f] transition-colors flex items-center justify-center gap-2 shadow-md"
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
      <footer className="border-t border-[#e1d6cc] py-8 text-center text-[#9c887a] text-sm mt-auto font-medium">
        <p>© 2026 Lumina Pro. Crafted with Next.js & Jimp.</p>
      </footer>
    </main>
  );
}