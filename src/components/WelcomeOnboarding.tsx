import React, { useEffect, useState } from 'react';
import { getDeskmatById } from '../data/deskmats';
import { WELCOME_I18N } from '../data/i18n';
import { soundEngine } from '../engine/audio';
import { useVisualViewportHeight } from '../hooks/useMobileTypingInput';
import {
  CloudUserSession,
  signInWithEmail,
  signUpWithEmail,
} from '../services/cloudSave';
import { ArenaBackgroundId, Language, PlayerProfile } from '../types/game';
import { DeskmatArtOverlay } from './DeskmatArtOverlay';
import { TypaholicLogoPixel } from './BrandAndVfxAssets';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Cloud,
  HardDrive,
  Keyboard,
  KeyRound,
  Play,
  Shield,
  Smartphone,
  Sparkles,
  Swords,
  UserCheck,
  Wifi,
  Zap,
} from 'lucide-react';

interface WelcomeOnboardingProps {
  lang: Language;
  profile: PlayerProfile;
  backgroundId?: ArenaBackgroundId;
  cloudSession: CloudUserSession | null;
  pendingRoomCode?: string | null;
  onChangeLang: (lang: Language) => void;
  onCloudAuthComplete: (
    nextSession: CloudUserSession | null,
    mergedProfile?: PlayerProfile
  ) => void;
  onFinishToTutorial: () => void;
  onFinishToMenu: () => void;
  onJoinPendingRoom?: () => void;
}

type WelcomeStep = 1 | 2 | 3 | 4;

