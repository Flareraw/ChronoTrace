import React, { useState, useEffect, useRef } from 'react';
import { AnalysisStatus, TaskLogItem, BirthDateResult, ActionSuggestion } from './types';
import TaskLog from './components/TaskLog';
import ResultDisplay from './components/ResultDisplay';
import ActionSuggestions from './components/ActionSuggestions';
import { findBirthDate, getActionSuggestions, suggestChannels } from './services/gemini';

function App() {
  const [channelInput, setChannelInput] = useState('');
  const [suggestionsList, setSuggestionsList] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [status, setStatus] = useState<AnalysisStatus>(AnalysisStatus.IDLE);
  const [logs, setLogs] = useState<TaskLogItem[]>([]);
  const [result, setResult] = useState<BirthDateResult | null>(null);
  const [suggestions, setSuggestions] = useState<ActionSuggestion[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  
  const searchTimeoutRef = useRef<number | null>(null);

  // Helper to add logs with a slight delay for effect
  const addLog = (message: string, status: 'pending' | 'completed' | 'failed' = 'pending') => {
    const id = Math.random().toString(36).substr(2, 9);
    setLogs(prev => [...prev, { id, message, status }]);
    return id;
  };

  const updateLogStatus = (id: string, status: 'completed' | 'failed') => {
    setLogs(prev => prev.map(log => log.id === id ? { ...log, status } : log));
  };

  // Real-time channel finder logic
  useEffect(() => {
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);

    if (channelInput.length < 2 || status === AnalysisStatus.ANALYZING) {
      setSuggestionsList([]);
      setShowSuggestions(false);
      return;
    }

    // Debounce to avoid hitting API limit
    searchTimeoutRef.current = window.setTimeout(async () => {
      const results = await suggestChannels(channelInput);
      setSuggestionsList(results);
      setShowSuggestions(true);
    }, 500);

    return () => {
        if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    }
  }, [channelInput, status]);

  const selectChannel = (name: string) => {
    setChannelInput(name);
    setShowSuggestions(false);
  };

  const handleAnalyze = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!channelInput.trim()) return;

    setStatus(AnalysisStatus.ANALYZING);
    setShowSuggestions(false);
    setLogs([]);
    setResult(null);
    setSuggestions([]);

    const initId = addLog('INITIALIZING PHEBA PROTOCOL...');
    
    try {
      setTimeout(() => updateLogStatus(initId, 'completed'), 600);
      
      const scanId = addLog('SCANNING YOUTUBE MAINFRAME...');
      
      const apiPromise = findBirthDate(channelInput);

      await new Promise(r => setTimeout(r, 800));
      updateLogStatus(scanId, 'completed');

      const vidId = addLog('DOWNLOADING EVERYTHING (LITERALLY)...');
      await new Promise(r => setTimeout(r, 1200));
      updateLogStatus(vidId, 'completed');

      const socialId = addLog('STALKING SOCIALS (LEGAL)...');
      await new Promise(r => setTimeout(r, 1000));
      
      const data = await apiPromise;
      
      updateLogStatus(socialId, 'completed');
      
      const finalId = addLog('CALCULATING BIRTH DATE...');
      await new Promise(r => setTimeout(r, 500));
      updateLogStatus(finalId, 'completed');

      setResult(data);
      setStatus(AnalysisStatus.COMPLETED);

    } catch (error) {
      console.error(error);
      addLog('SYSTEM CRASHED. TRY AGAIN.', 'failed');
      setStatus(AnalysisStatus.ERROR);
    }
  };

  const handleWhatToDo = async () => {
    if (!result || !channelInput) return;
    setLoadingSuggestions(true);
    const suggestionsData = await getActionSuggestions(channelInput, result.date, result.reasoning);
    setSuggestions(suggestionsData);
    setLoadingSuggestions(false);
  };

  return (
    <div className="pheba-body pheba-dolphin">
      <main className="pheba-container min-h-screen flex flex-col items-center pt-10">
        
        {/* Title */}
        <header className="mb-12 w-full">
            <div className="pheba-header pheba-float">
                CHRONO<br/>TRACE
            </div>
            <p className="text-center font-bold text-xl mt-4 bg-black inline-block p-2 border-2 border-yellow-300 transform -rotate-2">
                🕵️ THE DIGITAL DETECTIVE 🕵️
            </p>
        </header>

        {/* Search Input */}
        <div className="w-full max-w-xl mb-10 relative z-50">
          <form onSubmit={handleAnalyze} className="relative">
            <div className="flex flex-col md:flex-row gap-4">
                <div className="relative w-full">
                    <input
                        type="text"
                        value={channelInput}
                        onChange={(e) => setChannelInput(e.target.value)}
                        placeholder="ENTER CHANNEL NAME..."
                        className="pheba-input"
                        disabled={status === AnalysisStatus.ANALYZING}
                        autoComplete="off"
                    />
                    {/* Autocomplete Dropdown */}
                    {showSuggestions && suggestionsList.length > 0 && (
                        <div className="absolute top-full left-0 right-0 bg-yellow-300 border-[5px] border-black mt-2 shadow-[10px_10px_0px_#ff00ff] z-50">
                            {suggestionsList.map((suggestion, idx) => (
                                <div 
                                    key={idx}
                                    onClick={() => selectChannel(suggestion)}
                                    className="p-3 text-black font-bold cursor-pointer hover:bg-pink-500 hover:text-white border-b-2 border-black last:border-0"
                                >
                                    {suggestion}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
                
                <button
                type="submit"
                disabled={status === AnalysisStatus.ANALYZING || !channelInput.trim()}
                className="pheba-button whitespace-nowrap"
                >
                {status === AnalysisStatus.ANALYZING ? 'LOADING...' : 'TRACE!'}
                </button>
            </div>
          </form>
        </div>

        {/* Processing Logs */}
        {(status === AnalysisStatus.ANALYZING || logs.length > 0) && (
             <TaskLog logs={logs} />
        )}

        {/* Results */}
        {status === AnalysisStatus.COMPLETED && result && (
          <ResultDisplay 
            result={result} 
            onActionClick={handleWhatToDo} 
            isLoadingAction={loadingSuggestions}
          />
        )}

        {/* Action Suggestions */}
        <ActionSuggestions suggestions={suggestions} />

      </main>
    </div>
  );
}

export default App;