import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  PenTool,
  Megaphone,
  Radio,
  Users,
  Shield,
  X,
  LogOut,
  KeyRound,
  UserCheck,
  RefreshCw,
  CheckCircle,
  Trash2,
  AlertTriangle,
  ChevronRight,
  Newspaper,
  Flame,
  Activity,
  TrendingUp,
} from 'lucide-react';
import { Article, AdCampaign, StaffMember, LiveUpdate } from '../types/news';
import * as api from '../services/api';

interface StaffCMSModalProps {
  onClose: () => void;
  articles: Article[];
  ads: AdCampaign[];
  staff: StaffMember[];
  liveUpdates: LiveUpdate[];
  onPublishArticle: (article: Article) => void;
  onDeleteArticle: (id: string) => void;
  onSaveAd: (ad: AdCampaign) => void;
  onToggleAd: (id: string) => void;
  onDeleteAd: (id: string) => void;
  onAddLiveUpdate: (update: LiveUpdate) => void;
  onAddStaffMember: (member: StaffMember) => void;
  currentUser: api.AuthUser;
  onLogout: () => void;
}

type TabId = 'overview' | 'articles' | 'ads' | 'live' | 'staff' | 'security';

// Shared form styling for a consistent console look.
const inputCls =
  'w-full px-3.5 py-2.5 rounded-sm border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-wapo-blue/30 focus:border-wapo-blue transition';
const labelCls = 'block font-bold text-[11px] uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1.5';
const cardCls = 'bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-sm';
const cardPad = `${cardCls} p-5`;
const deskHeading = 'font-headline font-bold text-base text-neutral-900 dark:text-white flex items-center space-x-2';
const primaryBtn =
  'w-full py-3 bg-wapo-blue hover:bg-wapo-blueDark text-white font-bold font-mono text-xs uppercase tracking-wider rounded-sm transition-colors flex items-center justify-center space-x-2';

