import { ExternalLink, Search } from 'lucide-react';
import type { NavTab } from '../types';
import { SDFN_ARCHIVES_URL, SDFN_SOCIALS, SocialIcon } from './SocialLinks';

interface TopNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onOpenSearch: () => void;
}

const NAV_ITEMS: { id: NavTab; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'scores', label: 'Scores' },
  { id: 'teams', label: 'Teams' },
  { id: 'standings', label: 'Standings' },
  { id: 'schedule', label: 'Schedule' },
  { id: 'manage', label: 'Manage' },
];

export function TopNav({ activeTab, onSelectTab, onOpenSearch }: TopNavProps) {
  return (
    <header className="sticky top-0 z-40 bg-[#2b2c2d] text-white border-b border-black/30">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-[52px] flex items-center justify-between gap-4 md:gap-8">
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className="espn-wordmark text-[19px] sm:text-[23px] leading-none text-white whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#663333] rounded px-1 py-0.5"
        >
          <span className="bg-[#663333] text-white px-2 py-0.5 rounded-[3px]">SAN DIEGO</span>
          <span className="text-white">FOOTBALL NETWORK</span>
        </button>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-2 h-full"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative h-full px-3 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/60 ${
                  isActive ? 'text-white' : 'text-[#c9cccf] hover:text-white'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#663333]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
          <a
            href={SDFN_ARCHIVES_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="relative h-full px-3 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors flex items-center gap-1 text-[#c9cccf] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/60"
          >
            <span>Archives</span>
            <ExternalLink className="w-3 h-3 opacity-75" aria-hidden="true" />
          </a>
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div className="hidden sm:flex items-center gap-1 mr-1">
            {SDFN_SOCIALS.map((social) => (
              <a
                key={social.id}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${social.platform} ${social.handle}`}
                title={`${social.platform}: ${social.handle}`}
                className="p-1.5 rounded-md text-[#c9cccf] hover:text-white hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <SocialIcon id={social.id} className="w-3.5 h-3.5" />
              </a>
            ))}
          </div>

          <button
            type="button"
            onClick={onOpenSearch}
            className="inline-flex items-center gap-2 px-3 sm:px-3.5 py-1.5 rounded-md bg-[#663333] hover:bg-[#4f2525] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            aria-label="Search San Diego Football Network"
          >
            <Search className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Search</span>
          </button>
        </div>
      </div>

      <nav
        aria-label="Mobile navigation"
        className="flex md:hidden items-center border-t border-white/10 bg-[#232425] px-1 overflow-x-auto no-scrollbar"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`relative flex-1 py-2.5 px-1.5 text-[11px] sm:text-[12px] font-semibold whitespace-nowrap text-center transition-colors cursor-pointer ${
                isActive ? 'text-white' : 'text-[#c9cccf]'
              }`}
            >
              {item.label}
              {isActive && (
                <span
                  className="absolute bottom-0 left-2 right-2 h-[2.5px] bg-[#663333]"
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
        <a
          href={SDFN_ARCHIVES_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="relative flex-1 py-2.5 px-1.5 text-[11px] sm:text-[12px] font-semibold whitespace-nowrap text-center transition-colors text-[#c9cccf] hover:text-white inline-flex items-center justify-center gap-1"
        >
          <span>Archives</span>
          <ExternalLink className="w-2.5 h-2.5 opacity-75 shrink-0" aria-hidden="true" />
        </a>
      </nav>
    </header>
  );
}
