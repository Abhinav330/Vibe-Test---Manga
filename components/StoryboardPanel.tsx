'use client';

import { motion } from 'motion/react';
import { Panel } from '@/lib/gemini';
import Image from 'next/image';

interface StoryboardPanelProps {
  panel: Panel;
  index: number;
}

export default function StoryboardPanel({ panel, index }: StoryboardPanelProps) {
  const isDataUrlImage = panel.image_url?.startsWith('data:');

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="manga-panel aspect-[3/4] flex flex-col shadow-[8px_8px_0px_rgba(0,0,0,1)]"
    >
      <div className="relative flex-1 bg-gray-100">
        {panel.image_url ? (
          <Image
            src={panel.image_url}
            alt={`Panel ${panel.panel_number}`}
            fill
            className="object-cover grayscale contrast-125"
            referrerPolicy="no-referrer"
            unoptimized={isDataUrlImage}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-gray-400 italic p-4 text-center text-sm">
            Generating visual...
          </div>
        )}
        
        {panel.dialogue && panel.image_url && (
          <div className="speech-bubble top-4 right-4 animate-ink">
            {panel.dialogue}
          </div>
        )}
      </div>
      
      <div className="p-4 border-t-2 border-black bg-white">
        <div className="flex items-center gap-2 mb-2">
          <span className="bg-black text-white px-2 py-0.5 text-xs font-bold uppercase tracking-widest">
            Panel {panel.panel_number}
          </span>
        </div>
        <p className="text-xs leading-relaxed text-gray-700">
          {panel.description}
        </p>
      </div>
    </motion.div>
  );
}
