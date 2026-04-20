
import React, { useState, useEffect } from 'react';
import { SearchType, OsintResult, HistoryItem } from './types';
import { performOsintLookup } from './services/geminiService';
import ResultCard from './components/ResultCard';
// Added missing ShieldAlertIcon to imports from Icons.tsx
import { SearchIcon, PhoneIcon, MapPinIcon, ActivityIcon, HistoryIcon, TrashIcon, UserIcon, SocialMediaIcon, EmailIcon, ShieldAlertIcon } from './components/Icons';

const App: React.FC = () => {
  const [query, setQuery] = useState('');
  const [searchType, setSearchType] = useState<SearchType>(SearchType.PHONE);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<OsintResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    const savedHistory = localStorage.getItem('osint_history');
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('osint_history', JSON.stringify(history));
  }, [history]);

  const addToHistory = (q: string, type: SearchType) => {
    const newItem: HistoryItem = {
      id: Date.now().toString(),
      query: q,
      type: type,
      timestamp: Date.now()
    };
    setHistory(prev => {
      const filtered = prev.filter(item => item.query.toLowerCase() !== q.toLowerCase());
      return [newItem, ...filtered].slice(0, 10);
    });
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem('osint_history');
  };

  const handleSearch = async (e?: React.FormEvent, customQuery?: string, customType?: SearchType) => {
    if (e) e.preventDefault();
    const activeQuery = customQuery || query;
    const activeType = customType || searchType;

    if (!activeQuery.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);
    setShowHistory(false);

    try {
      const data = await performOsintLookup(activeQuery, activeType);
      setResult(data);
      addToHistory(activeQuery, activeType);
    } catch (err) {
      setError("Active scan interrupted. Data source retrieval failed. Check API configuration.");
    } finally {
      setLoading(false);
    }
  };

  const handleHistoryItemClick = (item: HistoryItem) => {
    setQuery(item.query);
    setSearchType(item.type);
    handleSearch(undefined, item.query, item.type);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 font-sans selection:bg-cyan-500/30">
      <nav className="border-b border-slate-800 bg-slate-900/80 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ActivityIcon className="w-6 h-6 text-cyan-400" />
            <span className="text-xl font-bold tracking-tight text-white uppercase italic">OSINT <span className="text-cyan-400">Ray</span></span>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setShowHistory(!showHistory)}
              className="p-2 text-slate-400 hover:text-white transition-colors relative group"
              title="Audit Log"
            >
              <HistoryIcon className="w-5 h-5 group-hover:scale-110 transition-transform" />
              {history.length > 0 && <span className="absolute top-1 right-1 w-2 h-2 bg-cyan-500 rounded-full shadow-[0_0_5px_rgba(6,182,212,0.8)]"></span>}
            </button>
            <div className="text-[10px] font-mono text-slate-600 border border-slate-800 px-2 py-1 rounded uppercase font-black hidden sm:block tracking-widest">v3.0.1-ACTIVE-CORE</div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col items-center justify-center mb-12 text-center">
          <h1 className="text-5xl md:text-6xl font-black text-white mb-4 tracking-tighter">
            Digital Identity <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-600">
              Active Resolution Hub
            </span>
          </h1>
          <p className="text-slate-400 max-w-2xl text-lg mb-8 font-medium italic">
            Integrated live-scrape of TruthFinder, Spokeo, Sherlock handles, and official registries.
          </p>

          <div className="w-full max-w-4xl space-y-4">
            <div className="bg-slate-800/40 p-2 rounded-3xl border border-slate-700 shadow-2xl backdrop-blur-sm">
              <div className="flex gap-1.5 mb-2 p-1 overflow-x-auto no-scrollbar">
                {[
                  { type: SearchType.PHONE, label: 'Phone', icon: <PhoneIcon className="w-3.5 h-3.5" />, color: 'cyan' },
                  { type: SearchType.EMAIL, label: 'Email', icon: <EmailIcon className="w-3.5 h-3.5" />, color: 'cyan' },
                  { type: SearchType.ADDRESS, label: 'Address', icon: <MapPinIcon className="w-3.5 h-3.5" />, color: 'purple' },
                  { type: SearchType.NAME, label: 'Identity', icon: <UserIcon className="w-3.5 h-3.5" />, color: 'emerald' },
                  { type: SearchType.SOCIAL_MEDIA, label: 'Handle', icon: <SocialMediaIcon className="w-3.5 h-3.5" />, color: 'pink' }
                ].map((tab) => (
                  <button
                    key={tab.type}
                    onClick={() => setSearchType(tab.type)}
                    className={`flex-none flex items-center justify-center gap-2 py-3 px-5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${
                      searchType === tab.type
                        ? 'bg-slate-700 text-white shadow-lg border border-slate-600'
                        : 'text-slate-500 hover:text-white hover:bg-slate-700/50'
                    }`}
                  >
                    {tab.icon}
                    {tab.label}
                  </button>
                ))}
              </div>

              <form onSubmit={handleSearch} className="relative">
                <div className="relative flex items-center">
                  <input
                    type="text"
                    className="w-full bg-slate-900 border border-slate-700/50 text-white rounded-2xl py-5 pl-6 pr-36 focus:outline-none focus:ring-4 focus:ring-cyan-500/10 focus:border-cyan-500/50 placeholder-slate-700 text-xl font-bold transition-all font-mono"
                    placeholder={
                      searchType === SearchType.PHONE ? "+1 (323) 589-8314" : 
                      searchType === SearchType.EMAIL ? "target@gmail.com" :
                      searchType === SearchType.SOCIAL_MEDIA ? "sherlock_username" :
                      "First Last, CA"
                    }
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                  <div className="absolute right-2">
                    <button
                      type="submit"
                      disabled={loading}
                      className="bg-cyan-500 hover:bg-cyan-400 text-slate-900 font-black py-3 px-8 rounded-xl transition-all flex items-center gap-2 shadow-lg shadow-cyan-500/20 active:scale-95 disabled:opacity-50"
                    >
                      {loading ? <span className="animate-spin h-5 w-5 border-2 border-slate-900 border-t-transparent rounded-full"></span> : <>
                        <SearchIcon className="w-5 h-5" />
                        <span className="uppercase tracking-widest text-sm">Deep Scan</span>
                      </>}
                    </button>
                  </div>
                </div>
              </form>
              <div className="px-6 py-3 text-[10px] text-slate-600 font-mono flex items-center gap-2 uppercase font-black tracking-widest">
                <ActivityIcon className="w-3 h-3 text-cyan-500" />
                Live Hub Integration: Sherlock / Maigret / TruthFinder / Holehe / GHunt
              </div>
            </div>

            {showHistory && (
              <div className="bg-slate-800/95 border border-slate-700 rounded-2xl p-4 shadow-2xl animate-fade-in-down backdrop-blur-xl">
                <div className="flex items-center justify-between mb-4 border-b border-slate-700 pb-3">
                  <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-2">
                    <HistoryIcon className="w-3.5 h-3.5 text-cyan-500" /> Target Audit Logs
                  </span>
                  <button onClick={clearHistory} className="text-[9px] text-red-500 font-black uppercase hover:underline">Purge Logs</button>
                </div>
                <div className="grid grid-cols-1 gap-1.5">
                  {history.map(item => (
                    <button key={item.id} onClick={() => handleHistoryItemClick(item)} className="flex items-center justify-between p-3 rounded-xl bg-slate-900/50 hover:bg-slate-900 border border-slate-800 transition-all text-left group">
                      <span className="text-xs text-slate-300 font-bold font-mono group-hover:text-cyan-400">{item.query}</span>
                      <span className="text-[8px] text-slate-600 font-black uppercase">{new Date(item.timestamp).toLocaleTimeString()}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="min-h-[600px]">
          {loading && (
            <div className="flex flex-col items-center justify-center py-24">
              <div className="relative w-28 h-28 mb-10">
                 <div className="absolute inset-0 border-4 border-slate-800 rounded-full"></div>
                 <div className="absolute inset-0 border-4 border-t-cyan-500 rounded-full animate-spin"></div>
                 <div className="absolute inset-0 flex items-center justify-center"><ActivityIcon className="w-10 h-10 text-cyan-500/20 animate-pulse" /></div>
              </div>
              <h3 className="text-2xl font-black text-cyan-400 tracking-tighter uppercase text-center mb-3">Triangulating Target Identity...</h3>
              <p className="text-slate-500 font-mono text-xs max-w-sm text-center leading-relaxed">
                Aggregating active indices from Maigret handle crawlers, TruthFinder records, and official data broker hubs. 
                Running real-time platform verification...
              </p>
            </div>
          )}

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-8 rounded-3xl text-center max-w-2xl mx-auto shadow-2xl">
              <ShieldAlertIcon className="w-10 h-10 mx-auto mb-4 text-red-500" />
              <h4 className="font-black uppercase tracking-widest text-sm mb-2">Registry Link Broken</h4>
              <p className="text-xs opacity-70 font-medium">{error}</p>
            </div>
          )}

          {result && <ResultCard result={result} type={searchType} />}

          {!loading && !result && !error && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-16 px-4">
              {[
                { label: 'Carrier Recon', desc: 'Identify owners and carriers via TruthFinder and PhoneInfoga dorking.', icon: <PhoneIcon />, color: 'cyan' },
                { label: 'Mail Registry', desc: 'Resolve identity from iCloud/Gmail signatures and Holehe registration hits.', icon: <EmailIcon />, color: 'cyan' },
                { label: 'Handle Discovery', desc: 'Active username discovery across thousands of social nodes via Maigret.', icon: <SocialMediaIcon />, color: 'pink' }
              ].map((card, i) => (
                <div key={i} className="bg-slate-800/20 p-8 rounded-3xl border border-slate-800 hover:border-cyan-500/30 transition-all text-center group">
                  <div className="w-14 h-14 bg-slate-900 rounded-2xl flex items-center justify-center mx-auto mb-6 text-cyan-500 border border-slate-700 group-hover:scale-110 transition-transform">{card.icon}</div>
                  <h3 className="font-black text-white mb-2 uppercase tracking-tighter text-lg">{card.label}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed font-bold">{card.desc}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <footer className="border-t border-slate-800 py-16 bg-slate-950/50 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-8 opacity-20">
            <ActivityIcon className="w-6 h-6" />
            <span className="text-2xl font-black tracking-tighter uppercase italic">OSINT RAY</span>
          </div>
          <div className="flex flex-wrap justify-center gap-6 text-[10px] font-mono uppercase font-black text-slate-600 mb-8 tracking-[0.2em]">
             <span>Framework Integration: Sherlock</span>
             <span className="w-1 h-1 bg-slate-800 rounded-full mt-1.5"></span>
             <span>Maigret</span>
             <span className="w-1 h-1 bg-slate-800 rounded-full mt-1.5"></span>
             <span>Holehe</span>
             <span className="w-1 h-1 bg-slate-800 rounded-full mt-1.5"></span>
             <span>TruthFinder</span>
          </div>
          <p className="max-w-2xl mx-auto text-[10px] text-slate-700 leading-relaxed font-bold uppercase">
            All intelligence retrieved through active web triangulation. OSINT Ray does not host or proxy data. 
            Final resolution is probabilistic based on public digital signals. 
            User assumes full responsibility for investigative compliance.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;
