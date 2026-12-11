import React, { useState } from 'react';
import {
  Tv,
  Search,
  Sun,
  Moon,
  Bookmark,
  Menu,
  X,
  ChevronRight,
  UserCheck,
  LogOut,
  Flame
} from 'lucide-react';
import { Article } from '../types/news';
import { AuthUser } from '../services/api';

interface HeaderProps {
  currentCategory: string;
  onSelectCategory: (category: string) => void;
  onOpenArticle: (article: Article) => void;
  breakingArticle?: Article;
  onOpenLiveBroadcast: () => void;
  onOpenSearch: () => void;
  onOpenCMS: () => void;
  bookmarkedCount: number;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  currentUser?: AuthUser | null;
  onLogout?: () => void;
  onSelectTopic?: (topic: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentCategory,
  onSelectCategory,
  onOpenArticle,
  breakingArticle,
  onOpenLiveBroadcast,
  onOpenSearch,
  onOpenCMS,
  bookmarkedCount,
  isDarkMode,
  onToggleDarkMode,
  currentUser,
  onLogout,
  onSelectTopic,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const themeSurfaceClass = isDarkMode ? 'bg-neutral-950' : 'bg-white';
  const themeBorderClass = isDarkMode ? 'border-neutral-800' : 'border-neutral-200';

  const navCategories = [
    'All Stories',
    'Trending',
    'National',
    'Air & Aerospace',
    'World',
    'Defense & Security',
    'Geopolitics',
    'Climate & Tech',
    'Economy',
    'Analysis',
    'Investigation'
  ];

  const getRoleBadge = (role?: string) => {
    if (role === 'ceo') {
      return { label: 'CEO & Editor-in-Chief', bg: 'bg-wapo-blue text-white' };
    }
    if (role === 'editor') {
      return { label: 'Managing Editor', bg: 'bg-neutral-800 text-white' };
    }
    return { label: 'Staff Correspondent', bg: 'bg-neutral-600 text-white' };
  };

  return (
    <header
      className={`wapo-header-shell sticky top-0 z-40 w-full border-b ${themeSurfaceClass} ${themeBorderClass}`}
      style={{
        backgroundColor: isDarkMode ? '#111111' : '#ffffff',
        borderColor: isDarkMode ? '#303030' : '#e5e5e5',
      }}
    >

      {/* Top Utility Bar */}
      <div
        className={`wapo-header-surface ${themeSurfaceClass} text-neutral-600 dark:text-neutral-400 text-xs px-4 py-1.5 border-b ${themeBorderClass}`}
        style={{ backgroundColor: isDarkMode ? '#111111' : '#ffffff' }}
      >
        <div className="max-w-[1800px] mx-auto flex flex-wrap items-center justify-between gap-3">

          {/* Left: Navigation and search */}
          <div className={`flex items-center gap-4 ${isDarkMode ? 'text-neutral-200' : 'text-neutral-700'}`}>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-1 hover:text-neutral-900 dark:hover:text-white"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <button onClick={onOpenSearch} className="p-1 hover:text-neutral-900 dark:hover:text-white" aria-label="Search">
              <Search className="w-5 h-5" />
            </button>
          </div>

          {/* Center: Live Financial & Aviation Ticker (Desktop) */}
          <div className="hidden lg:block" />

          {/* Right: Broadcast, Staff User Profile, Dark Mode */}
          <div className="flex items-center space-x-2.5 ml-auto text-xs">
            {/* Live TV Button */}
            <button
              onClick={() => onSelectCategory('Bookmarked')}
              className="flex items-center space-x-1.5 bg-wapo-blue hover:bg-wapo-blueDark text-white px-4 py-1.5 rounded-full font-bold text-xs transition-colors"
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>Save and subscribe</span>
              {bookmarkedCount > 0 && (
                <span className="text-[10px] opacity-80">({bookmarkedCount})</span>
              )}
            </button>

            {/* Staff CMS & User State */}
            {currentUser ? (
              <div className="flex items-center space-x-1.5 bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 px-2.5 py-0.5 rounded-sm font-sans text-[10px]">
                <button
                  onClick={onOpenCMS}
                  className="flex items-center space-x-1.5 hover:text-wapo-blue transition-colors"
                  title="Open Staff CMS Portal"
                >
                  <span className={`px-1.5 py-0.5 rounded-sm text-[9px] font-bold uppercase ${getRoleBadge(currentUser.role).bg}`}>
                    {currentUser.role.toUpperCase()}
                  </span>
                  <span className="font-bold text-neutral-800 dark:text-neutral-200 truncate max-w-[120px]">
                    {currentUser.name}
                  </span>
                </button>
                <span className="text-neutral-300 dark:text-neutral-600">|</span>
                <button
                  onClick={onLogout}
                  className="text-neutral-500 dark:text-neutral-400 hover:text-wapo-blue p-0.5 transition-colors"
                  title="Sign out of newsroom session"
                >
                  <LogOut className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenCMS}
                className="flex items-center space-x-1.5 bg-white dark:bg-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-700 text-neutral-800 dark:text-white px-2.5 py-1 rounded-sm font-bold text-[10px] tracking-wide border border-neutral-300 dark:border-neutral-700 transition-colors"
                title="Sign in as ARN Staff or CEO"
              >
                <UserCheck className="w-3 h-3 text-wapo-blue" />
                <span>Sign in</span>
              </button>
            )}

            {/* Dark Mode */}
            <button
              onClick={onToggleDarkMode}
              className="p-1 text-neutral-500 dark:text-neutral-400 hover:text-wapo-blue transition-colors"
              title={isDarkMode ? 'Light Mode' : 'Dark Mode'}
            >
              {isDarkMode ? <Sun className="w-3.5 h-3.5 text-amber-500" /> : <Moon className="w-3.5 h-3.5" />}
            </button>
          </div>

        </div>
      </div>

      {/* Main Masthead */}
        <div
          className={`wapo-header-surface relative max-w-[1800px] mx-auto px-4 py-7 sm:py-8 ${themeSurfaceClass}`}
          style={{ backgroundColor: isDarkMode ? '#111111' : '#ffffff' }}
        >
        <div className="flex items-center justify-center gap-4">

          {/* Center: Wordmark (WaPo-style serif masthead) */}
          <div
            className="flex flex-col items-center cursor-pointer group"
            onClick={() => onSelectCategory('All Stories')}
          >
            <h1
              className={`wapo-masthead font-masthead text-4xl sm:text-5xl lg:text-7xl leading-none tracking-tight whitespace-nowrap ${isDarkMode ? 'text-white' : 'text-neutral-900'}`}
              style={{
                color: isDarkMode ? '#f3f4f6' : '#171717',
                fontFamily: '"UnifrakturCook", "Old English Text MT", Georgia, serif',
              }}
            >
              Air Real News
            </h1>
            <span className="hidden sm:block text-sm sm:text-base font-serif italic text-neutral-500 dark:text-neutral-400 mt-1">
              Global Wire Edition
            </span>
          </div>

        </div>
      </div>

      {/* Category Navigation Bar */}
      <nav
        className={`wapo-header-nav border-t hidden md:block ${themeSurfaceClass} ${themeBorderClass}`}
        style={{
          backgroundColor: isDarkMode ? '#111111' : '#ffffff',
          borderColor: isDarkMode ? '#303030' : '#e5e5e5',
        }}
      >
        <div className="max-w-[1800px] mx-auto px-4">
          <ul className="flex items-center justify-between overflow-x-auto no-scrollbar">
            {navCategories.map((cat) => {
              const isActive = currentCategory === cat;
              return (
                <li key={cat}>
                  <button
                    onClick={() => onSelectCategory(cat)}
                    className={`whitespace-nowrap px-4 py-3.5 text-sm font-bold tracking-tight border-b-2 flex items-center font-sans ${
                      isDarkMode
                        ? isActive ? 'text-white border-white' : 'text-gray-200 border-transparent'
                        : isActive ? 'text-neutral-900 border-neutral-900' : 'text-neutral-800 border-transparent'
                    }`}
                    style={{
                      color: isDarkMode
                        ? isActive ? '#f3f4f6' : '#e5e5e5'
                        : isActive ? '#171717' : '#262626',
                      borderBottomColor: isActive ? (isDarkMode ? '#ffffff' : '#171717') : 'transparent',
                    }}
                  >
                    {cat === 'Trending' && <Flame className="w-3.5 h-3.5 mr-1 text-red-600 fill-red-600 inline" />}
                    <span>{cat}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className={`absolute left-0 right-0 top-full z-50 border-t px-4 py-4 space-y-3 shadow-lg ${themeSurfaceClass} ${themeBorderClass}`}
          style={{
            backgroundColor: isDarkMode ? '#111111' : '#ffffff',
            borderColor: isDarkMode ? '#303030' : '#e5e5e5',
          }}
        >
          <div className="grid grid-cols-2 gap-2 text-xs">
            {navCategories.map((cat) => (
              <button
                key={cat}
                onClick={() => {
                  onSelectCategory(cat);
                  setMobileMenuOpen(false);
                }}
                className={`text-left px-3 py-2 rounded-sm font-semibold flex items-center font-sans ${
                  currentCategory === cat
                    ? 'bg-wapo-blue text-white'
                    : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-200'
                }`}
              >
                {cat === 'Trending' && <Flame className="w-3.5 h-3.5 mr-1 fill-current inline" />}
                <span>{cat}</span>
              </button>
            ))}
          </div>

          <div className="pt-3 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-between text-xs font-bold">
            <button
              onClick={() => {
                onOpenLiveBroadcast();
                setMobileMenuOpen(false);
              }}
              className="flex items-center space-x-1.5 text-red-600"
            >
              <Tv className="w-4 h-4" />
              <span>Watch Live TV</span>
            </button>
            <button
              onClick={() => {
                onOpenCMS();
                setMobileMenuOpen(false);
              }}
              className="flex items-center space-x-1.5 text-neutral-900 dark:text-white"
            >
              <UserCheck className="w-4 h-4 text-wapo-blue" />
              <span>{currentUser ? `Portal (${currentUser.username})` : 'Staff Sign In'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Breaking News Alert Ribbon */}
      {breakingArticle && (
        <div className="bg-red-600 text-white py-1.5 px-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center space-x-2.5 overflow-hidden">
              <span className="flex items-center space-x-1 bg-white text-red-600 font-bold px-2 py-0.5 rounded-sm text-[10px] tracking-wider uppercase shrink-0 font-sans">
                <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse" />
                <span>Breaking</span>
              </span>
              <button
                onClick={() => onOpenArticle(breakingArticle)}
                className="font-bold hover:underline truncate text-left text-xs sm:text-sm tracking-tight text-white font-serif"
              >
                {breakingArticle.title}
              </button>
            </div>
            <button
              onClick={() => onOpenArticle(breakingArticle)}
              className="hidden sm:flex items-center space-x-1 text-white font-bold shrink-0 hover:translate-x-0.5 transition-transform"
            >
              <span>Full Report</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

    </header>
  );
};
