import React from 'react';
import { Fan, Wrench } from 'lucide-react';

export const HeroHeader: React.FC = () => {
  return (
    <div className="bg-gradient-to-r from-blue-700 to-cyan-600 text-white pb-12 pt-8 px-4 rounded-b-[2rem] shadow-xl relative overflow-hidden">
      {/* Decorative Circles */}
      <div className="absolute top-0 left-0 w-32 h-32 bg-white opacity-10 rounded-full -translate-x-10 -translate-y-10"></div>
      <div className="absolute bottom-0 right-0 w-48 h-48 bg-white opacity-10 rounded-full translate-x-10 translate-y-10"></div>
      
      <div className="max-w-3xl mx-auto flex flex-col items-center text-center relative z-10">
        <div className="bg-white/20 p-3 rounded-full mb-4 backdrop-blur-sm border border-white/30">
          <Fan className="w-8 h-8 text-white animate-spin-slow" style={{ animationDuration: '3s' }} />
        </div>
        <h1 className="text-3xl md:text-4xl font-bold mb-2 tracking-tight">Akkaya Soft</h1>
        <p className="text-blue-100 text-sm md:text-base max-w-lg">
          Profesyonel arıza tespit sistemi. Hata kodunu girin, yapay zeka destekli çözüm adımlarını anında alın.
        </p>
      </div>
    </div>
  );
};