export const StaffCMSModal: React.FC<StaffCMSModalProps> = ({
  onClose,
  articles,
  ads,
  staff,
  liveUpdates,
  onPublishArticle,
  onDeleteArticle,
  onSaveAd,
  onToggleAd,
  onDeleteAd,
  onAddLiveUpdate,
  onAddStaffMember,
  currentUser,
  onLogout,
}) => {
  const [activeTab, setActiveTab] = useState<TabId>('overview');

  // ARTICLE FORM
  const [artTitle, setArtTitle] = useState('');
  const [artSubtitle, setArtSubtitle] = useState('');
  const [artCategory, setArtCategory] = useState<Article['category']>('Air & Aerospace');
  const [artAuthorId, setArtAuthorId] = useState<string>(currentUser.staffId || staff[0]?.id || '');
  const [artImageUrl, setArtImageUrl] = useState('https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1200&q=80');
  const [artCaption, setArtCaption] = useState('');
  const [artContent, setArtContent] = useState('');
  const [artKeyTakeaway, setArtKeyTakeaway] = useState('');
  const [artIsBreaking, setArtIsBreaking] = useState(false);

  // AD FORM
  const [adClient, setAdClient] = useState('');
  const [adTitle, setAdTitle] = useState('');
  const [adTagline, setAdTagline] = useState('');
  const [adTargetUrl, setAdTargetUrl] = useState('https://');
  const [adImageUrl, setAdImageUrl] = useState('https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80');
  const [adPlacement, setAdPlacement] = useState<AdCampaign['placement']>('top-billboard');
  const [adBadge, setAdBadge] = useState('SPONSORED PARTNER');

  // LIVE WIRE FORM
  const [wireTitle, setWireTitle] = useState('');
  const [wireContent, setWireContent] = useState('');
  const [wireCategory, setWireCategory] = useState('Airspace Wire');
  const [wireAuthor, setWireAuthor] = useState(currentUser.name || 'ARN Newsroom Wire');
  const [wireIsFlash, setWireIsFlash] = useState(true);

  // STAFF FORM
  const [staffName, setStaffName] = useState('');
  const [staffRole, setStaffRole] = useState('');
  const [staffBureau, setStaffBureau] = useState('London Bureau');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffBio, setStaffBio] = useState('');

  // USER & SECURITY ACCOUNTS STATE
  const [usersList, setUsersList] = useState<api.AuthUser[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [newUsername, setNewUsername] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState<'journalist' | 'editor'>('journalist');
  const [userMsg, setUserMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // PASSWORD CHANGE
  const [currPassword, setCurrPassword] = useState('');
  const [nextPassword, setNextPassword] = useState('');
  const [pwMsg, setPwMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [statusNotice, setStatusNotice] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // ADMIN PASSWORD RESET (for a selected staff account)
  const [resetTarget, setResetTarget] = useState<string | null>(null);
  const [resetPasswordValue, setResetPasswordValue] = useState('');

  const triggerNotice = (text: string, type: 'success' | 'error' = 'success') => {
    setStatusNotice({ text, type });
    setTimeout(() => setStatusNotice(null), 3500);
  };

  const isCeo = currentUser.role === 'ceo';
  const isEditor = currentUser.role === 'editor';
  const canManageAds = isCeo || isEditor;

  // Load team users when security tab opens
  const loadUsers = async () => {
    if (!canManageAds) return;
    try {
      setIsLoadingUsers(true);
      const list = await api.fetchAllUsers();
      setUsersList(list);
    } catch (err: any) {
      console.error('Failed to load team users:', err);
    } finally {
      setIsLoadingUsers(false);
    }
  };

  // Preload roster so the overview KPI has live figures.
  useEffect(() => {
    if (canManageAds) loadUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (activeTab === 'security') {
      loadUsers();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  // Handle Publish Article
  const handleCreateArticle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!artTitle.trim() || !artContent.trim()) return;

    const selectedStaff = staff.find(s => s.id === artAuthorId) || staff[0];

    const newArticle: Article = {
      id: `arn-art-${Date.now()}`,
      title: artTitle.trim(),
      subtitle: artSubtitle.trim() || undefined,
      category: artCategory,
      imageUrl: artImageUrl.trim() || 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1200&q=80',
      imageCaption: artCaption.trim() || undefined,
      publishedAt: new Date().toISOString(),
      readTime: '4 min read',
      authorId: selectedStaff?.id || currentUser.staffId,
      author: {
        name: selectedStaff?.name || currentUser.name,
        role: selectedStaff?.role || 'Correspondent',
        avatar: selectedStaff?.avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
        bureau: selectedStaff?.bureau || 'Global Bureau'
      },
      isBreaking: artIsBreaking,
      isLead: artIsBreaking,
      keyTakeaways: artKeyTakeaway ? [artKeyTakeaway.trim()] : ['Verified by Air Real News newsroom telemetry.'],
      content: artContent.split('\n\n').filter(p => p.trim().length > 0),
      commentsCount: 0,
      tags: [artCategory, 'ARN News', 'Staff Desk']
    };

    onPublishArticle(newArticle);
    setArtTitle('');
    setArtSubtitle('');
    setArtContent('');
    setArtKeyTakeaway('');
    triggerNotice('Article successfully published and live on the front page.');
  };

  // Handle Create Ad
  const handleCreateAd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManageAds) {
      triggerNotice('Only CEO and Senior Editors are authorized to publish commercial ad inventory.', 'error');
      return;
    }
    if (!adClient.trim() || !adTitle.trim()) return;

    const newAd: AdCampaign = {
      id: `ad-${Date.now()}`,
      clientName: adClient.trim(),
      title: adTitle.trim(),
      tagline: adTagline.trim() || 'Official Partner of Air Real News Media Network',
      targetUrl: adTargetUrl.trim() || 'https://airrealnews.org',
      imageUrl: adImageUrl.trim() || 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80',
      placement: adPlacement,
      active: true,
      impressions: 1,
      clicks: 0,
      badgeText: adBadge.trim() || 'SPONSORED'
    };

    onSaveAd(newAd);
    setAdClient('');
    setAdTitle('');
    setAdTagline('');
    triggerNotice('New commercial campaign activated across Air Real News inventory.');
  };

  // Handle Create Wire
  const handleCreateWire = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wireTitle.trim() || !wireContent.trim()) return;

    const now = new Date();
    const gmt = `${String(now.getUTCHours()).padStart(2, '0')}:${String(now.getUTCMinutes()).padStart(2, '0')} GMT`;

    const newWire: LiveUpdate = {
      id: `wire-${Date.now()}`,
      timestamp: gmt,
      timeAgo: 'Just now',
      title: wireTitle.trim(),
      content: wireContent.trim(),
      author: wireAuthor.trim() || currentUser.name,
      isFlash: wireIsFlash,
      category: wireCategory.trim()
    };

    onAddLiveUpdate(newWire);
    setWireTitle('');
    setWireContent('');
    triggerNotice('Flash dispatch broadcast to live desk.');
  };

  // Handle Create Staff
  const handleCreateStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManageAds) {
      triggerNotice('Only CEO and Senior Editors can accredit new journalists.', 'error');
      return;
    }
    if (!staffName.trim() || !staffRole.trim()) return;

    const newStaff: StaffMember = {
      id: `staff-${Date.now()}`,
      name: staffName.trim(),
      role: staffRole.trim(),
      bureau: staffBureau,
      email: staffEmail.trim() || `${staffName.toLowerCase().replace(/\s+/g, '.')}@airrealnews.org`,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      bio: staffBio.trim() || 'Journalist at Air Real News reporting on global aviation and geopolitics.',
      articlesCount: 1
    };

    onAddStaffMember(newStaff);
    setStaffName('');
    setStaffRole('');
    setStaffBio('');
    triggerNotice('New staff member added to newsroom directory.');
  };

  // Handle Create New User Account
  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUsername.trim() || !newEmail.trim() || !newPassword.trim() || !newName.trim()) {
      setUserMsg({ type: 'error', text: 'All fields are required.' });
      return;
    }

    try {
      setUserMsg(null);
      await api.createUser({
        username: newUsername.trim(),
        email: newEmail.trim(),
        password: newPassword,
        role: newRole,
        name: newName.trim()
      });
      setUserMsg({ type: 'success', text: `Account created for ${newName} (${newRole.toUpperCase()})` });
      setNewUsername('');
      setNewEmail('');
      setNewPassword('');
      setNewName('');
      loadUsers();
    } catch (err: any) {
      setUserMsg({ type: 'error', text: err.message || 'Failed to create user account' });
    }
  };

  // Handle Delete User Account (CEO only)
  const handleDeleteUserAccount = async (userId: string, username: string) => {
    if (!isCeo) return;
    if (userId === currentUser.id) {
      triggerNotice('Cannot delete your own active CEO account.', 'error');
      return;
    }
    if (!confirm(`Are you sure you want to remove staff account "${username}"?`)) return;

    try {
      await api.deleteUser(userId);
      triggerNotice(`Staff account "${username}" deleted.`);
      loadUsers();
    } catch (err: any) {
      triggerNotice(err.message || 'Error deleting account', 'error');
    }
  };

  // Handle Change Password
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currPassword || !nextPassword) return;
    if (nextPassword.length < 6) {
      setPwMsg({ type: 'error', text: 'New passphrase must be at least 6 characters.' });
      return;
    }

    try {
      setPwMsg(null);
      await api.changePassword(currPassword, nextPassword);
      setPwMsg({ type: 'success', text: 'Passphrase changed successfully. Remember your new credentials.' });
      setCurrPassword('');
      setNextPassword('');
    } catch (err: any) {
      setPwMsg({ type: 'error', text: err.message || 'Passphrase change failed.' });
    }
  };

  // Handle Admin Password Reset for another staff account
  const handleResetUserPassword = async (userId: string, username: string) => {
    if (resetPasswordValue.length < 6) {
      triggerNotice('New passphrase must be at least 6 characters.', 'error');
      return;
    }
    try {
      await api.resetUserPassword(userId, resetPasswordValue);
      triggerNotice(`Passphrase reset for "${username}".`);
      setResetTarget(null);
      setResetPasswordValue('');
    } catch (err: any) {
      triggerNotice(err.message || 'Failed to reset passphrase', 'error');
    }
  };

  const breakingCount = articles.filter((a) => a.isBreaking).length;
  const activeAdCount = ads.filter((a) => a.active).length;

  const navItems: { id: TabId; label: string; short: string; icon: React.ElementType; count?: number }[] = [
    { id: 'overview', label: 'Newsroom Overview', short: 'Overview', icon: LayoutDashboard },
    { id: 'articles', label: 'Articles Desk', short: 'Articles', icon: PenTool, count: articles.length },
    { id: 'ads', label: 'Ad Operations', short: 'Ads', icon: Megaphone, count: ads.length },
    { id: 'live', label: 'Live Wire Desk', short: 'Wire', icon: Radio, count: liveUpdates.length },
    { id: 'staff', label: 'Staff Directory', short: 'Staff', icon: Users, count: staff.length },
    { id: 'security', label: 'Security & Accounts', short: 'Security', icon: Shield, count: canManageAds ? usersList.length : undefined },
  ];

  const activeNav = navItems.find((n) => n.id === activeTab);

  const kpis = [
    { label: 'Published Stories', value: articles.length, icon: Newspaper, tab: 'articles' as TabId, accent: 'text-wapo-blue' },
    { label: 'Breaking / Lead', value: breakingCount, icon: Flame, tab: 'articles' as TabId, accent: 'text-red-600' },
    { label: 'Wire Dispatches', value: liveUpdates.length, icon: Activity, tab: 'live' as TabId, accent: 'text-emerald-600' },
    { label: 'Active Campaigns', value: activeAdCount, icon: TrendingUp, tab: 'ads' as TabId, accent: 'text-amber-600' },
    { label: 'Newsroom Staff', value: staff.length, icon: Users, tab: 'staff' as TabId, accent: 'text-wapo-blue' },
    { label: 'Login Accounts', value: canManageAds ? usersList.length : '—', icon: Shield, tab: 'security' as TabId, accent: 'text-neutral-500' },
  ];

  const quickActions = [
    { label: 'Draft Story', tab: 'articles' as TabId, icon: PenTool },
    { label: 'New Campaign', tab: 'ads' as TabId, icon: Megaphone },
    { label: 'Broadcast Flash', tab: 'live' as TabId, icon: Radio },
    { label: 'Accredit Journalist', tab: 'staff' as TabId, icon: Users },
  ];

  return (
    <div className="fixed inset-0 z-50 flex bg-wapo-cream dark:bg-neutral-950 animate-fadeIn">
      {/* ==================== Sidebar (desktop) ==================== */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900">
        <div className="h-16 shrink-0 px-5 flex items-center space-x-3 border-b border-neutral-200 dark:border-neutral-800">
          <div className="w-9 h-9 rounded-sm bg-wapo-blue flex items-center justify-center font-bold text-sm text-white">
            ARN
          </div>
          <div className="leading-tight">
            <div className="font-headline font-bold text-sm text-neutral-900 dark:text-white">Newsroom Console</div>
            <div className="text-[10px] uppercase tracking-widest text-neutral-400">{currentUser.role} access</div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-sm text-sm transition-colors ${
                  active
                    ? 'bg-wapo-blue text-white font-bold'
                    : 'text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="flex-1 text-left">{item.label}</span>
                {typeof item.count === 'number' && (
                  <span
                    className={`text-[10px] font-mono px-1.5 py-0.5 rounded-sm ${
                      active ? 'bg-white/20 text-white' : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-500 dark:text-neutral-400'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-neutral-200 dark:border-neutral-800 text-[10px] font-mono text-neutral-400 space-y-1">
          <div>ARN Editorial Systems v2.0</div>
          <div>Wire sync · 05:00 UTC daily</div>
        </div>
      </aside>

      {/* ==================== Main ==================== */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top command bar */}
        <header className="h-16 shrink-0 px-4 sm:px-6 flex items-center justify-between gap-3 border-b border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900">
          <div className="flex items-center space-x-3 min-w-0">
            <div className="lg:hidden w-8 h-8 rounded-sm bg-wapo-blue flex items-center justify-center font-bold text-xs text-white">
              ARN
            </div>
            <div className="min-w-0">
              <h2 className="font-headline font-bold text-base sm:text-lg text-neutral-900 dark:text-white truncate">
                {activeNav?.label}
              </h2>
              <p className="hidden sm:block text-[11px] text-neutral-500 dark:text-neutral-400 truncate">
                Editorial control · Live telemetry · Commercial inventory · Staff accreditation
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2 sm:space-x-3 shrink-0">
            <span className="hidden sm:inline-flex bg-wapo-blue/10 dark:bg-wapo-blue/20 text-wapo-blue dark:text-wapo-blueLight text-[10px] uppercase font-bold px-2 py-1 rounded-sm border border-wapo-blue/30">
              {currentUser.role}
            </span>
            <div className="hidden md:flex items-center space-x-2 bg-neutral-100 dark:bg-neutral-800 px-3 py-1.5 rounded-sm text-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="font-bold text-neutral-800 dark:text-neutral-200">{currentUser.name}</span>
              <span className="text-neutral-400 text-[10px] font-mono">({currentUser.username})</span>
            </div>
            <button
              onClick={() => {
                onLogout();
                onClose();
              }}
              className="flex items-center space-x-1.5 border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 px-2.5 py-1.5 rounded-sm text-xs text-neutral-600 dark:text-neutral-300 transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-sm text-neutral-500 hover:text-neutral-900 hover:bg-neutral-200 dark:text-neutral-400 dark:hover:text-white dark:hover:bg-neutral-800 transition-colors"
              title="Close console"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Mobile nav strip */}
        <nav className="lg:hidden shrink-0 flex overflow-x-auto border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 px-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center space-x-1.5 px-3 py-3 text-xs font-bold uppercase tracking-wider whitespace-nowrap border-b-2 transition-colors ${
                  active
                    ? 'border-wapo-blue text-wapo-blue'
                    : 'border-transparent text-neutral-500 dark:text-neutral-400'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.short}</span>
              </button>
            );
          })}
        </nav>

        {/* Global status notice */}
        {statusNotice && (
          <div
            className={`shrink-0 px-4 sm:px-6 py-2.5 text-xs font-mono font-bold flex items-center justify-between ${
              statusNotice.type === 'success' ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'
            }`}
          >
            <span>{statusNotice.text}</span>
            <button onClick={() => setStatusNotice(null)} className="opacity-70 hover:opacity-100 font-bold ml-2">
              ✕
            </button>
          </div>
        )}

        {/* Scrollable workspace */}
        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-8">

            {/* ==================== OVERVIEW ==================== */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <h3 className="font-headline font-bold text-2xl text-neutral-900 dark:text-white">
                      Good day, {currentUser.name.split(' ')[0]}
                    </h3>
                    <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
                      Here is the current state of the Air Real News editorial operation.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {quickActions.map((qa) => {
                      const Icon = qa.icon;
                      return (
                        <button
                          key={qa.label}
                          onClick={() => setActiveTab(qa.tab)}
                          className="flex items-center space-x-1.5 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:border-wapo-blue hover:text-wapo-blue px-3 py-2 rounded-sm text-xs font-bold text-neutral-700 dark:text-neutral-200 transition-colors"
                        >
                          <Icon className="w-3.5 h-3.5" />
                          <span>{qa.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* KPI grid */}
                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
                  {kpis.map((kpi) => {
                    const Icon = kpi.icon;
                    return (
                      <button
                        key={kpi.label}
                        onClick={() => setActiveTab(kpi.tab)}
                        className={`${cardPad} text-left hover:border-wapo-blue transition-colors group`}
                      >
                        <div className="flex items-center justify-between">
                          <Icon className={`w-4 h-4 ${kpi.accent}`} />
                          <ChevronRight className="w-3.5 h-3.5 text-neutral-300 dark:text-neutral-600 group-hover:text-wapo-blue transition-colors" />
                        </div>
                        <div className="mt-3 font-headline font-bold text-2xl text-neutral-900 dark:text-white">
                          {kpi.value}
                        </div>
                        <div className="text-[10px] uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mt-0.5">
                          {kpi.label}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Activity columns */}
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                  <section className={cardCls}>
                    <div className="px-5 py-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
                      <h4 className={deskHeading}>
                        <Newspaper className="w-4 h-4 text-wapo-blue" />
                        <span>Latest Published Stories</span>
                      </h4>
                      <button
                        onClick={() => setActiveTab('articles')}
                        className="text-xs font-mono text-wapo-blue hover:text-wapo-blueDark flex items-center space-x-1"
                      >
                        <span>Manage</span>
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    </div>
                    <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
                      {articles.slice(0, 6).map((art) => (
                        <div key={art.id} className="p-4 flex items-center space-x-3">
                          <img
                            src={art.imageUrl}
                            alt={art.title}
                            className="w-14 h-11 object-cover rounded-sm shrink-0 bg-neutral-200"
                          />
                          <div className="min-w-0">
                            <div className="font-bold text-sm text-neutral-900 dark:text-white truncate">{art.title}</div>
                            <div className="text-[10px] font-mono text-neutral-500 mt-0.5">
                              {art.category} · {art.author.name}
                              {art.isBreaking && <span className="text-red-500 ml-2 font-bold">[BREAKING]</span>}
                            </div>
                          </div>
                        </div>
                      ))}
                      {articles.length === 0 && (
                        <div className="p-6 text-center text-xs text-neutral-400">No stories published yet.</div>
                      )}
                    </div>
                  </section>

                  <section className={cardCls}>
                    <div className="px-5 py-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
                      <h4 className={deskHeading}>
                        <Activity className="w-4 h-4 text-emerald-600" />
                        <span>Recent Wire Dispatches</span>
                      </h4>
                      <button
                        onClick={() => setActiveTab('live')}
                        className="text-xs font-mono text-wapo-blue hover:text-wapo-blueDark flex items-center space-x-1"
                      >
                        <span>Manage</span>
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    </div>
                    <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
                      {liveUpdates.slice(0, 6).map((up) => (
                        <div key={up.id} className="p-4">
                          <div className="flex items-center justify-between text-[10px] font-mono text-neutral-400 mb-1">
                            <span className="text-wapo-blue font-bold">{up.timestamp}</span>
                            <span>{up.category} · {up.author}</span>
                          </div>
                          <div className="font-bold text-sm text-neutral-900 dark:text-white truncate">{up.title}</div>
                        </div>
                      ))}
                      {liveUpdates.length === 0 && (
                        <div className="p-6 text-center text-xs text-neutral-400">No wire dispatches yet.</div>
                      )}
                    </div>
                  </section>
                </div>
              </div>
            )}

            {/* ==================== ARTICLES DESK ==================== */}
            {activeTab === 'articles' && (
              <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
                <section className={`${cardPad} xl:col-span-3`}>
                  <h4 className={`${deskHeading} mb-5`}>
                    <PenTool className="w-4 h-4 text-wapo-blue" />
                    <span>Draft &amp; Publish Article</span>
                  </h4>

                  <form onSubmit={handleCreateArticle} className="space-y-4">
                    <div>
                      <label className={labelCls}>Article Headline *</label>
                      <input
                        type="text"
                        value={artTitle}
                        onChange={(e) => setArtTitle(e.target.value)}
                        placeholder="e.g. NATO Scrambles Eurofighters as Unidentified Telemetry Crosses Baltic Corridor"
                        required
                        className={inputCls}
                      />
                    </div>

                    <div>
                      <label className={labelCls}>Subhead / Strategic Summary</label>
                      <input
                        type="text"
                        value={artSubtitle}
                        onChange={(e) => setArtSubtitle(e.target.value)}
                        placeholder="e.g. Civil corridors rerouted through Warsaw Sector as transponders drop off automated radar."
                        className={inputCls}
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className={labelCls}>Editorial Beat</label>
                        <select
                          value={artCategory}
                          onChange={(e) => setArtCategory(e.target.value as any)}
                          className={inputCls}
                        >
                          <option value="National">National</option>
                          <option value="Air & Aerospace">Air & Aerospace</option>
                          <option value="Defense & Security">Defense & Security</option>
                          <option value="World">World</option>
                          <option value="Geopolitics">Geopolitics</option>
                          <option value="Economy">Economy</option>
                          <option value="Climate & Tech">Climate & Tech</option>
                          <option value="Analysis">Analysis</option>
                          <option value="Investigation">Investigation</option>
                        </select>
                      </div>
                      <div>
                        <label className={labelCls}>Accredited Author Byline</label>
                        <select
                          value={artAuthorId}
                          onChange={(e) => setArtAuthorId(e.target.value)}
                          className={inputCls}
                        >
                          {staff.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.name} ({s.role})
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className={labelCls}>Featured Imagery (URL)</label>
                        <input
                          type="url"
                          value={artImageUrl}
                          onChange={(e) => setArtImageUrl(e.target.value)}
                          required
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Image Caption &amp; Attribution</label>
                        <input
                          type="text"
                          value={artCaption}
                          onChange={(e) => setArtCaption(e.target.value)}
                          placeholder="e.g. Eurofighter Typhoon patrolling Baltic airspace / Reuters Pool"
                          className={inputCls}
                        />
                      </div>
                    </div>

                    <div>
                      <label className={labelCls}>Key Takeaway / Verification Bullet</label>
                      <input
                        type="text"
                        value={artKeyTakeaway}
                        onChange={(e) => setArtKeyTakeaway(e.target.value)}
                        placeholder="e.g. Polish Civil Aviation Authority confirms reroutes for 14 civilian corridors."
                        className={inputCls}
                      />
                    </div>

                    <div>
                      <label className={labelCls}>Full Article Body (Separate paragraphs with a blank line) *</label>
                      <textarea
                        rows={6}
                        value={artContent}
                        onChange={(e) => setArtContent(e.target.value)}
                        placeholder="Write a comprehensive investigative dispatch..."
                        required
                        className={inputCls}
                      />
                    </div>

                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={artIsBreaking}
                        onChange={(e) => setArtIsBreaking(e.target.checked)}
                        className="rounded-sm text-wapo-blue focus:ring-wapo-blue w-4 h-4"
                      />
                      <span className="font-bold text-red-600 text-xs">
                        Designate as BREAKING NEWS &amp; Lead Story Banner
                      </span>
                    </label>

                    <button type="submit" className={primaryBtn}>
                      <PenTool className="w-4 h-4" />
                      <span>Publish Story</span>
                    </button>
                  </form>
                </section>

                <section className={`${cardCls} xl:col-span-2`}>
                  <div className="px-5 py-4 border-b border-neutral-200 dark:border-neutral-800">
                    <h4 className={deskHeading}>
                      <Newspaper className="w-4 h-4 text-wapo-blue" />
                      <span>Story Archive ({articles.length})</span>
                    </h4>
                  </div>
                  <div className="max-h-[70vh] overflow-y-auto divide-y divide-neutral-100 dark:divide-neutral-800">
                    {articles.map((art) => (
                      <div key={art.id} className="p-4 flex items-start justify-between gap-3">
                        <div className="flex items-start space-x-3 overflow-hidden">
                          <img
                            src={art.imageUrl}
                            alt={art.title}
                            className="w-12 h-10 object-cover rounded-sm shrink-0 bg-neutral-200"
                          />
                          <div className="min-w-0">
                            <div className="font-bold text-xs text-neutral-900 dark:text-white line-clamp-2">{art.title}</div>
                            <div className="text-[10px] text-neutral-500 font-mono mt-1">
                              {art.category} · {art.author.name}
                              {art.isBreaking && <span className="text-red-500 ml-2 font-bold">[BREAKING]</span>}
                              {art.isLead && <span className="text-wapo-blue ml-2 font-bold">[LEAD]</span>}
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={() => onDeleteArticle(art.id)}
                          className="p-1.5 text-neutral-400 hover:text-red-600 transition-colors shrink-0"
                          title="Delete article"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                    {articles.length === 0 && (
                      <div className="p-6 text-center text-xs text-neutral-400">No stories in the archive yet.</div>
                    )}
                  </div>
                </section>
              </div>
            )}

            {/* ==================== AD OPERATIONS ==================== */}
            {activeTab === 'ads' && (
              <div className="space-y-6">
                {!canManageAds && (
                  <div className="p-3.5 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-sm text-amber-700 dark:text-amber-300 text-xs flex items-center space-x-2">
                    <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                    <span>
                      Your role ({currentUser.role.toUpperCase()}) has read-only access to commercial inventory. Managing Editor or CEO credentials are required to deploy campaigns.
                    </span>
                  </div>
                )}

                <div className={`grid grid-cols-1 ${canManageAds ? 'xl:grid-cols-5' : ''} gap-6`}>
                  {canManageAds && (
                    <section className={`${cardPad} xl:col-span-3`}>
                      <h4 className={`${deskHeading} mb-5`}>
                        <Megaphone className="w-4 h-4 text-wapo-blue" />
                        <span>Create &amp; Schedule Sponsorship</span>
                      </h4>

                      <form onSubmit={handleCreateAd} className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className={labelCls}>Client / Sponsor Name *</label>
                            <input
                              type="text"
                              value={adClient}
                              onChange={(e) => setAdClient(e.target.value)}
                              placeholder="e.g. Rolls-Royce Aerospace"
                              required
                              className={inputCls}
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Placement Position</label>
                            <select
                              value={adPlacement}
                              onChange={(e) => setAdPlacement(e.target.value as any)}
                              className={inputCls}
                            >
                              <option value="top-billboard">Top Billboard (Above Fold)</option>
                              <option value="sidebar">Sidebar Spotlight (Investigations)</option>
                              <option value="in-feed">In-Feed Native Story</option>
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className={labelCls}>Campaign Headline *</label>
                          <input
                            type="text"
                            value={adTitle}
                            onChange={(e) => setAdTitle(e.target.value)}
                            placeholder="e.g. Sustainable Aviation Fuel Solutions: Powering the Transatlantic Future"
                            required
                            className={inputCls}
                          />
                        </div>

                        <div>
                          <label className={labelCls}>Tagline / Value Proposition</label>
                          <input
                            type="text"
                            value={adTagline}
                            onChange={(e) => setAdTagline(e.target.value)}
                            placeholder="e.g. Explore our Next-Gen Turbofan Technologies delivering 25% lower lifecycle emissions."
                            className={inputCls}
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className={labelCls}>Target Destination URL</label>
                            <input
                              type="url"
                              value={adTargetUrl}
                              onChange={(e) => setAdTargetUrl(e.target.value)}
                              required
                              className={inputCls}
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Banner Image URL</label>
                            <input
                              type="url"
                              value={adImageUrl}
                              onChange={(e) => setAdImageUrl(e.target.value)}
                              required
                              className={inputCls}
                            />
                          </div>
                        </div>

                        <div>
                          <label className={labelCls}>Badge Text</label>
                          <input
                            type="text"
                            value={adBadge}
                            onChange={(e) => setAdBadge(e.target.value)}
                            className={inputCls}
                          />
                        </div>

                        <button type="submit" className={primaryBtn}>
                          <Megaphone className="w-4 h-4" />
                          <span>Deploy Campaign</span>
                        </button>
                      </form>
                    </section>
                  )}

                  <section className={`${cardCls} ${canManageAds ? 'xl:col-span-2' : ''}`}>
                    <div className="px-5 py-4 border-b border-neutral-200 dark:border-neutral-800">
                      <h4 className={deskHeading}>
                        <TrendingUp className="w-4 h-4 text-wapo-blue" />
                        <span>Inventory &amp; Metrics ({ads.length})</span>
                      </h4>
                    </div>
                    <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
                      {ads.map((ad) => {
                        const ctr = ad.impressions > 0 ? ((ad.clicks / ad.impressions) * 100).toFixed(2) : '0.00';
                        return (
                          <div key={ad.id} className="p-4">
                            <div className="flex items-start space-x-3">
                              <img
                                src={ad.imageUrl}
                                alt={ad.title}
                                className="w-16 h-12 object-cover rounded-sm shrink-0 bg-neutral-200"
                              />
                              <div className="min-w-0 flex-1">
                                <div className="font-bold text-sm text-neutral-900 dark:text-white line-clamp-2">{ad.title}</div>
                                <div className="text-[11px] text-neutral-500 font-mono mt-1">
                                  Sponsor: <span className="text-wapo-blue font-bold">{ad.clientName}</span> · {ad.placement}
                                </div>
                                <div className="flex items-center gap-3 text-[10px] text-neutral-400 font-mono mt-1.5">
                                  <span>Impr <strong className="text-neutral-700 dark:text-neutral-200">{ad.impressions}</strong></span>
                                  <span>Clicks <strong className="text-neutral-700 dark:text-neutral-200">{ad.clicks}</strong></span>
                                  <span>CTR <strong className="text-emerald-500">{ctr}%</strong></span>
                                </div>
                              </div>
                            </div>

                            {canManageAds && (
                              <div className="flex items-center justify-end space-x-2 mt-3">
                                <button
                                  onClick={() => onToggleAd(ad.id)}
                                  className={`px-3 py-1 rounded-sm font-bold font-mono text-[10px] uppercase transition-colors ${
                                    ad.active
                                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                      : 'bg-neutral-200 text-neutral-700 dark:bg-neutral-700 dark:text-neutral-300'
                                  }`}
                                >
                                  {ad.active ? 'Active' : 'Paused'}
                                </button>
                                <button
                                  onClick={() => onDeleteAd(ad.id)}
                                  className="p-1.5 text-neutral-400 hover:text-red-600 transition-colors"
                                  title="Delete campaign"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                      {ads.length === 0 && (
                        <div className="p-6 text-center text-xs text-neutral-400">No commercial campaigns yet.</div>
                      )}
                    </div>
                  </section>
                </div>
              </div>
            )}

            {/* ==================== LIVE WIRE DESK ==================== */}
            {activeTab === 'live' && (
              <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
                <section className={`${cardPad} xl:col-span-3`}>
                  <h4 className={`${deskHeading} mb-5`}>
                    <Radio className="w-4 h-4 text-wapo-blue" />
                    <span>Broadcast Real-Time Wire Flash</span>
                  </h4>

                  <form onSubmit={handleCreateWire} className="space-y-4">
                    <div>
                      <label className={labelCls}>Flash Dispatch Title *</label>
                      <input
                        type="text"
                        value={wireTitle}
                        onChange={(e) => setWireTitle(e.target.value)}
                        placeholder="e.g. Heathrow Runway 27L Temporarily Suspends Operations for Runway Inspection"
                        required
                        className={inputCls}
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className={labelCls}>Category Beat</label>
                        <input
                          type="text"
                          value={wireCategory}
                          onChange={(e) => setWireCategory(e.target.value)}
                          placeholder="e.g. Airspace Alert, Defense, Airport Ops"
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Dispatched By</label>
                        <input
                          type="text"
                          value={wireAuthor}
                          onChange={(e) => setWireAuthor(e.target.value)}
                          className={inputCls}
                        />
                      </div>
                    </div>

                    <div>
                      <label className={labelCls}>Dispatch Telemetry &amp; Description *</label>
                      <textarea
                        rows={4}
                        value={wireContent}
                        onChange={(e) => setWireContent(e.target.value)}
                        placeholder="Full details of the real-time development..."
                        required
                        className={inputCls}
                      />
                    </div>

                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={wireIsFlash}
                        onChange={(e) => setWireIsFlash(e.target.checked)}
                        className="rounded-sm text-wapo-blue focus:ring-wapo-blue w-4 h-4"
                      />
                      <span className="font-bold text-red-600 text-xs">
                        Mark as Urgent Red Flash (pushes to top of live wire feed)
                      </span>
                    </label>

                    <button type="submit" className={primaryBtn}>
                      <Radio className="w-4 h-4" />
                      <span>Broadcast Wire Flash</span>
                    </button>
                  </form>
                </section>

                <section className={`${cardCls} xl:col-span-2`}>
                  <div className="px-5 py-4 border-b border-neutral-200 dark:border-neutral-800">
                    <h4 className={deskHeading}>
                      <Activity className="w-4 h-4 text-emerald-600" />
                      <span>Recent Dispatches ({liveUpdates.length})</span>
                    </h4>
                  </div>
                  <div className="max-h-[70vh] overflow-y-auto divide-y divide-neutral-100 dark:divide-neutral-800">
                    {liveUpdates.slice(0, 20).map((up) => (
                      <div key={up.id} className="p-4">
                        <div className="flex items-center justify-between text-[10px] font-mono text-neutral-400 mb-1">
                          <span className="text-wapo-blue font-bold">{up.timestamp}</span>
                          <span>{up.category} · {up.author}</span>
                        </div>
                        <div className="font-bold text-sm text-neutral-900 dark:text-white">{up.title}</div>
                        <p className="text-neutral-600 dark:text-neutral-300 text-xs mt-1 line-clamp-2">{up.content}</p>
                      </div>
                    ))}
                    {liveUpdates.length === 0 && (
                      <div className="p-6 text-center text-xs text-neutral-400">No wire dispatches yet.</div>
                    )}
                  </div>
                </section>
              </div>
            )}

            {/* ==================== STAFF DIRECTORY ==================== */}
            {activeTab === 'staff' && (
              <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
                {canManageAds ? (
                  <section className={`${cardPad} xl:col-span-3`}>
                    <h4 className={`${deskHeading} mb-5`}>
                      <Users className="w-4 h-4 text-wapo-blue" />
                      <span>Accredit New Staff Correspondent</span>
                    </h4>

                    <form onSubmit={handleCreateStaff} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className={labelCls}>Full Legal Journalist Name *</label>
                          <input
                            type="text"
                            value={staffName}
                            onChange={(e) => setStaffName(e.target.value)}
                            placeholder="e.g. Sarah Jenkins"
                            required
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Editorial Role &amp; Beat *</label>
                          <input
                            type="text"
                            value={staffRole}
                            onChange={(e) => setStaffRole(e.target.value)}
                            placeholder="e.g. Chief Aerospace Safety Correspondent"
                            required
                            className={inputCls}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className={labelCls}>Assigned Bureau Desk</label>
                          <select
                            value={staffBureau}
                            onChange={(e) => setStaffBureau(e.target.value)}
                            className={inputCls}
                          >
                            <option value="London (Westminster Bureau)">London (Westminster Bureau)</option>
                            <option value="Geneva (Palais des Nations)">Geneva (Palais des Nations)</option>
                            <option value="Washington, D.C. (National Press)">Washington, D.C. (National Press)</option>
                            <option value="Brussels (EU Transport Bureau)">Brussels (EU Transport Bureau)</option>
                            <option value="Singapore (Changi Hub)">Singapore (Changi Hub)</option>
                            <option value="Nairobi (East Africa Desk)">Nairobi (East Africa Desk)</option>
                          </select>
                        </div>
                        <div>
                          <label className={labelCls}>Newsroom Wire Email</label>
                          <input
                            type="email"
                            value={staffEmail}
                            onChange={(e) => setStaffEmail(e.target.value)}
                            placeholder="e.g. s.jenkins@airrealnews.org"
                            className={inputCls}
                          />
                        </div>
                      </div>

                      <div>
                        <label className={labelCls}>Professional Bio &amp; Accreditation</label>
                        <textarea
                          rows={3}
                          value={staffBio}
                          onChange={(e) => setStaffBio(e.target.value)}
                          placeholder="Summary of journalistic credentials and background..."
                          className={inputCls}
                        />
                      </div>

                      <button type="submit" className={primaryBtn}>
                        <Users className="w-4 h-4" />
                        <span>Accredit Journalist</span>
                      </button>
                    </form>
                  </section>
                ) : (
                  <div className={`${cardPad} xl:col-span-3`}>
                    <div className="p-4 bg-neutral-100 dark:bg-neutral-800/50 rounded-sm text-xs text-neutral-500">
                      Journalist accreditation is administered by the Chief Executive and Senior Editors.
                    </div>
                  </div>
                )}

                <section className={`${cardCls} xl:col-span-2`}>
                  <div className="px-5 py-4 border-b border-neutral-200 dark:border-neutral-800">
                    <h4 className={deskHeading}>
                      <Users className="w-4 h-4 text-wapo-blue" />
                      <span>Newsroom Team ({staff.length})</span>
                    </h4>
                  </div>
                  <div className="max-h-[70vh] overflow-y-auto divide-y divide-neutral-100 dark:divide-neutral-800">
                    {staff.map((member) => (
                      <div key={member.id} className="p-4 flex items-start space-x-3.5">
                        <img
                          src={member.avatar}
                          alt={member.name}
                          className="w-11 h-11 rounded-full object-cover border-2 border-wapo-blue shrink-0 bg-neutral-200"
                        />
                        <div className="min-w-0">
                          <h5 className="font-headline font-bold text-neutral-900 dark:text-white text-sm">{member.name}</h5>
                          <p className="font-bold text-wapo-blue text-[11px]">{member.role}</p>
                          <p className="text-neutral-400 text-[10px] truncate">{member.bureau} · {member.email}</p>
                          <p className="text-neutral-600 dark:text-neutral-300 text-xs mt-1 line-clamp-2">{member.bio}</p>
                        </div>
                      </div>
                    ))}
                    {staff.length === 0 && (
                      <div className="p-6 text-center text-xs text-neutral-400">No accredited staff yet.</div>
                    )}
                  </div>
                </section>
              </div>
            )}

            {/* ==================== SECURITY & ACCOUNTS ==================== */}
            {activeTab === 'security' && (
              <div className="space-y-6">
                <section className={`${cardPad} max-w-2xl`}>
                  <h4 className={`${deskHeading} mb-4`}>
                    <KeyRound className="w-4 h-4 text-wapo-blue" />
                    <span>Update Your Newsroom Passphrase</span>
                  </h4>

                  {pwMsg && (
                    <div
                      className={`p-3 rounded-sm text-xs mb-4 ${
                        pwMsg.type === 'success'
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200'
                          : 'bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border border-red-200'
                      }`}
                    >
                      {pwMsg.text}
                    </div>
                  )}

                  <form onSubmit={handleChangePassword} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>Current Passphrase</label>
                      <input
                        type="password"
                        value={currPassword}
                        onChange={(e) => setCurrPassword(e.target.value)}
                        placeholder="••••••••••••"
                        required
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>New Passphrase (min 6 chars)</label>
                      <input
                        type="password"
                        value={nextPassword}
                        onChange={(e) => setNextPassword(e.target.value)}
                        placeholder="••••••••••••"
                        required
                        className={inputCls}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <button
                        type="submit"
                        className="py-2.5 px-5 bg-wapo-blue hover:bg-wapo-blueDark text-white font-bold font-mono text-xs uppercase tracking-wider rounded-sm transition-colors"
                      >
                        Save New Passphrase
                      </button>
                    </div>
                  </form>
                </section>

                {canManageAds ? (
                  <>
                    <section className={cardPad}>
                      <h4 className={`${deskHeading} mb-4`}>
                        <UserCheck className="w-4 h-4 text-wapo-blue" />
                        <span>Provision New Staff Login Account</span>
                      </h4>

                      {userMsg && (
                        <div
                          className={`p-3 rounded-sm text-xs mb-4 ${
                            userMsg.type === 'success'
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200'
                              : 'bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border border-red-200'
                          }`}
                        >
                          {userMsg.text}
                        </div>
                      )}

                      <form onSubmit={handleCreateAccount} className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className={labelCls}>Staff Full Name *</label>
                            <input
                              type="text"
                              value={newName}
                              onChange={(e) => setNewName(e.target.value)}
                              placeholder="e.g. David Althaus"
                              required
                              className={inputCls}
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Username / Staff Handle *</label>
                            <input
                              type="text"
                              value={newUsername}
                              onChange={(e) => setNewUsername(e.target.value)}
                              placeholder="e.g. d.althaus"
                              required
                              className={`${inputCls} font-mono`}
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div>
                            <label className={labelCls}>Newsroom Email *</label>
                            <input
                              type="email"
                              value={newEmail}
                              onChange={(e) => setNewEmail(e.target.value)}
                              placeholder="e.g. d.althaus@airrealnews.org"
                              required
                              className={inputCls}
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Initial Passphrase *</label>
                            <input
                              type="password"
                              value={newPassword}
                              onChange={(e) => setNewPassword(e.target.value)}
                              placeholder="••••••••••••"
                              required
                              className={`${inputCls} font-mono`}
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Access Role</label>
                            <select
                              value={newRole}
                              onChange={(e) => setNewRole(e.target.value as any)}
                              className={inputCls}
                            >
                              <option value="journalist">Journalist (Articles &amp; Wire)</option>
                              <option value="editor">Managing Editor (Publishing, Ads, Staff)</option>
                            </select>
                          </div>
                        </div>

                        <button
                          type="submit"
                          className="py-2.5 px-6 bg-wapo-blue hover:bg-wapo-blueDark text-white font-bold font-mono text-xs uppercase tracking-wider rounded-sm transition-colors"
                        >
                          Create Newsroom Account
                        </button>
                      </form>
                    </section>

                    <section className={cardCls}>
                      <div className="px-5 py-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
                        <h4 className={deskHeading}>
                          <Shield className="w-4 h-4 text-wapo-blue" />
                          <span>Authenticated Newsroom Roster ({usersList.length})</span>
                        </h4>
                        <button
                          onClick={loadUsers}
                          className="flex items-center space-x-1 text-neutral-500 hover:text-neutral-900 dark:hover:text-white text-xs font-mono"
                        >
                          <RefreshCw className={`w-3 h-3 ${isLoadingUsers ? 'animate-spin' : ''}`} />
                          <span>Refresh</span>
                        </button>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs font-mono">
                          <thead className="bg-neutral-50 dark:bg-neutral-800/60 text-neutral-500 dark:text-neutral-300 font-bold uppercase">
                            <tr>
                              <th className="p-3">Staff Name</th>
                              <th className="p-3">Username</th>
                              <th className="p-3">Role</th>
                              <th className="p-3">Email</th>
                              <th className="p-3">Last Active</th>
                              <th className="p-3 text-right">Action</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                            {usersList.map((u) => (
                              <tr key={u.id} className="hover:bg-neutral-50 dark:hover:bg-neutral-800/40 transition-colors">
                                <td className="p-3 font-sans font-bold text-neutral-900 dark:text-white">
                                  {u.name}
                                  {u.id === currentUser.id && (
                                    <span className="ml-2 text-[10px] text-wapo-blue font-mono">(You)</span>
                                  )}
                                </td>
                                <td className="p-3 text-neutral-600 dark:text-neutral-300">{u.username}</td>
                                <td className="p-3">
                                  <span
                                    className={`px-2 py-0.5 rounded-sm text-[10px] font-bold uppercase ${
                                      u.role === 'ceo'
                                        ? 'bg-red-100 text-red-800 dark:bg-red-950/70 dark:text-red-300'
                                        : u.role === 'editor'
                                        ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-300'
                                        : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300'
                                    }`}
                                  >
                                    {u.role}
                                  </span>
                                </td>
                                <td className="p-3 text-neutral-500">{u.email}</td>
                                <td className="p-3 text-neutral-400 text-[11px]">
                                  {u.lastLogin ? new Date(u.lastLogin).toLocaleString() : 'Never'}
                                </td>
                                <td className="p-3 text-right">
                                  {resetTarget === u.id ? (
                                    <div className="flex items-center justify-end space-x-1.5">
                                      <input
                                        type="text"
                                        value={resetPasswordValue}
                                        onChange={(e) => setResetPasswordValue(e.target.value)}
                                        placeholder="New passphrase"
                                        autoFocus
                                        className="w-36 px-2 py-1 rounded-sm border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-mono text-[11px]"
                                      />
                                      <button
                                        onClick={() => handleResetUserPassword(u.id, u.username)}
                                        className="text-emerald-600 hover:text-emerald-700 p-1"
                                        title="Save new passphrase"
                                      >
                                        <CheckCircle className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        onClick={() => {
                                          setResetTarget(null);
                                          setResetPasswordValue('');
                                        }}
                                        className="text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 p-1"
                                        title="Cancel"
                                      >
                                        <X className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  ) : (
                                    <div className="flex items-center justify-end space-x-1">
                                      <button
                                        onClick={() => {
                                          setResetTarget(u.id);
                                          setResetPasswordValue('');
                                        }}
                                        className="text-wapo-blue hover:text-wapo-blueDark p-1"
                                        title="Reset this account's passphrase"
                                      >
                                        <KeyRound className="w-3.5 h-3.5" />
                                      </button>
                                      {isCeo && u.id !== currentUser.id && (
                                        <button
                                          onClick={() => handleDeleteUserAccount(u.id, u.username)}
                                          className="text-neutral-400 hover:text-red-600 p-1"
                                          title="Remove staff account"
                                        >
                                          <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                      )}
                                    </div>
                                  )}
                                </td>
                              </tr>
                            ))}
                            {usersList.length === 0 && (
                              <tr>
                                <td colSpan={6} className="p-6 text-center text-xs text-neutral-400 font-sans">
                                  {isLoadingUsers ? 'Loading roster…' : 'No login accounts found.'}
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </section>
                  </>
                ) : (
                  <div className="p-4 bg-neutral-100 dark:bg-neutral-800/50 rounded-sm text-xs text-neutral-500 max-w-2xl">
                    User accounts and newsroom team credentials are administered by the Chief Executive and Senior Editors.
                  </div>
                )}
              </div>
            )}

          </div>
        </main>
      </div>
    </div>
  );
};
