import React, { useState } from 'react';
import {
  Bell,
  Camera,
  ChevronDown,
  Clock,
  Globe,
  Home,
  Menu,
  Mic,
  Pill,
  Settings,
  Stethoscope,
  X,
} from 'lucide-react';
import { useVaaniCare } from '../context/VaaniCareContext';
import type { LanguageCode, NavPage } from '../types/healthcare';
import { SUPPORTED_LANGUAGES, getLanguageOption } from '../utils/i18n';

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    activePage,
    setActivePage,
    language,
    setLanguage,
    t,
    profile,
    notifications,
    markAllNotificationsRead,
  } = useVaaniCare();

  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const activeLangOption = getLanguageOption(language);

  const navItems: Array<{ id: NavPage; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'dashboard', label: t.nav.dashboard, icon: Home },
    { id: 'voice', label: t.nav.voice, icon: Mic },
    { id: 'scanner', label: t.nav.scanner, icon: Camera },
    { id: 'medicines', label: t.nav.medicines, icon: Pill },
    { id: 'history', label: t.nav.history, icon: Clock },
    { id: 'doctor', label: t.nav.doctor, icon: Stethoscope },
    { id: 'settings', label: t.nav.settings, icon: Settings },
  ];

  const handleNavigate = (page: NavPage) => {
    setActivePage(page);
    setMobileDrawerOpen(false);
    setNotifOpen(false);
    setProfileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-slate-900 flex flex-col lg:flex-row">
      {/* Desktop Left Sidebar */}
      <aside
        aria-label="Primary navigation"
        className="hidden lg:flex lg:w-[260px] lg:shrink-0 lg:flex-col bg-white border-r border-slate-200/90 sticky top-0 h-screen"
      >
        <div className="px-5 py-5 border-b border-slate-100">
          <button
            type="button"
            onClick={() => handleNavigate('dashboard')}
            className="w-full overflow-hidden flex items-center gap-3 text-left group focus-visible:outline-2 focus-visible:outline-teal-700 rounded-lg"
          >
            <span className="w-9 h-9 rounded-xl bg-teal-700 text-white flex items-center justify-center shrink-0">
              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 3v18M7 8v8M17 8v8M3 11v2M21 11v2" strokeLinecap="round" />
              </svg>
            </span>
            <span className="min-w-0">
              <span className="block font-display text-lg font-bold tracking-tight text-slate-900">
                VaaniCare
              </span>
              <span className="block text-[11px] text-slate-500 truncate">
                {t.brandTagline}
              </span>
            </span>
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-teal-50 text-teal-800 font-semibold'
                    : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-4.5 h-4.5 shrink-0 ${isActive ? 'text-teal-700' : 'text-slate-400'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-100">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
            <p className="text-xs font-semibold text-slate-800">{profile.name}</p>
            <p className="text-xs text-slate-500 mt-0.5">
              Age {profile.age} · {t.topbar.demoTag}
            </p>
            <button
              type="button"
              onClick={() => handleNavigate(activePage === 'doctor' ? 'dashboard' : 'doctor')}
              className="mt-2.5 w-full px-3 py-1.5 text-xs font-medium text-teal-800 bg-white border border-slate-200 hover:border-teal-300 rounded-lg transition-colors whitespace-nowrap"
            >
              {activePage === 'doctor' ? t.topbar.patientView : t.topbar.doctorView}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-14 lg:h-16 bg-white/95 backdrop-blur-sm border-b border-slate-200/90 px-4 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 text-slate-700 hover:bg-slate-100 rounded-lg"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <p className="text-sm lg:text-base font-semibold text-slate-900 truncate">
                {t.topbar.greeting}, {profile.name.split(' ')[0]}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            {/* Language Selector */}
            <div className="relative flex items-center">
              <Globe className="w-4 h-4 text-teal-700 absolute left-2.5 pointer-events-none" />
              <label htmlFor="global-language-select" className="sr-only">
                {t.topbar.languageLabel}
              </label>
              <select
                id="global-language-select"
                value={language}
                onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                aria-label={t.topbar.languageLabel}
                className="pl-8 pr-7 py-1.5 text-xs sm:text-sm font-medium bg-slate-50 border border-slate-200 rounded-xl text-slate-800 hover:border-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-600/30 appearance-none cursor-pointer"
              >
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.nativeName} ({lang.name}){lang.supportLevel === 'demo' ? ' · Demo' : ''}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500 absolute right-2.5 pointer-events-none" />
            </div>

            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((o) => !o);
                  setProfileMenuOpen(false);
                }}
                aria-label={`${t.topbar.notifications}${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`}
                aria-expanded={notifOpen}
                className="relative p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-teal-700 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white border border-slate-200 rounded-2xl shadow-xl p-4 z-40">
                  <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
                    <p className="text-sm font-semibold text-slate-900">{t.topbar.notifications}</p>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="text-xs font-medium text-teal-700 hover:text-teal-900"
                      >
                        {t.topbar.markAllRead}
                      </button>
                    )}
                  </div>
                  <div className="mt-2 space-y-2 max-h-64 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="text-xs text-slate-500 py-4 text-center">{t.topbar.noNotifications}</p>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          className={`p-2.5 rounded-xl text-left ${
                            n.read ? 'bg-slate-50/70' : 'bg-teal-50/60 border border-teal-100'
                          }`}
                        >
                          <p className="text-xs font-semibold text-slate-900">{n.title}</p>
                          <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen((o) => !o);
                  setNotifOpen(false);
                }}
                aria-label={`Profile menu for ${profile.name}`}
                aria-expanded={profileMenuOpen}
                className="flex items-center gap-2 p-1 pr-2 rounded-xl hover:bg-slate-100 transition-colors"
              >
                {avatarFailed ? (
                  <span className="w-8 h-8 rounded-lg bg-teal-700 text-white text-xs font-semibold flex items-center justify-center">
                    RS
                  </span>
                ) : (
                  <img
                    src={profile.avatarUrl}
                    alt={profile.name}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarFailed(true)}
                    className="w-8 h-8 rounded-lg object-cover border border-slate-200"
                  />
                )}
                <span className="hidden sm:inline text-xs font-medium text-slate-700 max-w-[100px] truncate">
                  {profile.name}
                </span>
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-2xl shadow-xl p-2 z-40">
                  <div className="px-3 py-2 border-b border-slate-100">
                    <p className="text-sm font-semibold text-slate-900">{profile.name}</p>
                    <p className="text-xs text-slate-500">
                      Age {profile.age} · {activeLangOption.nativeName}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleNavigate('settings')}
                    className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded-xl mt-1"
                  >
                    {t.nav.settings}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNavigate('doctor')}
                    className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded-xl"
                  >
                    {t.nav.doctor}
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Regional language demo banner if a non-EN/HI regional language is selected */}
        {activeLangOption.supportLevel === 'demo' && (
          <div className="bg-sky-50 border-b border-sky-200/80 px-4 lg:px-8 py-2 text-xs text-sky-900 flex items-center justify-between gap-2">
            <span>
              <strong>{activeLangOption.nativeName} ({activeLangOption.name})</strong> selected for voice locale ({activeLangOption.speechLocale}). {t.topbar.languageDemoHint}
            </span>
          </div>
        )}

        {/* Main Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-24 lg:pb-10 max-w-[1200px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            className="relative w-72 max-w-[85vw] bg-white h-full shadow-2xl flex flex-col p-4"
          >
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <span className="font-display text-lg font-bold text-slate-900">VaaniCare</span>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                aria-label="Close navigation menu"
                className="p-2 text-slate-500 hover:text-slate-900 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 py-4 space-y-1.5 overflow-y-auto">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavigate(item.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium ${
                      isActive ? 'bg-teal-50 text-teal-800 font-semibold' : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="w-5 h-5 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile quick navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-16 bg-white border-t border-slate-200 px-2 flex items-center justify-around"
      >
        {[
          { id: 'dashboard' as NavPage, label: language === 'hi' ? 'होम' : 'Home', icon: Home },
          { id: 'voice' as NavPage, label: language === 'hi' ? 'बोलें' : 'Speak', icon: Mic },
          { id: 'scanner' as NavPage, label: language === 'hi' ? 'स्कैन' : 'Scan', icon: Camera },
          { id: 'medicines' as NavPage, label: language === 'hi' ? 'दवाइयाँ' : 'Medicines', icon: Pill },
        ].map((item) => {
          const Icon = item.icon;
          const active = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavigate(item.id)}
              className={`flex flex-col items-center justify-center min-w-[60px] py-1 px-2 rounded-lg text-[11px] font-medium ${
                active ? 'text-teal-700 font-semibold' : 'text-slate-500'
              }`}
            >
              <Icon className="w-5 h-5 mb-0.5" />
              <span className="truncate max-w-[68px]">{item.label}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setMobileDrawerOpen(true)}
          aria-label="More navigation options"
          className="flex flex-col items-center justify-center min-w-[60px] py-1 px-2 rounded-lg text-[11px] font-medium text-slate-500"
        >
          <Menu className="w-5 h-5 mb-0.5" />
          <span>More</span>
        </button>
      </nav>
    </div>
  );
}
