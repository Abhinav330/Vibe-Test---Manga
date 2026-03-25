'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PenTool, Sparkles, Layout, Download, RefreshCcw, Loader2 } from 'lucide-react';
import { generateStoryboard, generatePanelImage, hasGeminiApiKey, Storyboard, Panel } from '@/lib/gemini';
import StoryboardPanel from '@/components/StoryboardPanel';

export default function MangaArtistPage() {
  const isGeminiConfigured = hasGeminiApiKey();
  const [storyText, setStoryText] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [storyboard, setStoryboard] = useState<Storyboard | null>(null);
  const [progress, setProgress] = useState<{ current: number; total: number } | null>(null);

  const handleGenerate = async () => {
    if (!storyText.trim() || !isGeminiConfigured) return;

    setIsGenerating(true);
    setStoryboard(null);
    setProgress(null);

    try {
      // Step 1: Generate the layout and prompts
      const result = await generateStoryboard(storyText);
      setStoryboard(result);
      
      // Step 2: Generate images for each panel sequentially
      const totalPanels = result.panels.length;
      setProgress({ current: 0, total: totalPanels });

      const updatedPanels = [...result.panels];
      
      for (let i = 0; i < updatedPanels.length; i++) {
        try {
          const imageUrl = await generatePanelImage(updatedPanels[i].image_prompt);
          updatedPanels[i] = { ...updatedPanels[i], image_url: imageUrl };
          
          // Update state incrementally to show images as they appear
          setStoryboard({ ...result, panels: [...updatedPanels] });
          setProgress({ current: i + 1, total: totalPanels });
        } catch (err) {
          console.error(`Failed to generate image for panel ${i + 1}`, err);
        }
      }
    } catch (error) {
      console.error('Storyboard generation failed:', error);
      alert('Something went wrong while generating your storyboard. Please try again.');
    } finally {
      setIsGenerating(false);
      setProgress(null);
    }
  };

  return (
    <main className="min-h-screen p-6 md:p-12 max-w-7xl mx-auto">
      {/* Header Section */}
      <header className="mb-12 border-b-4 border-black pb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-6xl md:text-8xl font-black uppercase tracking-tighter leading-none mb-4">
            Manga<br />Storyboard
          </h1>
          <p className="text-lg font-medium italic text-gray-600 max-w-xl">
            Transform your narrative into a professional multi-panel manga layout using advanced AI artistry.
          </p>
        </div>
        <div className="flex gap-4">
          <div className="bg-black text-white p-4 flex items-center gap-3 rotate-[-2deg] shadow-[4px_4px_0px_rgba(0,0,0,0.3)]">
            <Layout size={24} />
            <span className="font-bold uppercase tracking-widest text-sm">Professional Grade</span>
          </div>
        </div>
      </header>

      {/* Input Section */}
      <section className="mb-16 grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2">
          <div className="relative">
            <textarea
              value={storyText}
              onChange={(e) => setStoryText(e.target.value)}
              placeholder="Enter your story beat here... (e.g., 'A young samurai discovers a hidden temple in the mountains, only to find it guarded by a mechanical dragon.')"
              className="w-full h-64 p-8 bg-white border-4 border-black shadow-[12px_12px_0px_rgba(0,0,0,1)] focus:outline-none focus:shadow-[16px_16px_0px_rgba(0,0,0,1)] transition-all text-xl font-medium resize-none placeholder:text-gray-300"
            />
            <div className="absolute -top-4 -left-4 bg-white border-2 border-black px-4 py-1 font-bold uppercase text-xs tracking-widest">
              Input Narrative
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-center gap-6">
          <button
            onClick={handleGenerate}
            disabled={isGenerating || !storyText.trim() || !isGeminiConfigured}
            className={`
              group relative flex items-center justify-center gap-3 p-6 font-black uppercase tracking-widest text-xl border-4 border-black transition-all
              ${isGenerating || !storyText.trim() || !isGeminiConfigured
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed' 
                : 'bg-[#FF6321] text-white hover:bg-black hover:translate-x-[-4px] hover:translate-y-[-4px] hover:shadow-[8px_8px_0px_rgba(0,0,0,1)] active:translate-x-0 active:translate-y-0 active:shadow-none'}
            `}
          >
            {isGenerating ? (
              <>
                <Loader2 className="animate-spin" />
                Inking...
              </>
            ) : (
              <>
                <Sparkles />
                Generate
              </>
            )}
          </button>

          {!isGeminiConfigured && (
            <div className="p-4 border-2 border-black bg-[#FFF3E0] text-xs font-bold uppercase tracking-wider">
              Configure <code>NEXT_PUBLIC_GEMINI_API_KEY</code> to enable generation.
            </div>
          )}
          
          <div className="p-6 border-2 border-dashed border-gray-400 rounded-xl bg-white/50">
            <h3 className="font-bold uppercase text-xs tracking-widest mb-3 flex items-center gap-2">
              <PenTool size={14} /> Artist Notes
            </h3>
            <ul className="text-xs space-y-2 text-gray-500 italic">
              <li>• 4-6 Panels per generation</li>
              <li>• High-contrast black & white aesthetic</li>
              <li>• Dynamic camera angles & screentones</li>
              <li>• Auto-generated dialogue bubbles</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Output Section */}
      <AnimatePresence mode="wait">
        {storyboard && (
          <motion.section
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-12"
          >
            <div className="flex items-center justify-between border-b-2 border-black pb-4">
              <h2 className="text-3xl font-black uppercase italic tracking-tight">
                Storyboard Layout
              </h2>
              {progress && (
                <div className="flex items-center gap-3 text-sm font-bold uppercase tracking-widest">
                  <span className="text-gray-400">Rendering Panels</span>
                  <span className="bg-black text-white px-3 py-1">
                    {progress.current} / {progress.total}
                  </span>
                </div>
              )}
            </div>

            <div className="bg-white border-2 border-black p-6 italic text-gray-600 shadow-[4px_4px_0px_rgba(0,0,0,1)]">
              <span className="font-bold uppercase text-xs not-italic block mb-1">Summary</span>
              {storyboard.story_summary}
            </div>

            <div className="manga-grid">
              {storyboard.panels.map((panel, index) => (
                <StoryboardPanel key={index} panel={panel} index={index} />
              ))}
            </div>

            <div className="flex justify-center pt-12">
              <button 
                onClick={() => window.print()}
                className="flex items-center gap-2 px-8 py-3 border-2 border-black font-bold uppercase text-sm hover:bg-black hover:text-white transition-colors"
              >
                <Download size={18} /> Export Storyboard
              </button>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Empty State */}
      {!storyboard && !isGenerating && (
        <div className="py-32 flex flex-col items-center justify-center text-gray-300 border-4 border-dashed border-gray-200 rounded-3xl">
          <Layout size={64} strokeWidth={1} className="mb-6" />
          <p className="font-bold uppercase tracking-[0.2em] text-sm">Waiting for your story...</p>
        </div>
      )}
      
      {/* Loading State Overlay (Optional) */}
      {isGenerating && !storyboard && (
        <div className="py-32 flex flex-col items-center justify-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="mb-8"
          >
            <RefreshCcw size={64} className="text-[#FF6321]" />
          </motion.div>
          <h3 className="text-2xl font-black uppercase tracking-widest mb-2">Analyzing Narrative</h3>
          <p className="text-gray-500 italic">Sketching layouts and calculating perspective...</p>
        </div>
      )}

      <footer className="mt-32 pt-8 border-t border-gray-200 text-center text-xs text-gray-400 uppercase tracking-widest">
        &copy; 2026 Manga Storyboard Artist • Powered by Google Gemini
      </footer>
    </main>
  );
}
