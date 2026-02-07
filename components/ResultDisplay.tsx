import React from 'react';
import { BirthDateResult } from '../types';

interface ResultDisplayProps {
  result: BirthDateResult;
  onActionClick: () => void;
  isLoadingAction: boolean;
}

const ResultDisplay: React.FC<ResultDisplayProps> = ({ result, onActionClick, isLoadingAction }) => {
  return (
    <div className="w-full max-w-2xl mx-auto mt-8">
      <div className={`pheba-card ${result.found ? 'pheba-bg-void' : 'pheba-bg-yellow'}`}>
        
        {/* Header */}
        <div className="flex justify-between items-start mb-6">
          <div>
            <h2 className="text-3xl font-bold uppercase mb-1 text-white" style={{ textShadow: '2px 2px red' }}>
              {result.found ? 'TARGET LOCKED' : 'SEARCH FAILED'}
            </h2>
            <div className={`pheba-badge inline-block mt-2 ${
              result.confidence === 'High' ? 'pheba-bg-green' : 
              result.confidence === 'Medium' ? 'pheba-bg-yellow' : 'pheba-bg-void text-white'
            }`}>
              Confidence: {result.confidence}
            </div>
          </div>
          <div className="text-5xl animate-bounce">
            {result.found ? '🎯' : '⚠️'}
          </div>
        </div>

        {/* Date Display */}
        {result.found && (
            <div className="mb-8 text-center p-6 border-[5px] border-dashed border-white bg-blue-700 transform rotate-1">
                <span className="block text-white text-lg font-bold mb-2 uppercase">BIRTH DATE ACQUIRED</span>
                <span className="text-5xl md:text-6xl font-black text-yellow-300 drop-shadow-[4px_4px_0_rgba(0,0,0,1)]">
                    {result.date}
                </span>
            </div>
        )}

        {/* Reasoning */}
        <div className="space-y-4 text-white">
          <div className="bg-black p-4 border-2 border-green-500">
            <h3 className="text-green-500 font-bold uppercase mb-2">> ANALYSIS LOG</h3>
            <p className="leading-relaxed font-mono text-sm">
              {result.reasoning}
            </p>
          </div>

          {result.sources && result.sources.length > 0 && (
            <div className="bg-black p-4 border-2 border-pink-500">
              <h3 className="text-pink-500 font-bold uppercase mb-2">> SOURCES</h3>
              <ul className="list-disc list-inside text-sm text-pink-300 font-mono">
                {result.sources.map((source, idx) => (
                  <li key={idx} className="truncate">{source}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Action Button */}
        {result.found && (
          <div className="mt-8 pt-6 border-t-[5px] border-black flex justify-center">
            <button
              onClick={onActionClick}
              disabled={isLoadingAction}
              className="pheba-button w-full text-center hover:pheba-glitch"
            >
              {isLoadingAction ? (
                 <span className="flex items-center justify-center gap-2">
                  <span className="pheba-loading !w-6 !h-6 !border-4"></span>
                  THINKING...
                 </span>
              ) : (
                  "WHAT TO DO WITH THIS?"
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResultDisplay;