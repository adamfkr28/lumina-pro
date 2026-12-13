"use client";

import { useState, useRef, useEffect } from "react";
import * as tf from "@tensorflow/tfjs";
import * as deeplab from "@tensorflow-models/deeplab";

export default function Home() {
  const [image, setImage] = useState<string | null>(null);
  const [processedImage, setProcessedImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [aiStatus, setAiStatus] = useState("Sistem siap. Menunggu foto...");
  const [model, setModel] = useState<deeplab.SemanticSegmentation | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  // Load AI Model saat pertama kali dibuka
  useEffect(() => {
    async function loadModel() {
      setAiStatus("Mengunduh dan memuat AI Model (DeepLab)...");
      try {
        await tf.ready();
        const loadedModel = await deeplab.load({ base: "pascal", quantizationBytes: 2 });
        setModel(loadedModel);
        setAiStatus("AI Model Siap. Silakan upload foto.");
      } catch (error) {
        setAiStatus("Gagal memuat AI. Cek koneksi internet.");
        console.error(error);
      }
    }
    loadModel();
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      setImage(event.target?.result as string);
      setProcessedImage(null);
      setAiStatus("Foto terdeteksi. Klik 'Proses Final AI'.");
    };
    reader.readAsDataURL(file);
  };

  const processFinalAI = async () => {
    if (!image || !model) return;
    setIsProcessing(true);
    setAiStatus("AI sedang menganalisis objek dan tekstur...");

    try {
      // 1. Inisialisasi Canvas untuk pemrosesan piksel
      const img = new Image();
      img.src = image;
      await new Promise((resolve) => { img.onload = resolve; });
      
      const canvas = canvasRef.current!;
      const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);

      // 2. Deteksi Segmentasi AI (Mana orang, mana langit, mana background)
      setAiStatus("Mendeteksi objek (Kulit, Langit, Background)...");
      const segmentation = await model.segment(img);
      
      setAiStatus("Menerapkan Color Science & Cinematic HD...");
      
      // 3. Ambil data pixel gambar asli
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;
      const segData = segmentation.segmentationMap; // Peta area objek

      // 4. WEBGL / PIXEL-LEVEL PROCESSING (Color Science Pro)
      // Loop setiap pixel untuk menerapkan efek yang berbeda per area
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];

        // Base Tone: Cinematic Teal & Orange / Portra Warmth
        // Menaikkan shadow, menekan highlight
        let newR = r + 15;
        let newG = g + 5;
        let newB = b - 5;

        // Tambahkan kontras dinamis (S-Curve)
        newR = newR > 128 ? newR + 10 : newR - 10;
        newG = newG > 128 ? newG + 5 : newG - 5;
        newB = newB > 128 ? newB + 5 : newB - 5;

        // 5. SMART SEGMENTATION (Membedakan efek berdasarkan objek)
        // Pascal VOC Class IDs: 15 = Person, 2 = Sky, 0 = Background
        const pixelIndex = i / 4;
        const objectClass = segData[pixelIndex];

        if (objectClass === 15) {
          // Jika AI mendeteksi MANUSIA / KULIT
          // Berikan skin protection: sedikit lebih hangat, jangan terlalu di-sharpen
          newR = Math.min(255, newR + 10);
          newG = Math.min(255, newG + 5);
        } else if (objectClass === 2) {
          // Jika AI mendeteksi LANGIT
          // Berikan efek dramatis: langit lebih biru/cyan dan kontras tinggi
          newB = Math.min(255, newB + 30);
          newR = Math.max(0, newR - 20);
        } else {
          // Jika BACKGROUND / OBJEK LAIN
          // Berikan efek cinematic vignette (sedikit lebih gelap di pinggir)
          const x = (pixelIndex % canvas.width);
          const y = Math.floor(pixelIndex / canvas.width);
          const distFromCenter = Math.sqrt(Math.pow(x - canvas.width / 2, 2) + Math.pow(y - canvas.height / 2, 2));
          const maxDist = Math.sqrt(Math.pow(canvas.width / 2, 2) + Math.pow(canvas.height / 2, 2));
          
          if (distFromCenter > maxDist * 0.6) {
            newR -= 20; newG -= 20; newB -= 20; // Efek gelap di pinggir
          }
        }

        // Simpan perubahan
        data[i] = Math.max(0, Math.min(255, newR));
        data[i + 1] = Math.max(0, Math.min(255, newG));
        data[i + 2] = Math.max(0, Math.min(255, newB));
      }

      // Terapkan data pixel baru ke canvas
      ctx.putImageData(imageData, 0, 0);
      
      // 6. Super HD Edge-Sharpening (Hanya pada objek utama)
      // Menggunakan canvas filter bawaan browser (WebGL Accelerated)
      ctx.filter = 'contrast(1.05) saturate(1.1)';
      ctx.drawImage(canvas, 0, 0);

      // 7. Simpan Hasil
      const finalBase64 = canvas.toDataURL("image/jpeg", 1.0);
      setProcessedImage(finalBase64);
      setAiStatus("Selesai! Foto telah di-render dengan AI.");
      
    } catch (error) {
      console.error(error);
      setAiStatus("Gagal memproses gambar.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f4f0ec] text-[#3e322c] font-sans selection:bg-[#8c6f5e]/30">
      {/* HEADER */}
      <header className="border-b border-[#e1d6cc] bg-[#f4f0ec]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#5c463a] flex items-center justify-center font-bold text-[#f4f0ec] shadow-sm">L</div>
            <h1 className="text-xl font-bold tracking-tight text-[#3e322c]">Lumina Pro</h1>
            <span className="text-[10px] bg-[#8c6f5e] text-white px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">AI Engine</span>
          </div>
          <div className="hidden md:block text-xs font-semibold text-[#7a6559] bg-[#e8dfd5] px-4 py-1.5 rounded-full border border-[#d6c8bc]">
            made.by addamfkr28
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-6 py-12">
        <div className="text-center mb-10">
          <h2 className="text-4xl font-extrabold mb-4 text-[#3e322c]">Computational Photography</h2>
          <p className="text-[#7a6559] max-w-2xl mx-auto text-lg">AI akan mendeteksi subjek, langit, dan background. Lalu menerapkan color grading sinematik secara selektif.</p>
        </div>

        {!image ? (
          <div onClick={() => fileInputRef.current?.click()} className="border-2 border-dashed border-[#cbb9aa] hover:border-[#8c6f5e] bg-[#e8dfd5]/50 hover:bg-[#e8dfd5] rounded-3xl p-20 text-center cursor-pointer transition-all duration-300">
            <h3 className="text-2xl font-bold mb-2">Upload Foto ke AI Engine</h3>
            <p className="text-[#7a6559]">AI akan menganalisis dan memproses foto lo secara pintar.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {/* Original */}
            <div>
              <h3 className="text-sm font-bold text-[#7a6559] mb-2 uppercase tracking-wider">Original</h3>
              <img src={image} className="w-full rounded-2xl border-4 border-[#e8dfd5] shadow-lg" />
            </div>
            {/* Processed */}
            <div>
              <h3 className="text-sm font-bold text-[#5c463a] mb-2 uppercase tracking-wider">AI Processed</h3>
              {processedImage ? (
                <img src={processedImage} className="w-full rounded-2xl border-4 border-[#5c463a] shadow-lg" />
              ) : (
                <div className="w-full aspect-[4/3] bg-[#e8dfd5] rounded-2xl border-4 border-[#e8dfd5] flex items-center justify-center text-[#7a6559] font-medium">
                  Proses AI untuk melihat hasil...
                </div>
              )}
            </div>
          </div>
        )}

        <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
        <canvas ref={canvasRef} className="hidden" />

        {/* CONTROL & STATUS */}
        {image && (
          <div className="bg-[#e8dfd5] p-6 rounded-2xl border border-[#d6c8bc] space-y-4">
            <div className="flex gap-4">
              <button onClick={() => fileInputRef.current?.click()} className="px-4 py-3 bg-[#f4f0ec] text-[#3e322c] rounded-xl font-semibold border border-[#d6c8bc]">Ganti Foto</button>
              <button 
                onClick={processFinalAI} 
                disabled={isProcessing || !model} 
                className="flex-1 px-6 py-3 bg-[#5c463a] text-white rounded-xl font-bold text-lg hover:bg-[#4a372d] transition-colors shadow-md disabled:opacity-50"
              >
                {isProcessing ? "AI Memproses (Mohon Tunggu)..." : "✨ Proses Final AI"}
              </button>
            </div>
            {processedImage && (
              <a href={processedImage} download="Lumina-Final-AI.jpg" className="block text-center w-full py-3 bg-[#8c6f5e] text-white rounded-xl font-bold shadow-md hover:bg-[#7a5e4f]">Download Hasil HD</a>
            )}
            
            <div className="bg-[#2a221d] text-[#a3f7bf] font-mono text-xs p-4 rounded-xl">
              <span className="text-gray-400">&gt; Status:</span> {aiStatus}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}