export const WelcomeOnboarding: React.FC<WelcomeOnboardingProps> = ({
  lang,
  profile,
  backgroundId = 'polos_hitam',
  cloudSession,
  pendingRoomCode = null,
  onChangeLang,
  onCloudAuthComplete,
  onFinishToTutorial,
  onFinishToMenu,
  onJoinPendingRoom,
}) => {
  useVisualViewportHeight();
  const [step, setStep] = useState<WelcomeStep>(1);
  const [authTab, setAuthTab] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authMessage, setAuthMessage] = useState<{
    tone: 'ok' | 'info' | 'err';
    text: string;
  } | null>(null);

  const t = WELCOME_I18N[lang];
  const activeDeskmat = getDeskmatById(backgroundId);

  // Keyboard navigation when not typing inside email/password inputs
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const activeTag = document.activeElement?.tagName?.toLowerCase();
      if (activeTag === 'input' || activeTag === 'textarea') return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === 'ArrowRight' && step < 4) {
        e.preventDefault();
        soundEngine.playKeystroke(2);
        setStep((s) => Math.min(4, s + 1) as WelcomeStep);
      } else if (e.key === 'ArrowLeft' && step > 1) {
        e.preventDefault();
        soundEngine.playKeystroke(1);
        setStep((s) => Math.max(1, s - 1) as WelcomeStep);
      } else if (step === 4 && e.key === '1') {
        e.preventDefault();
        soundEngine.playKeystroke(3);
        onFinishToTutorial();
      } else if (step === 4 && (e.key === '2' || e.key === 'Enter')) {
        e.preventDefault();
        soundEngine.playKeystroke(3);
        onFinishToMenu();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        soundEngine.playKeystroke(0);
        onFinishToMenu();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onFinishToMenu, onFinishToTutorial, step]);

  const handleCloudSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (authLoading) return;
    setAuthLoading(true);
    setAuthMessage(null);
    soundEngine.unlock();

    const profileForSync: PlayerProfile = {
      ...profile,
      hasCompletedOnboarding: true,
    };

    const res =
      authTab === 'login'
        ? await signInWithEmail(email, password, profileForSync)
        : await signUpWithEmail(email, password, profileForSync);

    setAuthLoading(false);

    if (!res.ok) {
      soundEngine.playTypo();
      let detail = t.authErrorFallback;
      if (res.errorMessage === 'weak_password') {
        detail =
          lang === 'id'
            ? 'Kata sandi minimal 6 karakter.'
            : 'Password must be at least 6 characters.';
      } else if (res.errorMessage === 'invalid_email') {
        detail =
          lang === 'id'
            ? 'Masukkan alamat email yang valid.'
            : 'Please enter a valid email address.';
      } else if (res.errorMessage === 'email_exists') {
        detail =
          lang === 'id'
            ? 'Email sudah terdaftar. Pindah ke tab Masuk Akun.'
            : 'Email already registered. Switch to Sign In.';
      } else if (res.errorMessage === 'invalid_credentials') {
        detail =
          lang === 'id'
            ? 'Email atau kata sandi tidak cocok.'
            : 'Email or password does not match.';
      } else if (res.errorMessage) {
        detail = res.errorMessage;
      }
      setAuthMessage({ tone: 'err', text: detail });
      return;
    }

    if (res.needsEmailConfirmation) {
      soundEngine.playCashChime();
      setAuthMessage({ tone: 'info', text: t.authNeedConfirm });
      return;
    }

    if (res.session) {
      soundEngine.playParryRing();
      const completedMerged: PlayerProfile = res.mergedProfile
        ? {
            ...res.mergedProfile,
            ownerUserId: res.session.userId,
            hasCompletedOnboarding: true,
          }
        : {
            ...profile,
            ownerUserId: res.session.userId,
            hasCompletedOnboarding: true,
          };
      onCloudAuthComplete(res.session, completedMerged);
      setAuthMessage({ tone: 'ok', text: t.authSuccessSynced });
      setPassword('');
    }
  };

  return (
    <div
      className={`relative min-h-app-screen w-full ${activeDeskmat.cssClass} px-2.5 py-3 sm:px-6 sm:py-6 flex flex-col items-center justify-center overflow-x-hidden`}
    >
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="hidden lg:block">
          <DeskmatArtOverlay deskmatId={activeDeskmat.id} variant="stage" />
        </div>
        <div className="absolute inset-0 bg-[#11121F]/80 lg:bg-[#11121F]/50" />
      </div>

      <div className="relative z-10 w-full max-w-md md:max-w-[920px] pixel-panel overflow-hidden flex flex-col">
        {/* Top Header Bar: Brand, Language Switch, Always-Visible Skip & Fast Room Join */}
        <header className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#2F3454] bg-[#11121F] px-3 py-2.5 sm:px-5 sm:py-3">
          <div className="flex items-center gap-2 min-w-0">
            <TypaholicLogoPixel version={t.badge} lang={lang} />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Compact Bilingual Switch */}
            <div className="inline-flex rounded-lg border-2 border-[#0D0E17] bg-[#242740] p-0.5 font-mono-keeb text-[11px] font-bold">
              {(['id', 'en'] as Language[]).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    soundEngine.playKeystroke(1);
                    onChangeLang(l);
                  }}
                  className={`min-h-[34px] px-2.5 rounded-md cursor-pointer transition-colors ${
                    lang === l
                      ? 'bg-[#52D6DE] text-[#0D0E17]'
                      : 'text-[#9BA3C2] hover:text-[#EFEAD8]'
                  }`}
                >
                  {l.toUpperCase()}
                </button>
              ))}
            </div>

            {pendingRoomCode && onJoinPendingRoom && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.unlock();
                  soundEngine.playKeystroke(3);
                  onJoinPendingRoom();
                }}
                className="pixel-btn min-h-[38px] inline-flex items-center gap-1.5 rounded-xl bg-[#52D6DE] px-3 py-1.5 font-mono-keeb text-[11px] font-extrabold text-[#0D0E17] cursor-pointer"
              >
                <Wifi className="w-3.5 h-3.5 shrink-0" />
                <span>{t.joinInviteFast(pendingRoomCode)}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                soundEngine.unlock();
                soundEngine.playKeystroke(2);
                onFinishToMenu();
              }}
              className="pixel-btn min-h-[38px] rounded-xl bg-[#242740] px-3.5 py-1.5 font-mono-keeb text-xs font-extrabold text-[#F0B93C] hover:bg-[#2F3454] cursor-pointer"
            >
              {t.skipTop}
            </button>
          </div>
        </header>

        {pendingRoomCode && onJoinPendingRoom && (
          <div className="bg-[#122731] border-b-2 border-[#57DCE0]/60 px-4 py-2.5 sm:px-6 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2 text-xs font-mono-keeb text-[#F4EBDD]">
              <Wifi className="w-4 h-4 text-[#57DCE0] shrink-0" />
              <span>
                {lang === 'id'
                  ? `Undangan Room Duel #${pendingRoomCode} terdeteksi di tautan.`
                  : `Duel Room #${pendingRoomCode} invite detected in URL.`}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                soundEngine.unlock();
                soundEngine.playKeystroke(3);
                onJoinPendingRoom();
              }}
              className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border-2 border-[#181822] bg-[#57DCE0] px-3.5 py-1.5 font-pixel text-[10px] text-[#181822] keeb-shadow-sm hover:brightness-105 cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>{t.joinInviteFast(pendingRoomCode)}</span>
            </button>
          </div>
        )}

        {/* Step Stepper Pills */}
        <div className="bg-[#1A1C2E] border-b border-[#2F3454] px-3 py-2 sm:px-5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {([1, 2, 3, 4] as WelcomeStep[]).map((num) => {
              const active = step === num;
              const done = step > num;
              return (
                <button
                  key={num}
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    soundEngine.playKeystroke(num);
                    setStep(num);
                  }}
                  className={`min-h-[34px] rounded-lg border-2 px-2.5 py-1 font-mono-keeb text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                    active
                      ? 'border-[#0D0E17] bg-[#52D6DE] text-[#0D0E17]'
                      : done
                      ? 'border-[#78C87A]/70 bg-[#1A2D26] text-[#78C87A]'
                      : 'border-[#2F3454] bg-[#242740] text-[#9BA3C2] hover:text-[#EFEAD8]'
                  }`}
                >
                  {num}. {t.stepTitles[num - 1].split(' ')[0]}
                </button>
              );
            })}
          </div>
          <span className="font-mono-keeb text-[11px] font-bold text-[#F0B93C] tabular-nums shrink-0">
            {t.stepCounter(step, 4)}
          </span>
        </div>

        {/* Main Step Body */}
        <div className="p-3 sm:p-5 space-y-3 sm:space-y-4">
          <div className="space-y-1">
            <h1 className="font-mono-keeb font-extrabold text-sm sm:font-pixel sm:text-xl text-[#57DCE0] leading-snug">
              {t.stepTitles[step - 1]}
            </h1>
            <p className="font-sans text-[11px] sm:text-sm text-[#F4EBDD]/85 leading-relaxed">
              {t.stepSubtitles[step - 1]}
            </p>
          </div>

          {/* STEP 1: APA ITU TYPAHOLIC? */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                <div className="rounded-xl border-2 border-[#181822] bg-[#25283A] p-4 space-y-2.5 keeb-shadow-sm">
                  <div className="inline-flex items-center gap-2 font-pixel text-[11px] text-[#57DCE0]">
                    <Swords className="w-4 h-4 shrink-0" />
                    <span>{t.loopTitle}</span>
                  </div>
                  <p className="text-xs text-[#F4EBDD]/85 leading-relaxed">{t.loopDesc}</p>
                  <div className="rounded-lg border border-[#3B4059] bg-[#151823] px-3 py-2 font-mono-keeb text-[11px] flex items-center justify-between">
                    <span className="text-[#FF5559] font-extrabold">← [KABEL]</span>
                    <span className="text-[#8CCF8A] font-bold">
                      {lang === 'id' ? 'KETIK LANGSUNG!' : 'TYPE DIRECTLY!'}
                    </span>
                  </div>
                </div>

                <div className="rounded-xl border-2 border-[#181822] bg-[#25283A] p-4 space-y-2.5 keeb-shadow-sm">
                  <div className="inline-flex items-center gap-2 font-pixel text-[11px] text-[#F5C84C]">
                    <Shield className="w-4 h-4 shrink-0" />
                    <span>{t.blocksTitle}</span>
                  </div>
                  <ul className="space-y-1.5 text-xs text-[#F4EBDD]/85">
                    <li className="rounded border border-[#343850] bg-[#171A27] px-2.5 py-1.5 flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-sm bg-[#8CCF8A] shrink-0" />
                      <span>{t.blocksList[0]}</span>
                    </li>
                    <li className="rounded border border-[#57DCE0]/60 bg-[#142530] px-2.5 py-1.5 flex items-center gap-2 font-bold text-white">
                      <span className="h-2.5 w-2.5 rounded-sm bg-[#57DCE0] shrink-0" />
                      <span>{t.blocksList[1]}</span>
                    </li>
                    <li className="rounded border border-[#343850] bg-[#171A27] px-2.5 py-1.5 flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-sm bg-[#8CCF8A] shrink-0" />
                      <span>{t.blocksList[2]}</span>
                    </li>
                  </ul>
                </div>

                <div className="rounded-xl border-2 border-[#181822] bg-[#25283A] p-4 space-y-2.5 keeb-shadow-sm">
                  <div className="inline-flex items-center gap-2 font-pixel text-[11px] text-[#A98BEF]">
                    <Sparkles className="w-4 h-4 shrink-0" />
                    <span>{t.workshopTitle}</span>
                  </div>
                  <p className="text-xs text-[#F4EBDD]/85 leading-relaxed">
                    {t.workshopDesc}
                  </p>
                  <div className="grid grid-cols-4 gap-1 pt-1">
                    {['SWITCH', 'MOD', 'ACC', 'KEY'].map((tag) => (
                      <div
                        key={tag}
                        className="rounded border border-[#181822] bg-[#171925] py-1 text-center font-pixel text-[10px] text-[#F5C84C]"
                      >
                        {tag}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="rounded-xl border-2 border-[#8CCF8A]/50 bg-[#15281F] px-4 py-2.5 font-mono-keeb text-xs font-bold text-[#8CCF8A] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{t.modesBadge}</span>
              </div>
            </div>
          )}

          {/* STEP 2: PENJELASAN TOMBOL & KONTROL (PC & HP/ANDROID) */}
          {step === 2 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* PC Controls */}
              <div className="rounded-xl border-2 border-[#181822] bg-[#25283A] p-4 space-y-3 keeb-shadow-sm">
                <div className="flex items-center gap-2 font-pixel text-xs text-[#57DCE0]">
                  <Keyboard className="w-4 h-4 shrink-0" />
                  <span>{t.pcControlsTitle}</span>
                </div>
                <div className="space-y-2">
                  {t.pcRows.map((row) => (
                    <div
                      key={row.keyLabel}
                      className="rounded-lg border border-[#33384E] bg-[#161824] px-3 py-2 flex items-start gap-2.5 text-xs"
                    >
                      <span className="shrink-0 min-w-[68px] text-center rounded border border-[#181822] bg-[#2D3248] px-2 py-0.5 font-pixel text-[10px] text-[#F5C84C]">
                        {row.keyLabel}
                      </span>
                      <span className="text-[#F4EBDD]/90 leading-snug">{row.action}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Mobile / Android Controls */}
              <div className="rounded-xl border-2 border-[#181822] bg-[#25283A] p-4 space-y-3 keeb-shadow-sm flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center gap-2 font-pixel text-xs text-[#8CCF8A]">
                    <Smartphone className="w-4 h-4 shrink-0" />
                    <span>{t.mobileControlsTitle}</span>
                  </div>
                  <div className="space-y-2">
                    {t.mobileRows.map((row) => (
                      <div
                        key={row.keyLabel}
                        className="rounded-lg border border-[#33384E] bg-[#161824] px-3 py-2 flex items-start gap-2.5 text-xs"
                      >
                        <span className="shrink-0 rounded border border-[#181822] bg-[#1B3A2A] px-2 py-0.5 font-pixel text-[10px] text-[#8CCF8A]">
                          {row.keyLabel}
                        </span>
                        <span className="text-[#F4EBDD]/90 leading-snug">{row.action}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Live Touch Button Preview */}
                <div className="rounded-xl border border-[#3B405A] bg-[#141622] p-3 space-y-2">
                  <div className="rounded-lg border-2 border-[#57DCE0] bg-[#122D3A] px-3 py-2 text-center font-pixel text-[10px] text-[#57DCE0]">
                    {lang === 'id'
                      ? '⌨️ KETUK UNTUK BUKA KEYBOARD HP'
                      : '⌨️ TAP TO OPEN PHONE KEYBOARD'}
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 font-pixel text-[10px]">
                    <span className="rounded border border-[#57DCE0] bg-[#123444] py-1.5 text-center text-[#57DCE0]">
                      {lang === 'id' ? 'SERANG' : 'ATTACK'}
                    </span>
                    <span className="rounded border border-[#8CCF8A] bg-[#153826] py-1.5 text-center text-[#8CCF8A]">
                      {lang === 'id' ? 'TANGKIS' : 'PARRY'}
                    </span>
                    <span className="rounded border border-[#F5C84C] bg-[#3D2D0F] py-1.5 text-center text-[#F5C84C]">
                      {lang === 'id' ? 'JURUS [ENTER]' : 'ULT [ENTER]'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: AKUN, DAFTAR, LOGIN & KEAMANAN SAVE DATA */}
          {step === 3 && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              {/* Info Cards (Guest, Cloud, TYPA1:) */}
              <div className="lg:col-span-6 space-y-2.5">
                <div className="rounded-xl border-2 border-[#181822] bg-[#25283A] p-3.5 space-y-1">
                  <div className="flex items-center gap-2 font-pixel text-[10px] text-[#F5C84C]">
                    <HardDrive className="w-3.5 h-3.5 shrink-0" />
                    <span>{t.guestTitle}</span>
                  </div>
                  <p className="text-xs text-[#F4EBDD]/85 leading-relaxed">{t.guestDesc}</p>
                </div>

                <div className="rounded-xl border-2 border-[#57DCE0]/60 bg-[#142733] p-3.5 space-y-1">
                  <div className="flex items-center gap-2 font-pixel text-[10px] text-[#57DCE0]">
                    <Cloud className="w-3.5 h-3.5 shrink-0" />
                    <span>{t.cloudTitle}</span>
                  </div>
                  <p className="text-xs text-[#F4EBDD]/90 leading-relaxed">{t.cloudDesc}</p>
                </div>

                <div className="rounded-xl border-2 border-[#181822] bg-[#25283A] p-3.5 space-y-1">
                  <div className="flex items-center gap-2 font-pixel text-[10px] text-[#A98BEF]">
                    <KeyRound className="w-3.5 h-3.5 shrink-0" />
                    <span>{t.saveCodeTitle}</span>
                  </div>
                  <p className="text-xs text-[#F4EBDD]/85 leading-relaxed">
                    {t.saveCodeDesc}
                  </p>
                </div>
              </div>

              {/* Embedded Quick Sign In / Sign Up Form */}
              <div className="lg:col-span-6 rounded-xl border-2 border-[#181822] bg-[#161824] p-4 space-y-3.5 keeb-shadow-sm">
                {cloudSession ? (
                  <div className="space-y-3">
                    <div className="rounded-xl border-2 border-[#8CCF8A] bg-[#153425] p-3.5 space-y-1.5">
                      <div className="flex items-center gap-2 font-pixel text-[10px] text-[#8CCF8A]">
                        <UserCheck className="w-4 h-4 shrink-0" />
                        <span>{t.authConnectedAs}</span>
                      </div>
                      <div className="font-mono-keeb text-sm font-extrabold text-white break-all">
                        {cloudSession.email}
                      </div>
                    </div>
                    {authMessage && (
                      <div className="rounded-lg border border-[#8CCF8A]/70 bg-[#153425] px-3 py-2 text-xs text-[#8CCF8A] font-bold">
                        {authMessage.text}
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playKeystroke(3);
                        setStep(4);
                      }}
                      className="w-full min-h-[46px] rounded-xl border-2 border-[#181822] bg-[#8CCF8A] px-4 py-2.5 font-pixel text-xs text-[#181822] cursor-pointer"
                    >
                      {t.nextBtn}
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleCloudSubmit} className="space-y-3">
                    <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-[#2F344A] bg-[#11131D] p-1">
                      <button
                        type="button"
                        onClick={() => {
                          setAuthTab('login');
                          setAuthMessage(null);
                        }}
                        className={`min-h-[38px] rounded-lg font-pixel text-[10px] cursor-pointer ${
                          authTab === 'login'
                            ? 'bg-[#57DCE0] text-[#181822]'
                            : 'text-[#F4EBDD]/75 hover:text-white'
                        }`}
                      >
                        {t.authLoginTab}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAuthTab('signup');
                          setAuthMessage(null);
                        }}
                        className={`min-h-[38px] rounded-lg font-pixel text-[10px] cursor-pointer ${
                          authTab === 'signup'
                            ? 'bg-[#F5C84C] text-[#181822]'
                            : 'text-[#F4EBDD]/75 hover:text-white'
                        }`}
                      >
                        {t.authSignupTab}
                      </button>
                    </div>

                    <div className="space-y-2">
                      <label className="block space-y-1">
                        <span className="font-mono-keeb text-[11px] font-bold text-[#F4EBDD]/80">
                          {t.authEmailLabel}
                        </span>
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="montir@typaholic.gg"
                          className="w-full min-h-[44px] rounded-lg border-2 border-[#2D3248] bg-[#11131C] px-3 py-2 font-mono-keeb text-base sm:text-sm text-white placeholder:text-[#F4EBDD]/35 focus:border-[#57DCE0] focus:outline-none"
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="font-mono-keeb text-[11px] font-bold text-[#F4EBDD]/80">
                          {t.authPassLabel}
                        </span>
                        <input
                          type="password"
                          required
                          minLength={6}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="••••••"
                          className="w-full min-h-[44px] rounded-lg border-2 border-[#2D3248] bg-[#11131C] px-3 py-2 font-mono-keeb text-base sm:text-sm text-white placeholder:text-[#F4EBDD]/35 focus:border-[#57DCE0] focus:outline-none"
                        />
                      </label>
                    </div>

                    {authMessage && (
                      <div
                        className={`rounded-lg border px-3 py-2 text-xs font-bold ${
                          authMessage.tone === 'ok'
                            ? 'border-[#8CCF8A] bg-[#153425] text-[#8CCF8A]'
                            : authMessage.tone === 'info'
                            ? 'border-[#57DCE0] bg-[#142733] text-[#57DCE0]'
                            : 'border-[#FF5559] bg-[#361A22] text-[#FF9194]'
                        }`}
                      >
                        {authMessage.text}
                      </div>
                    )}

                    <div className="flex flex-col gap-2 pt-1">
                      <button
                        type="submit"
                        disabled={authLoading}
                        className={`w-full min-h-[46px] rounded-xl border-2 border-[#181822] px-4 py-2.5 font-pixel text-[11px] text-[#181822] keeb-shadow-sm cursor-pointer disabled:opacity-55 ${
                          authTab === 'login' ? 'bg-[#57DCE0]' : 'bg-[#F5C84C]'
                        }`}
                      >
                        {authLoading
                          ? '...'
                          : authTab === 'login'
                          ? t.authLoginBtn
                          : t.authSignupBtn}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playKeystroke(2);
                          setStep(4);
                        }}
                        className="w-full min-h-[44px] rounded-xl border-2 border-[#343952] bg-[#232638] px-4 py-2 font-mono-keeb text-xs font-extrabold text-[#F4EBDD] hover:border-[#8CCF8A] hover:text-[#8CCF8A] cursor-pointer"
                      >
                        {t.authGuestBtn}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          )}

          {/* STEP 4: SIAP BERMAIN */}
          {step === 4 && (
            <div className="space-y-4">
              <div className="rounded-xl border border-[#343850] bg-[#161824] px-4 py-3 text-xs text-[#F4EBDD]/85 leading-relaxed">
                <div className="font-pixel text-[11px] text-[#F5C84C] mb-1">
                  {t.readyTitle}
                </div>
                <p>{t.readyDesc}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    soundEngine.playKeystroke(3);
                    onFinishToTutorial();
                  }}
                  className="min-h-[88px] rounded-2xl border-[3px] border-[#181822] bg-[#8CCF8A] text-[#181822] p-4 text-left keeb-shadow hover:-translate-y-0.5 transition-transform cursor-pointer flex items-start justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="font-pixel text-xs leading-snug">{t.ctaTutorial}</div>
                    <p className="text-xs font-bold opacity-85 leading-snug">
                      {t.ctaTutorialSub}
                    </p>
                  </div>
                  <BookOpen className="w-6 h-6 shrink-0 mt-0.5" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    soundEngine.playKeystroke(2);
                    onFinishToMenu();
                  }}
                  className="min-h-[88px] rounded-2xl border-[3px] border-[#181822] bg-[#57DCE0] text-[#181822] p-4 text-left keeb-shadow hover:-translate-y-0.5 transition-transform cursor-pointer flex items-start justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="font-pixel text-xs leading-snug">{t.ctaMenu}</div>
                    <p className="text-xs font-bold opacity-85 leading-snug">
                      {t.ctaMenuSub}
                    </p>
                  </div>
                  <Play className="w-6 h-6 shrink-0 mt-0.5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer Stepper Navigation */}
        <footer className="border-t-2 border-[#2F3454] bg-[#11121F] px-3 py-2.5 sm:px-5 sm:py-3 flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={step === 1}
            onClick={() => {
              soundEngine.playKeystroke(1);
              setStep((s) => Math.max(1, s - 1) as WelcomeStep);
            }}
            className="pixel-btn min-h-[40px] inline-flex items-center gap-1.5 rounded-xl bg-[#242740] px-3.5 py-2 font-mono-keeb text-xs font-bold text-[#EFEAD8] disabled:opacity-40 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{t.prevBtn}</span>
          </button>

          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4].map((dot) => (
              <span
                key={dot}
                className={`h-2 rounded-full transition-all ${
                  step === dot ? 'w-6 bg-[#52D6DE]' : 'w-2 bg-[#2F3454]'
                }`}
              />
            ))}
          </div>

          {step < 4 ? (
            <button
              type="button"
              onClick={() => {
                soundEngine.playKeystroke(3);
                setStep((s) => Math.min(4, s + 1) as WelcomeStep);
              }}
              className="pixel-btn min-h-[40px] inline-flex items-center gap-1.5 rounded-xl bg-[#F0B93C] px-3.5 py-2 font-mono-keeb text-xs font-extrabold text-[#0D0E17] cursor-pointer"
            >
              <span>{t.nextBtn}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                soundEngine.playKeystroke(2);
                onFinishToMenu();
              }}
              className="pixel-btn min-h-[40px] inline-flex items-center gap-1.5 rounded-xl bg-[#78C87A] px-3.5 py-2 font-mono-keeb text-xs font-extrabold text-[#0D0E17] cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>{lang === 'id' ? 'Ke Menu' : 'To Menu'}</span>
            </button>
          )}
        </footer>
      </div>
    </div>
  );
};
