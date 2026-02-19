
import React, { useState, useCallback, useRef } from 'react';
import Header from './components/Header';
import { ImageFormat, ImageState, ModificationOptions } from './types';
import { convertImage, getBase64 } from './utils/imageUtils';
import { editImageWithAI } from './services/geminiService';

const App: React.FC = () => {
  const [image, setImage] = useState<ImageState | null>(null);
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [options, setOptions] = useState<ModificationOptions>({
    format: ImageFormat.PNG,
    quality: 90,
    scale: 100,
    aiPrompt: ''
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setLoading(true);
      try {
        const url = await getBase64(file);
        const img = new Image();
        img.onload = () => {
          setImage({
            originalUrl: url,
            processedUrl: url,
            fileName: file.name,
            mimeType: file.type,
            width: img.width,
            height: img.height
          });
          setLoading(false);
        };
        img.src = url;
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    }
  };

  const handleConvert = async () => {
    if (!image?.originalUrl) return;
    setLoading(true);
    try {
      const converted = await convertImage(
        image.originalUrl,
        options.format,
        options.quality,
        options.scale
      );
      setImage(prev => prev ? { ...prev, processedUrl: converted } : null);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAiEdit = async () => {
    if (!image?.processedUrl || !options.aiPrompt) return;
    setAiLoading(true);
    try {
      const result = await editImageWithAI(image.processedUrl, image.mimeType, options.aiPrompt);
      if (result) {
        setImage(prev => prev ? { ...prev, processedUrl: result } : null);
      }
    } catch (err) {
      alert("Errore durante l'elaborazione AI. Assicurati che il prompt sia valido.");
    } finally {
      setAiLoading(false);
    }
  };

  const downloadImage = () => {
    if (!image?.processedUrl) return;
    const link = document.createElement('a');
    const extension = options.format.split('/')[1];
    link.href = image.processedUrl;
    link.download = `converted-${image.fileName.split('.')[0]}.${extension}`;
    link.click();
  };

  const reset = () => {
    setImage(null);
    setOptions({
      format: ImageFormat.PNG,
      quality: 90,
      scale: 100,
      aiPrompt: ''
    });
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-grow flex flex-col items-center p-4 md:p-8">
        {!image ? (
          <div className="w-full max-w-4xl mt-12">
            <div className="text-center mb-12">
              <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-4 tracking-tight">
                Trasforma le tue immagini con <span className="text-blue-600">l'AI</span>
              </h1>
              <p className="text-lg text-slate-600 max-w-2xl mx-auto">
                Converti formati, ridimensiona e modifica le tue foto istantaneamente con la potenza di Gemini Flash 2.5.
              </p>
            </div>

            <label 
              className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-slate-300 rounded-3xl bg-white hover:border-blue-500 hover:bg-blue-50 transition-all cursor-pointer group"
            >
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <i className="fa-solid fa-cloud-arrow-up text-blue-600 text-2xl"></i>
                </div>
                <p className="mb-2 text-sm text-slate-700 font-semibold">
                  Trascina qui l'immagine o clicca per caricare
                </p>
                <p className="text-xs text-slate-500">
                  Supporta PNG, JPEG, WEBP fino a 10MB
                </p>
              </div>
              <input 
                ref={fileInputRef}
                type="file" 
                className="hidden" 
                accept="image/*" 
                onChange={handleFileChange}
              />
            </label>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
              {[
                { icon: "fa-repeat", title: "Conversione Rapida", desc: "Cambia formato tra PNG, JPG e WEBP in secondi." },
                { icon: "fa-wand-magic-sparkles", title: "Modifiche AI", desc: "Usa l'AI per aggiungere elementi o cambiare stile." },
                { icon: "fa-compress", title: "Compressione Intelligente", desc: "Riduci le dimensioni senza perdere qualità visibile." }
              ].map((feature, i) => (
                <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                  <i className={`fa-solid ${feature.icon} text-blue-600 text-xl mb-4`}></i>
                  <h3 className="font-bold text-slate-900 mb-2">{feature.title}</h3>
                  <p className="text-sm text-slate-500">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="w-full max-w-7xl grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            
            {/* Main Preview Area */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white p-4 rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="flex justify-between items-center mb-4 px-2">
                  <h2 className="font-bold text-slate-800 flex items-center gap-2">
                    <i className="fa-solid fa-image text-blue-600"></i> Anteprima
                  </h2>
                  <div className="text-xs text-slate-400">
                    {image.width} x {image.height} px
                  </div>
                </div>
                <div className="relative aspect-video bg-slate-100 rounded-2xl overflow-hidden flex items-center justify-center">
                  {(loading || aiLoading) && (
                    <div className="absolute inset-0 bg-white/60 backdrop-blur-sm z-10 flex flex-col items-center justify-center">
                      <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent mb-4"></div>
                      <p className="text-blue-700 font-semibold animate-pulse">
                        {aiLoading ? "Gemini sta creando la magia..." : "Elaborazione..."}
                      </p>
                    </div>
                  )}
                  <img 
                    src={image.processedUrl || image.originalUrl || ''} 
                    alt="Preview" 
                    className="max-h-full max-w-full object-contain shadow-2xl"
                  />
                </div>
              </div>

              {/* AI Magic Prompt Panel */}
              <div className="bg-gradient-to-br from-indigo-600 to-blue-700 p-6 rounded-3xl text-white shadow-xl shadow-blue-200">
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-white/20 p-2 rounded-lg">
                    <i className="fa-solid fa-wand-sparkles"></i>
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">AI Magic Edit</h3>
                    <p className="text-blue-100 text-xs">Descrivi cosa vuoi cambiare nell'immagine</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    placeholder="Esempio: Trasforma in un disegno a matita, Aggiungi un cielo stellato..." 
                    className="flex-grow bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-sm placeholder:text-blue-200 focus:outline-none focus:ring-2 focus:ring-white/50"
                    value={options.aiPrompt}
                    onChange={(e) => setOptions({ ...options, aiPrompt: e.target.value })}
                  />
                  <button 
                    onClick={handleAiEdit}
                    disabled={aiLoading || !options.aiPrompt}
                    className="bg-white text-blue-700 px-6 py-3 rounded-xl font-bold text-sm hover:bg-blue-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg"
                  >
                    Applica
                  </button>
                </div>
              </div>
            </div>

            {/* Controls Sidebar */}
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 space-y-6 sticky top-24">
                <h2 className="font-bold text-slate-800 border-b border-slate-100 pb-4">Impostazioni Output</h2>
                
                {/* Format Selector */}
                <div className="space-y-3">
                  <label className="text-sm font-semibold text-slate-700">Formato File</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { label: 'PNG', value: ImageFormat.PNG },
                      { label: 'JPG', value: ImageFormat.JPEG },
                      { label: 'WEBP', value: ImageFormat.WEBP },
                    ].map((fmt) => (
                      <button
                        key={fmt.value}
                        onClick={() => setOptions({ ...options, format: fmt.value })}
                        className={`py-2 px-3 rounded-xl text-xs font-bold transition-all ${
                          options.format === fmt.value 
                          ? 'bg-blue-600 text-white shadow-md shadow-blue-200' 
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {fmt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Quality Slider */}
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <label className="text-sm font-semibold text-slate-700">Qualità</label>
                    <span className="text-xs font-bold text-blue-600">{options.quality}%</span>
                  </div>
                  <input 
                    type="range" 
                    min="1" 
                    max="100" 
                    value={options.quality}
                    onChange={(e) => setOptions({ ...options, quality: parseInt(e.target.value) })}
                    className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
                  />
                </div>

                {/* Scale Slider */}
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <label className="text-sm font-semibold text-slate-700">Scala</label>
                    <span className="text-xs font-bold text-blue-600">{options.scale}%</span>
                  </div>
                  <input 
                    type="range" 
                    min="10" 
                    max="200" 
                    step="10"
                    value={options.scale}
                    onChange={(e) => setOptions({ ...options, scale: parseInt(e.target.value) })}
                    className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
                  />
                </div>

                <div className="pt-4 space-y-3">
                  <button 
                    onClick={handleConvert}
                    disabled={loading}
                    className="w-full bg-slate-900 text-white py-3 rounded-2xl font-bold hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
                  >
                    <i className="fa-solid fa-arrows-rotate"></i> Aggiorna Conversione
                  </button>
                  <button 
                    onClick={downloadImage}
                    className="w-full bg-blue-600 text-white py-4 rounded-2xl font-bold hover:bg-blue-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-100"
                  >
                    <i className="fa-solid fa-download"></i> Scarica Immagine
                  </button>
                  <button 
                    onClick={reset}
                    className="w-full bg-white text-rose-600 border border-rose-100 py-3 rounded-2xl font-semibold hover:bg-rose-50 transition-all text-sm"
                  >
                    Ricomincia
                  </button>
                </div>
              </div>

              {/* Info Card */}
              <div className="bg-amber-50 border border-amber-100 p-4 rounded-2xl flex gap-3">
                <i className="fa-solid fa-circle-info text-amber-500 mt-1"></i>
                <p className="text-xs text-amber-800 leading-relaxed">
                  <strong>Suggerimento:</strong> La conversione in WEBP offre solitamente il miglior rapporto qualità/dimensione per il web.
                </p>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Persistent Footer */}
      <footer className="bg-white border-t border-slate-200 py-6">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-sm text-slate-500">
            © 2024 ImagiConvert AI. Powered by <span className="font-semibold text-blue-600">Google Gemini</span>.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;
