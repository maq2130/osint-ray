import React from 'react';
import { OsintResult, SearchType, IndividualMatch } from '../types';
import { 
  ShieldAlertIcon, 
  ShieldCheckIcon, 
  GlobeIcon, 
  UserIcon, 
  ActivityIcon, 
  ExternalLinkIcon, 
  DownloadIcon, 
  SearchIcon, 
  MapPinIcon,
  LinkedInIcon,
  FacebookIcon,
  InstagramIcon,
  TwitterIcon,
  TikTokIcon,
  GitHubIcon,
  SocialMediaIcon as GenericSocialIcon
} from './Icons';

interface ResultCardProps {
  result: OsintResult;
  type: SearchType;
}

const ResultCard: React.FC<ResultCardProps> = ({ result, type }) => {
  const { data, sources = [] } = result;
  const matches = data?.matches || [];
  const associatedPeople = data?.associatedPeople || [];

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'HIGH': return 'text-red-500 bg-red-500/10 border-red-500/50';
      case 'MEDIUM': return 'text-yellow-500 bg-yellow-500/10 border-yellow-500/50';
      case 'LOW': return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/50';
      default: return 'text-slate-400 bg-slate-800 border-slate-700';
    }
  };

  const getStatusBadge = (status?: string) => {
    switch (status) {
      case 'VERIFIED_PUBLIC_RECORD':
        return <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/30 uppercase font-black tracking-tighter">Verified Official</span>;
      case 'INFERRED_FROM_WEB':
        return <span className="text-[10px] bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded border border-blue-500/30 uppercase font-black tracking-tighter">Digital Signal</span>;
      case 'PROBABILISTIC_MATCH':
        return <span className="text-[10px] bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded border border-amber-500/30 uppercase font-black tracking-tighter">Potential Match</span>;
      default:
        return <span className="text-[10px] bg-slate-700 text-slate-400 px-2 py-0.5 rounded uppercase font-black tracking-tighter">Unresolved</span>;
    }
  };

  const getPlatformIcon = (platform: string) => {
    const p = platform.toLowerCase();
    if (p.includes('linkedin')) return <LinkedInIcon className="w-3.5 h-3.5" />;
    if (p.includes('facebook')) return <FacebookIcon className="w-3.5 h-3.5" />;
    if (p.includes('instagram')) return <InstagramIcon className="w-3.5 h-3.5" />;
    if (p.includes('twitter') || p.includes('x')) return <TwitterIcon className="w-3.5 h-3.5" />;
    if (p.includes('tiktok')) return <TikTokIcon className="w-3.5 h-3.5" />;
    if (p.includes('github')) return <GitHubIcon className="w-3.5 h-3.5" />;
    return <GenericSocialIcon className="w-3.5 h-3.5" />;
  };

  const sanitizeUrl = (url: string) => {
    if (!url) return '#';
    try {
      const parsed = new URL(url);
      return ['http:', 'https:'].includes(parsed.protocol) ? url : 'about:blank';
    } catch (e) {
      return 'about:blank';
    }
  };

  const getSafeHostname = (url: string) => {
    try {
      const hostname = new URL(url).hostname;
      return hostname || 'external-node';
    } catch (e) {
      return 'external-node';
    }
  };

  return (
    <div className="w-full animate-fade-in-up">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div className="flex items-center gap-3">
          <div className="h-2.5 w-2.5 rounded-full bg-cyan-500 shadow-lg shadow-cyan-500/50 animate-pulse"></div>
          <span className="text-sm text-slate-400 font-mono font-bold uppercase tracking-widest">Real-Time Hits: {matches.length}</span>
        </div>
        <div className="flex gap-2">
           <span className="bg-slate-800 text-slate-400 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-slate-700">Live Scrape Active</span>
        </div>
      </div>

      {/* Analytics Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
        <div className={`p-6 rounded-2xl border ${getRiskColor(data.riskLevel)} bg-slate-800/20 backdrop-blur-xl group relative overflow-hidden`}>
          <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:opacity-10 transition-opacity"><ShieldAlertIcon className="w-32 h-32" /></div>
          <h3 className="text-xs font-black font-mono text-slate-500 uppercase tracking-widest mb-2">Cumulative Threat Index</h3>
          <div className="text-4xl font-black tracking-tighter">{data.riskLevel}</div>
          <p className="text-xs mt-3 text-slate-400 leading-relaxed max-w-sm">Aggregated from breach mentions and digital footprint density.</p>
        </div>
        <div className="p-6 rounded-2xl border border-slate-700 bg-slate-800/20 backdrop-blur-xl group relative overflow-hidden">
          <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:opacity-10 transition-opacity"><GlobeIcon className="w-32 h-32" /></div>
          <h3 className="text-xs font-black font-mono text-slate-500 uppercase tracking-widest mb-2">Grounding Nodes</h3>
          <div className="text-4xl font-black tracking-tighter">{sources.length} <span className="text-lg text-slate-600 font-bold italic">Sources</span></div>
          <p className="text-xs mt-3 text-slate-400 leading-relaxed max-w-sm">Verified index entries from public record aggregators.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-8">
          {/* Narrative Analysis */}
          <div className="bg-slate-800/40 border border-slate-700/50 rounded-2xl p-6 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1 h-full bg-cyan-500 shadow-[0_0_10px_rgba(6,182,212,0.5)]"></div>
            <h3 className="text-sm font-black text-white mb-3 uppercase tracking-tighter flex items-center gap-2">
              <ActivityIcon className="w-4 h-4 text-cyan-500" />
              Intelligence Narrative
            </h3>
            <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-line">{data.globalAnalysis}</p>
          </div>

          {/* Dossiers */}
          <div className="space-y-6">
            {matches.map((match, idx) => (
              <div key={idx} className="bg-slate-800/40 border border-slate-700 rounded-3xl overflow-hidden shadow-2xl transition-all hover:border-cyan-500/30">
                <div className="p-6 border-b border-slate-700/50 bg-slate-900/40 flex flex-wrap items-center justify-between gap-6">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-slate-900 border border-slate-700 rounded-lg flex items-center justify-center font-mono font-black text-cyan-500">#{idx + 1}</div>
                    <div>
                       <h4 className="text-xl font-black text-white tracking-tighter">{match.name}</h4>
                       <div className="text-[10px] font-mono text-slate-500 uppercase tracking-tight flex items-center gap-1.5">
                         <MapPinIcon className="w-3 h-3 text-cyan-500/50" />
                         {match.location}
                       </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    {getStatusBadge(match.verificationStatus)}
                    <span className="text-[9px] font-black text-slate-600 uppercase">Reliability: {match.reliabilityScore}%</span>
                  </div>
                </div>

                <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Left: Bio & Tags */}
                  <div className="space-y-5">
                    <div>
                      <span className="text-[8px] text-slate-500 uppercase font-black block mb-2">Dossier Summary</span>
                      <p className="text-xs text-slate-300 leading-relaxed italic">"{match.summary}"</p>
                    </div>

                    {/* Discovery Matrix */}
                    {match.discoveryMatrix && (
                      <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-800">
                        <span className="text-[8px] text-cyan-500 uppercase font-black block mb-3">Real-Time Platform Matrix</span>
                        <div className="grid grid-cols-3 gap-2">
                           {match.discoveryMatrix.map((item, mIdx) => (
                             <div key={mIdx} className="flex flex-col items-center p-2 bg-slate-900 rounded-lg border border-slate-800/50">
                               <div className={`${item.status === 'FOUND' ? 'text-cyan-400' : 'text-slate-700'}`}>
                                 {getPlatformIcon(item.platform)}
                               </div>
                               <span className="text-[7px] font-black mt-1 uppercase text-slate-500 truncate w-full text-center">{item.platform}</span>
                               <span className={`text-[6px] font-black mt-1 ${item.status === 'FOUND' ? 'text-emerald-500' : 'text-slate-800'}`}>{item.status}</span>
                             </div>
                           ))}
                        </div>
                      </div>
                    )}

                    {match.relatives && match.relatives.length > 0 && (
                      <div>
                        <span className="text-[8px] text-slate-500 uppercase font-black block mb-2">Associates / Relatives</span>
                        <div className="flex flex-wrap gap-1.5">
                          {match.relatives.map((r, i) => <span key={i} className="text-[8px] px-2 py-0.5 bg-slate-800 border border-slate-700 rounded text-slate-400 font-bold">{r}</span>)}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Right: Links & Signature */}
                  <div className="space-y-4">
                    <span className="text-[8px] text-slate-500 uppercase font-black block">Digital Signature Nodes</span>
                    <div className="grid grid-cols-1 gap-2">
                       {match.socials && match.socials.length > 0 ? match.socials.map((link, lIdx) => (
                          <a key={lIdx} href={sanitizeUrl(link)} target="_blank" rel="noopener" className="flex items-center justify-between p-2.5 bg-slate-900/60 rounded-xl border border-slate-800 hover:border-cyan-500/50 transition-all group/node">
                            <span className="text-[10px] text-cyan-400 font-bold truncate pr-4">{link.replace(/^https?:\/\/(www\.)?/, '')}</span>
                            <ExternalLinkIcon className="w-3 h-3 text-slate-700 group-hover/node:text-cyan-400" />
                          </a>
                       )) : (
                         <div className="p-4 text-center border border-dashed border-slate-800 rounded-xl text-[10px] text-slate-700 font-black uppercase">No Linked Profiles Found</div>
                       )}
                    </div>
                    
                    {match.emailBreaches && match.emailBreaches.length > 0 && (
                      <div className="p-3 bg-red-500/5 border border-red-500/10 rounded-xl">
                        <span className="text-[8px] text-red-400 uppercase font-black block mb-2">Exposure Log</span>
                        <div className="flex flex-wrap gap-1">
                          {match.emailBreaches.map((b, i) => <span key={i} className="text-[7px] px-1.5 py-0.5 bg-red-900/20 text-red-400 rounded border border-red-800/30 font-black">{b}</span>)}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sidebar: Source Registry */}
        <div className="lg:col-span-1">
           <div className="bg-slate-800/40 border border-slate-700 rounded-3xl p-6 shadow-2xl backdrop-blur-xl sticky top-24">
              <h3 className="text-sm font-black text-white mb-6 border-b border-slate-700 pb-4 flex items-center justify-between uppercase tracking-widest">
                <span>Data Origins</span>
                <span className="text-[10px] text-cyan-400 font-mono">[{sources.length} NODES]</span>
              </h3>
              <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                {sources.map((source, index) => (
                  <a key={index} href={sanitizeUrl(source.uri)} target="_blank" rel="noopener" className="block p-4 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-cyan-500/50 transition-all group">
                    <div className="flex justify-between items-start mb-1">
                      <span className="text-xs text-cyan-400 font-bold line-clamp-2 pr-2">{source.title}</span>
                      <ExternalLinkIcon className="w-3 h-3 text-slate-700 flex-shrink-0 group-hover:text-cyan-400" />
                    </div>
                    <span className="text-[9px] text-slate-600 font-mono font-black uppercase">{getSafeHostname(source.uri)}</span>
                  </a>
                ))}
              </div>
              <div className="mt-6 pt-6 border-t border-slate-700 text-[9px] text-slate-500 font-mono leading-relaxed uppercase tracking-tighter italic">
                Active crawling across public indices. No data stored on local buffers.
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default ResultCard;