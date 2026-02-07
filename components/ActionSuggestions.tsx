import React from 'react';
import { ActionSuggestion } from '../types';

interface ActionSuggestionsProps {
  suggestions: ActionSuggestion[];
}

const ActionSuggestions: React.FC<ActionSuggestionsProps> = ({ suggestions }) => {
  if (suggestions.length === 0) return null;

  return (
    <div className="pheba-grid mt-12 w-full">
      {suggestions.map((item, index) => (
        <div 
            key={index} 
            className="pheba-card hover:bg-yellow-200 transition-colors"
            style={{ transform: `rotate(${index % 2 === 0 ? '-2deg' : '2deg'})` }}
        >
          <div className="text-5xl mb-4 text-center">{item.icon}</div>
          <h3 className="text-xl font-black text-black mb-2 uppercase border-b-4 border-black pb-2">{item.title}</h3>
          <p className="text-black font-bold text-sm leading-relaxed">{item.description}</p>
        </div>
      ))}
    </div>
  );
};

export default ActionSuggestions;