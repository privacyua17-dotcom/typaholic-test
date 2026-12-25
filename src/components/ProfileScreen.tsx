import React, { useEffect, useMemo, useRef, useState } from 'react';
import { KEYBOARD_CHARACTERS } from '../data/catalog';
import { getDeskmatById } from '../data/deskmats';
import {
  DEFAULT_RANK_POINTS,
  RANKED_TIERS,
  getNextRankedTier,
  getRankedTier,
  getTierProgressPct,
} from '../data/ranked';
import { getCompendiumStats, getUnlockableTitles } from '../data/titles';
import { soundEngine } from '../engine/audio';
import {
  CloudUserSession,
  isCloudSupabaseConfigured,
  signInWithEmail,
  signOutCloud,
  signUpWithEmail,
} from '../services/cloudSave';
import {
  AVATAR_BG_COLORS,
  AVATAR_CATALOG,
  AVATAR_FRAMES,
  STARTER_AVATAR_IDS,
  STARTER_FRAME_IDS,
} from '../data/avatars';
import {
  ArenaBackgroundId,
  AvatarFrameId,
  AvatarId,
  Language,
  PlayerProfile,
} from '../types/game';
import { processProfilePhotoFile } from '../utils/avatarImage';
import { anyModalOpen, isTextInputElement } from '../utils/inputGuard';
import {
  buildProfileBackupJson,
  createCleanGuestProfile,
  decodePortableSaveCode,
  encodePortableSaveCode,
  parseProfileJsonBackup,
} from '../utils/profileStorage';
import { AvatarWithFrame } from './AvatarWithFrame';
import { DeskmatArtOverlay } from './DeskmatArtOverlay';
import { WpmSparkline } from './WpmSparkline';
import { RankEmblemArt } from './assets/RankEmblemArt';
import { PixelCoinIcon, PixelTrophyIcon } from './PixelHudIcons';
import {
  ArrowLeft,
  Award,
  Camera,
  Check,
  Cloud,
  CloudOff,
  Copy,
  Download,
  Edit3,
  History,
  Lock,
  LogOut,
  RefreshCw,
  RotateCcw,
  Shield,
  Sparkles,
  Swords,
  Trash2,
  Trophy,
  Upload,
  User,
  Zap,
} from 'lucide-react';

interface ProfileScreenProps {
  lang: Language;
  profile: PlayerProfile;
  backgroundId: ArenaBackgroundId;
  cloudSession: CloudUserSession | null;
  onUpdateIdentity: (patch: {
    username?: string;
    avatarId?: AvatarId;
    avatarVariant?: AvatarId;
    avatarFrameId?: AvatarFrameId;
    avatarBgColor?: string;
    customAvatarDataUrl?: string | null;
    title?: string;
    titleId?: string;
  }) => void;
  onPurchaseAvatar?: (id: AvatarId, cost: number) => void;
  onPurchaseAvatarFrame?: (id: AvatarFrameId, cost: number) => void;
  onRestoreProfile: (restored: PlayerProfile) => void;
  onCloudSessionChange: (
    nextSession: CloudUserSession | null,
    mergedProfile?: PlayerProfile
  ) => void;
  onManualCloudSync: () => Promise<boolean>;
  onOpenHistory?: () => void;
  onOpenLeaderboard?: () => void;
  onBack: () => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  lang,
  profile,
  backgroundId,
  cloudSession,
  onUpdateIdentity,
  onPurchaseAvatar,
  onPurchaseAvatarFrame,
  onRestoreProfile,
  onCloudSessionChange,
  onManualCloudSync,
  onOpenHistory,
  onOpenLeaderboard,
  onBack,
}) => {
  const [nameDraft, setNameDraft] = useState(profile.username || 'Montir Keeb');
  const [savedNotice, setSavedNotice] = useState(false);

  // Avatar Photo Studio state
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const [pendingPhotoFile, setPendingPhotoFile] = useState<File | null>(null);
  const [photoZoom, setPhotoZoom] = useState(1.0);
  const [photoOffsetX, setPhotoOffsetX] = useState(0);
  const [photoOffsetY, setPhotoOffsetY] = useState(0);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [photoBusy, setPhotoBusy] = useState(false);

  // Portable Save & Transfer state
  const [importCodeInput, setImportCodeInput] = useState('');
  const [transferToast, setTransferToast] = useState<{
    tone: 'ok' | 'err';
    text: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Cloud Account (Guest-First) state
  const [authTab, setAuthTab] = useState<'signin' | 'signup'>('signin');
  const [cloudEmail, setCloudEmail] = useState('');
  const [cloudPassword, setCloudPassword] = useState('');
  const [cloudBusy, setCloudBusy] = useState(false);
  const [cloudNotice, setCloudNotice] = useState<{
    tone: 'ok' | 'err' | 'info';
    text: string;
  } | null>(null);

  const [activeTab, setActiveTab] = useState<'profile' | 'avatar' | 'trophies' | 'account'>('profile');
  const [inspectedAvatarId, setInspectedAvatarId] = useState<AvatarId>(
    profile.avatarId || profile.avatarVariant || 'cat_cool'
  );
  const [inspectedFrameId, setInspectedFrameId] = useState<AvatarFrameId>(
    profile.avatarFrameId || 'frame_basic'
  );
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const supabaseReady = isCloudSupabaseConfigured();

  useEffect(() => {
    setNameDraft(profile.username || 'Montir Keeb');
  }, [profile.username]);

  const activeDeskmat = getDeskmatById(backgroundId);
  const rankPoints = profile.rankPoints ?? DEFAULT_RANK_POINTS;
  const currentTier = getRankedTier(rankPoints);
  const nextTier = getNextRankedTier(rankPoints);
  const tierPct = getTierProgressPct(rankPoints);

  const rankedWins = profile.rankedWins ?? 0;
  const rankedLosses = profile.rankedLosses ?? 0;
  const rankedTotal = rankedWins + rankedLosses;
  const rankedWinrate =
    rankedTotal > 0 ? Math.round((rankedWins / rankedTotal) * 100) : 0;

  const xpNeeded = Math.max(100, profile.level * 100);
  const xpPct = Math.min(100, Math.round((profile.xp / xpNeeded) * 100));

  const { discoveryPct } = getCompendiumStats(profile);

  const activeChar =
    KEYBOARD_CHARACTERS.find((c) => c.id === profile.equippedCharacter) ||
    KEYBOARD_CHARACTERS[0];

  const titles = getUnlockableTitles(profile);

  const selectedAvatar: AvatarId = profile.avatarId || profile.avatarVariant || 'cat_cool';
  const selectedFrame: AvatarFrameId = profile.avatarFrameId || 'frame_basic';
  const selectedBgColor = profile.avatarBgColor || '#1B2030';
  const unlockedAvatars = Array.from(
    new Set<AvatarId>([...STARTER_AVATAR_IDS, ...(profile.unlockedAvatars || [])])
  );
  const unlockedFrames = Array.from(
    new Set<AvatarFrameId>([...STARTER_FRAME_IDS, ...(profile.unlockedAvatarFrames || [])])
  );
  const selectedTitleId = profile.title || profile.titleId || 'montir_baru';
  const selectedTitleObj =
    titles.find((t) => t.id === selectedTitleId) || titles[0];
  const matchHistory = profile.matchHistory || [];

  useEffect(() => {
    if (!pendingPhotoFile) {
      setPhotoPreviewUrl(null);
      return;
    }
    let cancelled = false;
    setPhotoBusy(true);
    setPhotoError(null);
    void processProfilePhotoFile(pendingPhotoFile, {
      zoom: photoZoom,
      offsetX: photoOffsetX,
      offsetY: photoOffsetY,
    })
      .then((dataUrl) => {
        if (!cancelled) {
          setPhotoPreviewUrl(dataUrl);
          setPhotoBusy(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setPhotoBusy(false);
          setPhotoPreviewUrl(null);
          const msg = err instanceof Error ? err.message : '';
          setPhotoError(
            lang === 'id'
              ? msg || 'Foto gagal diproses. Gunakan PNG/JPG/WebP ≤ 8 MB.'
              : msg || 'Failed to process photo. Use PNG/JPG/WebP ≤ 8 MB.'
          );
        }
      });
    return () => {
      cancelled = true;
    };
  }, [lang, pendingPhotoFile, photoOffsetX, photoOffsetY, photoZoom]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (anyModalOpen() || isTextInputElement(document.activeElement)) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        soundEngine.playKeystroke(0);
        onBack();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onBack]);

  const showTransferFeedback = (tone: 'ok' | 'err', text: string) => {
    setTransferToast({ tone, text });
    setTimeout(() => {
      setTransferToast((cur) => (cur?.text === text ? null : cur));
    }, 3400);
  };

  const handleSaveName = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleaned = nameDraft.trim().slice(0, 18) || 'Montir Keeb';
    setNameDraft(cleaned);
    onUpdateIdentity({ username: cleaned });
    soundEngine.playCashChime();
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  const handleCopySaveCode = async () => {
    try {
      const code = encodePortableSaveCode(profile);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(code);
      } else {
        const ta = document.createElement('textarea');
        ta.value = code;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      soundEngine.playCashChime();
      showTransferFeedback(
        'ok',
        lang === 'id'
          ? 'Kode Save (TYPA1:) disalin ke clipboard!'
          : 'Save Code (TYPA1:) copied to clipboard!'
      );
    } catch {
      showTransferFeedback(
        'err',
        lang === 'id'
          ? 'Gagal menyalin ke clipboard. Gunakan tombol Unduh .json.'
          : 'Clipboard copy failed. Use Download .json instead.'
      );
    }
  };

  const handleImportSaveCode = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const res = decodePortableSaveCode(importCodeInput);
    if (!res.ok) {
      const msg =
        res.reason === 'empty'
          ? lang === 'id'
            ? 'Tempel kode save TYPA1: terlebih dahulu.'
            : 'Paste a TYPA1: save code first.'
          : res.reason === 'bad_prefix'
          ? lang === 'id'
            ? 'Format kode tidak valid — harus diawali dengan TYPA1:.'
            : 'Invalid format — save code must start with TYPA1:.'
          : lang === 'id'
          ? 'Kode save rusak atau skema profil tidak valid. Save lama tetap aman.'
          : 'Corrupt save code or invalid schema. Current save was preserved.';
      showTransferFeedback('err', msg);
      return;
    }

    onRestoreProfile(res.profile);
    setImportCodeInput('');
    soundEngine.playCashChime();
    showTransferFeedback(
      'ok',
      lang === 'id'
        ? `Profil "${res.profile.username || 'Montir Keeb'}" (Lv.${res.profile.level}) berhasil dimuat!`
        : `Profile "${res.profile.username || 'Montir Keeb'}" (Lv.${res.profile.level}) restored!`
    );
  };

  const handleDownloadJsonBackup = () => {
    try {
      const content = buildProfileBackupJson(profile);
      const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'typaholic-save.json';
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);
      soundEngine.playCashChime();
      showTransferFeedback(
        'ok',
        lang === 'id'
          ? 'File typaholic-save.json berhasil diunduh!'
          : 'typaholic-save.json backup downloaded!'
      );
    } catch {
      showTransferFeedback(
        'err',
        lang === 'id' ? 'Gagal membuat file backup.' : 'Failed to build backup file.'
      );
    }
  };

  const handleUploadJsonFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showTransferFeedback(
        'err',
        lang === 'id' ? 'Ukuran file terlalu besar (maks 2MB).' : 'Backup file too large (max 2MB).'
      );
      return;
    }
    try {
      const rawText = await file.text();
      const parsed = parseProfileJsonBackup(rawText);
      if (!parsed.ok) {
        showTransferFeedback(
          'err',
          lang === 'id'
            ? 'File .json tidak valid atau rusak. Save saat ini tidak berubah.'
            : 'Invalid or corrupt .json backup. Current save untouched.'
        );
        return;
      }
      onRestoreProfile(parsed.profile);
      soundEngine.playCashChime();
      showTransferFeedback(
        'ok',
        lang === 'id'
          ? `Backup .json dimuat (${parsed.profile.username || 'Montir Keeb'} · Lv.${parsed.profile.level})!`
          : `JSON backup loaded (${parsed.profile.username || 'Montir Keeb'} · Lv.${parsed.profile.level})!`
      );
    } catch {
      showTransferFeedback(
        'err',
        lang === 'id' ? 'Gagal membaca file .json.' : 'Could not read .json file.'
      );
    }
  };

  const formatCloudAuthError = (code?: string): string => {
    if (!code) {
      return lang === 'id' ? 'Autentikasi gagal.' : 'Authentication failed.';
    }
    if (code === 'invalid_email') {
      return lang === 'id' ? 'Masukkan alamat email yang valid.' : 'Enter a valid email address.';
    }
    if (code === 'weak_password') {
      return lang === 'id'
        ? 'Kata sandi minimal 6 karakter.'
        : 'Password must be at least 6 characters.';
    }
    if (code === 'empty_password') {
      return lang === 'id' ? 'Masukkan kata sandi.' : 'Enter your password.';
    }
    if (code === 'invalid_credentials') {
      return lang === 'id'
        ? 'Email atau kata sandi salah.'
        : 'Incorrect email or password.';
    }
    if (code === 'email_exists') {
      return lang === 'id'
        ? 'Email sudah terdaftar. Silakan tab Masuk.'
        : 'Email already registered. Please Sign In.';
    }
    return code;
  };

  const handleCloudAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cloudBusy) return;
    setCloudBusy(true);
    setCloudNotice(null);
    try {
      const result =
        authTab === 'signup'
          ? await signUpWithEmail(cloudEmail, cloudPassword, profile)
          : await signInWithEmail(cloudEmail, cloudPassword, profile);

      if (!result.ok) {
        setCloudNotice({
          tone: 'err',
          text: formatCloudAuthError(result.errorMessage),
        });
        return;
      }

      if (result.needsEmailConfirmation) {
        setCloudNotice({
          tone: 'info',
          text:
            lang === 'id'
              ? 'Cek kotak masuk emailmu untuk konfirmasi akun sebelum masuk.'
              : 'Check your email inbox to confirm your account before signing in.',
        });
        return;
      }

      if (result.session) {
        onCloudSessionChange(result.session, result.mergedProfile);
        setCloudPassword('');
        soundEngine.playCashChime();
        setCloudNotice({
          tone: 'ok',
          text:
            lang === 'id'
              ? `Terhubung sebagai ${result.session.email} — Progres Tamu & Cloud digabung!`
              : `Signed in as ${result.session.email} — Guest & Cloud saves merged!`,
        });
      }
    } finally {
      setCloudBusy(false);
    }
  };

  const handleCloudSignOut = async () => {
    setCloudBusy(true);
    try {
      await signOutCloud();
      const cleanGuest = createCleanGuestProfile(profile);
      onCloudSessionChange(null, cleanGuest);
      setCloudNotice({
        tone: 'info',
        text:
          lang === 'id'
            ? 'Keluar dari Akun Cloud. Progres lokal direset ke Tamu baru (save Cloud tetap aman).'
            : 'Signed out of Cloud Account. Local save reset to a fresh Guest profile (Cloud save stays safe).',
      });
    } finally {
      setCloudBusy(false);
    }
  };

  const handleManualSyncClick = async () => {
    if (cloudBusy) return;
    setCloudBusy(true);
    try {
      const ok = await onManualCloudSync();
      if (ok) {
        soundEngine.playCashChime();
        setCloudNotice({
          tone: 'ok',
          text:
            lang === 'id'
              ? 'Profil berhasil disinkronkan ke Cloud!'
              : 'Profile synced to Cloud!',
        });
      } else {
        setCloudNotice({
          tone: 'err',
          text:
            lang === 'id'
              ? 'Sinkronisasi Cloud tertunda — save lokal tetap aman.'
              : 'Cloud sync paused — local save remains intact.',
        });
      }
    } finally {
      setCloudBusy(false);
    }
  };

  const achievements = useMemo(() => {
    const totalWins = profile.totalWins || 0;
    const totalMatches = Math.max(totalWins, matchHistory.length);
    const bestWpm = profile.bestWpm || 0;
    const bestStage = profile.bestEndlessStage || 0;
    const bestDmg = profile.bestDuelDamage || 0;
    const parries = matchHistory.reduce((s, h) => s + (h.totalParries || 0), 0);
    const words = matchHistory.reduce((s, h) => s + (h.wordsCompleted || 0), 0);
    const bgCount = (profile.unlockedBackgrounds || []).length;
    const avCount = unlockedAvatars.length;
    const frCount = unlockedFrames.length;
    const list = [
      { id: 'first_win', title: { id: 'Kemenangan Perdana', en: 'First Victory' }, desc: { id: 'Menangkan 1 duel arena', en: 'Win 1 arena duel' }, cur: totalWins, target: 1, color: '#78C87A' },
      { id: 'win_10', title: { id: 'Veteran Meja', en: 'Bench Veteran' }, desc: { id: 'Raih 10 total kemenangan', en: 'Reach 10 total wins' }, cur: totalWins, target: 10, color: '#52D6DE' },
      { id: 'wpm_60', title: { id: 'Ritme Stabil', en: 'Steady Tempo' }, desc: { id: 'Capai rekor 60 WPM', en: 'Hit 60 peak WPM' }, cur: bestWpm, target: 60, color: '#52D6DE' },
      { id: 'wpm_90', title: { id: 'Switch Kilat', en: 'Lightning Switch' }, desc: { id: 'Capai rekor 90 WPM', en: 'Hit 90 peak WPM' }, cur: bestWpm, target: 90, color: '#F0B93C' },
      { id: 'endless_3', title: { id: 'Tahan Banting', en: 'Stage Runner' }, desc: { id: 'Capai Tahap 3 Endless', en: 'Reach Endless Stage 3' }, cur: bestStage, target: 3, color: '#78C87A' },
      { id: 'endless_6', title: { id: 'Bos Bengkel', en: 'Boss Breaker' }, desc: { id: 'Capai Tahap 6 Endless', en: 'Reach Endless Stage 6' }, cur: bestStage, target: 6, color: '#EB5358' },
      { id: 'dmg_400', title: { id: 'Hentakan Keras', en: 'Heavy Bottom-Out' }, desc: { id: 'Cetak 400 DMG dalam 1 duel', en: 'Deal 400 DMG in 1 match' }, cur: bestDmg, target: 400, color: '#EB5358' },
      { id: 'rp_600', title: { id: 'Cherry Perak', en: 'Cherry Silver' }, desc: { id: 'Capai 600 RP di Ranked', en: 'Reach 600 Ranked RP' }, cur: rankPoints, target: 600, color: '#9F7AEA' },
      { id: 'parry_10', title: { id: 'Tangkis Refleks', en: 'Parry Tactician' }, desc: { id: 'Kumpulkan 10 tangkis balik', en: 'Land 10 counter-parries' }, cur: parries, target: 10, color: '#78C87A' },
      { id: 'words_100', title: { id: 'Jari Rajin', en: 'Active Fingers' }, desc: { id: 'Selesaikan 100 kata tercatat', en: 'Clear 100 recorded words' }, cur: words, target: 100, color: '#52D6DE' },
      { id: 'collector_mat', title: { id: 'Kolektor Deskmat', en: 'Deskmat Collector' }, desc: { id: 'Miliki 4 deskmat berbeda', en: 'Own 4 different deskmats' }, cur: bgCount, target: 4, color: '#F0B93C' },
      { id: 'stylist', title: { id: 'Gaya Montir', en: 'Workshop Stylist' }, desc: { id: 'Buka 6 avatar atau bingkai', en: 'Unlock 6 avatars or frames' }, cur: avCount + frCount + (totalMatches > 0 ? 1 : 0), target: 6, color: '#9F7AEA' },
    ];
    return list;
  }, [matchHistory, profile, rankPoints, unlockedAvatars.length, unlockedFrames.length]);

  const unlockedAchCount = achievements.filter((a) => a.cur >= a.target).length;
  const inspectedAvatar = AVATAR_CATALOG.find((a) => a.id === inspectedAvatarId) || AVATAR_CATALOG[0];
  const inspectedAvatarUnlocked = unlockedAvatars.includes(inspectedAvatar.id);
  const inspectedAvatarActive = selectedAvatar === inspectedAvatar.id && !profile.customAvatarDataUrl;
  const inspectedFrame = AVATAR_FRAMES.find((f) => f.id === inspectedFrameId) || AVATAR_FRAMES[0];
  const inspectedFrameUnlocked = unlockedFrames.includes(inspectedFrame.id);
  const inspectedFrameActive = selectedFrame === inspectedFrame.id;

  const tabs: Array<{
    id: 'profile' | 'avatar' | 'trophies' | 'account';
    label: Record<Language, string>;
    icon: React.FC<{ className?: string }>;
  }> = [
    { id: 'profile', label: { id: 'Profil & Foto', en: 'Profile' }, icon: User },
    { id: 'avatar', label: { id: 'Avatar & Bingkai', en: 'Avatars' }, icon: Sparkles },
    { id: 'trophies', label: { id: 'Prestasi', en: 'Trophies' }, icon: Trophy },
    { id: 'account', label: { id: 'Akun & Save', en: 'Account' }, icon: Cloud },
  ];

  const handleResetGuestData = () => {
    const clean = createCleanGuestProfile(profile);
    onRestoreProfile(clean);
    setShowResetConfirm(false);
    soundEngine.playKeystroke(0);
    showTransferFeedback(
      'ok',
      lang === 'id'
        ? 'Data lokal direset ke profil Tamu baru.'
        : 'Local data reset to a fresh Guest profile.'
    );
  };

  return (
    <div
      className={`relative min-h-screen w-full ${activeDeskmat.cssClass} px-2.5 pt-2.5 pb-24 sm:px-6 sm:pt-5 lg:pb-8 flex flex-col items-center`}
    >
      {/* Live Equipped Deskmat Backdrop */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="hidden lg:block">
          <DeskmatArtOverlay deskmatId={activeDeskmat.id} variant="stage" />
        </div>
        <div className="absolute inset-0 bg-[#11121F]/80 lg:bg-[#11121F]/35" />
      </div>

      <div className="relative z-10 w-full max-w-[960px] space-y-2.5 sm:space-y-4">
        {/* Top Slim Nav Bar */}
        <header className="flex items-center justify-between gap-2 border-b border-[#2F3454] pb-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playKeystroke(0);
              onBack();
            }}
            className="pixel-btn inline-flex items-center gap-1.5 rounded-xl bg-[#242740] px-2.5 py-1.5 sm:px-3.5 sm:py-2 font-mono-keeb text-[11px] sm:text-xs font-bold text-[#EFEAD8] hover:bg-[#2F3454] cursor-pointer whitespace-nowrap min-h-[36px]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>
              {lang === 'id' ? 'Kembali' : 'Back'}
              <span className="hidden sm:inline"> [ESC]</span>
            </span>
          </button>

          <h1 className="font-mono-keeb font-bold text-[14px] sm:text-base text-[#EFEAD8] truncate">
            {lang === 'id' ? 'Profil Pemain' : 'Player Profile'}
          </h1>

          <div className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#0D0E17] bg-[#1A1C2E] px-2.5 py-1.5 font-mono-keeb text-xs font-extrabold text-[#F0B93C] tabular-nums shrink-0">
            <PixelCoinIcon size={14} />
            <span>{profile.keebCoins}</span>
            <span className="text-[#9BA3C2]/45">·</span>
            <span className="text-[#52D6DE]">Lv.{profile.level}</span>
          </div>
        </header>

        {/* Compact Top Identity Banner */}
        <section className="pixel-panel rounded-2xl p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="shrink-0">
              <span className="sm:hidden inline-flex">
                <AvatarWithFrame
                  avatarId={selectedAvatar}
                  customPhotoUrl={photoPreviewUrl ?? profile.customAvatarDataUrl}
                  frameId={selectedFrame}
                  bgColor={selectedBgColor}
                  rankPoints={rankPoints}
                  size={52}
                />
              </span>
              <span className="hidden sm:inline-flex">
                <AvatarWithFrame
                  avatarId={selectedAvatar}
                  customPhotoUrl={photoPreviewUrl ?? profile.customAvatarDataUrl}
                  frameId={selectedFrame}
                  bgColor={selectedBgColor}
                  rankPoints={rankPoints}
                  size={64}
                />
              </span>
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <div className="font-display text-lg sm:text-xl font-extrabold text-[#EFEAD8] leading-tight truncate">
                {profile.username || 'Montir Keeb'}
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className="inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 font-mono-keeb text-[10px] font-bold tabular-nums"
                  style={{
                    backgroundColor: currentTier.bgColor,
                    borderColor: currentTier.borderColor,
                    color: currentTier.color,
                  }}
                >
                  <RankEmblemArt tierId={currentTier.id} size={13} />
                  <span>{currentTier.shortLabelI18n[lang]} · {rankPoints} RP</span>
                </span>
                <span className="inline-flex items-center gap-1 rounded-md border border-[#F0B93C]/40 bg-[#2F2516] px-1.5 py-0.5 font-mono-keeb text-[10px] font-bold text-[#F0B93C]">
                  <Award className="w-3 h-3" />
                  <span>{selectedTitleObj.label[lang]}</span>
                </span>
              </div>
              <div className="font-mono-keeb text-[11px] text-[#9BA3C2] truncate">
                {activeChar.name} · {activeDeskmat.name[lang]}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            {onOpenHistory && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playKeystroke(2);
                  onOpenHistory();
                }}
                className="pixel-btn flex-1 sm:flex-initial min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1A2D38] px-3 py-1.5 font-mono-keeb text-[11px] font-bold text-[#52D6DE] hover:brightness-110 cursor-pointer whitespace-nowrap"
              >
                <History className="w-3.5 h-3.5" />
                <span>{lang === 'id' ? 'Riwayat & Evaluasi' : 'History & Audit'}</span>
              </button>
            )}
            {onOpenLeaderboard && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playKeystroke(3);
                  onOpenLeaderboard();
                }}
                className="pixel-btn min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#312814] px-3 py-1.5 font-mono-keeb text-[11px] font-bold text-[#F0B93C] hover:brightness-110 cursor-pointer whitespace-nowrap"
              >
                <PixelTrophyIcon size={14} />
                <span>{lang === 'id' ? 'Peringkat' : 'Rank'}</span>
              </button>
            )}
          </div>
        </section>

        {/* 4-Tab Segmented Bar */}
        <nav
          role="tablist"
          className="grid grid-cols-4 gap-1.5 rounded-xl border-2 border-[#0D0E17] bg-[#1A1C2E] p-1"
        >
          {tabs.map((tab, idx) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => {
                  soundEngine.playKeystroke(idx + 1);
                  setActiveTab(tab.id);
                }}
                className={`min-h-[42px] rounded-lg px-1.5 py-1.5 flex flex-col sm:flex-row items-center justify-center gap-1 font-mono-keeb text-[10px] sm:text-xs font-extrabold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#52D6DE] text-[#0D0E17] border border-[#0D0E17]'
                    : 'text-[#9BA3C2] hover:text-[#EFEAD8] hover:bg-[#242740]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="leading-tight text-center">{tab.label[lang]}</span>
              </button>
            );
          })}
        </nav>

        {/* TAB 1: PROFIL & FOTO */}
        {activeTab === 'profile' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4 items-start">
            <div className="lg:col-span-6 pixel-panel rounded-2xl p-3 sm:p-4 space-y-3.5">
              {/* Account Level & EXP Bar */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between font-mono-keeb text-xs tabular-nums">
                  <span className="font-bold text-[#78C87A]">LEVEL {profile.level}</span>
                  <span className="text-[#9BA3C2]">
                    {profile.xp} / {xpNeeded} EXP ({xpPct}%)
                  </span>
                </div>
                <div className="relative h-3 rounded-md border-2 border-[#0D0E17] bg-[#11121F] overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#78C87A] via-[#52D6DE] to-[#F0B93C]"
                    style={{ width: `${xpPct}%` }}
                  />
                  <div className="absolute inset-0 hp-segments pointer-events-none" />
                </div>
              </div>

              {/* Editable Username */}
              <form onSubmit={handleSaveName} className="space-y-1.5">
                <label
                  htmlFor="profile-username-input"
                  className="block font-mono-keeb text-[11px] font-bold text-[#52D6DE]"
                >
                  {lang === 'id' ? 'NAMA PEMAIN' : 'PLAYER HANDLE'}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="profile-username-input"
                    type="text"
                    maxLength={18}
                    value={nameDraft}
                    onChange={(e) => setNameDraft(e.target.value)}
                    className="flex-1 min-h-[40px] rounded-xl border-2 border-[#0D0E17] bg-[#11121F] px-3 py-2 font-mono-keeb text-sm font-bold text-[#EFEAD8] focus:outline-none focus:border-[#52D6DE]"
                  />
                  <button
                    type="submit"
                    className="pixel-btn min-h-[40px] inline-flex items-center gap-1 rounded-xl bg-[#52D6DE] px-3.5 py-2 font-mono-keeb text-xs font-extrabold text-[#0D0E17] cursor-pointer hover:brightness-105 shrink-0"
                  >
                    {savedNotice ? <Check className="w-3.5 h-3.5" /> : <Edit3 className="w-3.5 h-3.5" />}
                    <span>
                      {savedNotice
                        ? lang === 'id' ? 'Disimpan' : 'Saved'
                        : lang === 'id' ? 'Simpan' : 'Save'}
                    </span>
                  </button>
                </div>
              </form>

              {/* Profile Photo Studio */}
              <div className="rounded-xl border-2 border-[#0D0E17] bg-[#242740] p-3 space-y-2.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="font-mono-keeb text-[11px] font-bold text-[#52D6DE]">
                    {lang === 'id' ? 'FOTO PROFIL KUSTOM' : 'CUSTOM PROFILE PHOTO'}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <input
                      ref={photoInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        setPhotoZoom(1.0);
                        setPhotoOffsetX(0);
                        setPhotoOffsetY(0);
                        setPhotoError(null);
                        setPendingPhotoFile(f);
                        e.target.value = '';
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => photoInputRef.current?.click()}
                      className="min-h-[36px] inline-flex items-center gap-1.5 rounded-lg border-2 border-[#0D0E17] bg-[#142934] px-2.5 py-1 font-mono-keeb text-[11px] font-bold text-[#52D6DE] hover:brightness-110 cursor-pointer"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span>{lang === 'id' ? 'Unggah Foto' : 'Upload Photo'}</span>
                    </button>
                    {(profile.customAvatarDataUrl || pendingPhotoFile) && (
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playKeystroke(0);
                          setPendingPhotoFile(null);
                          setPhotoPreviewUrl(null);
                          setPhotoError(null);
                          onUpdateIdentity({ customAvatarDataUrl: null });
                        }}
                        className="min-h-[36px] inline-flex items-center gap-1 rounded-lg border-2 border-[#0D0E17] bg-[#36232B] px-2.5 py-1 font-mono-keeb text-[11px] font-bold text-[#EB5358] hover:brightness-110 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>{lang === 'id' ? 'Hapus' : 'Remove'}</span>
                      </button>
                    )}
                  </div>
                </div>

                {photoError && (
                  <div className="rounded-lg border border-[#EB5358]/60 bg-[#36232B] px-2.5 py-1.5 text-[11px] font-mono-keeb text-[#FF9EA0]">
                    {photoError}
                  </div>
                )}

                {pendingPhotoFile && (
                  <div className="space-y-2 border-t border-[#2F3454] pt-2">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 font-mono-keeb text-[11px] text-[#EFEAD8]/85">
                      <label className="space-y-1">
                        <div className="flex justify-between">
                          <span>Zoom</span>
                          <span className="text-[#F0B93C] tabular-nums">{photoZoom.toFixed(1)}×</span>
                        </div>
                        <input
                          type="range"
                          min={1}
                          max={2.2}
                          step={0.05}
                          value={photoZoom}
                          onChange={(e) => setPhotoZoom(Number(e.target.value))}
                          className="w-full accent-[#52D6DE]"
                        />
                      </label>
                      <label className="space-y-1">
                        <div className="flex justify-between">
                          <span>{lang === 'id' ? 'Geser X' : 'Pan X'}</span>
                          <span className="text-[#52D6DE] tabular-nums">{Math.round(photoOffsetX * 100)}%</span>
                        </div>
                        <input
                          type="range"
                          min={-1}
                          max={1}
                          step={0.05}
                          value={photoOffsetX}
                          onChange={(e) => setPhotoOffsetX(Number(e.target.value))}
                          className="w-full accent-[#52D6DE]"
                        />
                      </label>
                      <label className="space-y-1">
                        <div className="flex justify-between">
                          <span>{lang === 'id' ? 'Geser Y' : 'Pan Y'}</span>
                          <span className="text-[#52D6DE] tabular-nums">{Math.round(photoOffsetY * 100)}%</span>
                        </div>
                        <input
                          type="range"
                          min={-1}
                          max={1}
                          step={0.05}
                          value={photoOffsetY}
                          onChange={(e) => setPhotoOffsetY(Number(e.target.value))}
                          className="w-full accent-[#52D6DE]"
                        />
                      </label>
                    </div>
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setPendingPhotoFile(null);
                          setPhotoPreviewUrl(null);
                        }}
                        className="min-h-[34px] rounded-lg border border-[#2F3454] bg-[#1A1C2E] px-3 py-1 font-mono-keeb text-[11px] font-bold text-[#EFEAD8]/80 cursor-pointer"
                      >
                        {lang === 'id' ? 'Batal' : 'Cancel'}
                      </button>
                      <button
                        type="button"
                        disabled={photoBusy || !photoPreviewUrl}
                        onClick={() => {
                          if (!photoPreviewUrl) return;
                          soundEngine.playCashChime();
                          onUpdateIdentity({ customAvatarDataUrl: photoPreviewUrl });
                          setPendingPhotoFile(null);
                          setPhotoPreviewUrl(null);
                        }}
                        className="min-h-[34px] rounded-lg border-2 border-[#0D0E17] bg-[#78C87A] px-3 py-1 font-mono-keeb text-[11px] font-extrabold text-[#0D0E17] disabled:opacity-50 cursor-pointer"
                      >
                        {photoBusy ? '...' : lang === 'id' ? 'Simpan Foto' : 'Save Photo'}
                      </button>
                    </div>
                  </div>
                )}
                <p className="font-mono-keeb text-[10px] text-[#9BA3C2]">
                  {lang === 'id'
                    ? 'Otomatis dipotong 128×128 px (≤ 24 KB) agar ringan saat sinkronisasi.'
                    : 'Auto-cropped to 128×128 px (≤ 24 KB) for fast syncing.'}
                </p>
              </div>

              {/* 6 Avatar Background Swatches */}
              <div className="space-y-1.5">
                <div className="font-mono-keeb text-[11px] font-bold text-[#78C87A]">
                  {lang === 'id' ? 'WARNA LATAR AVATAR (6)' : 'AVATAR BACKDROP (6)'}
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  {AVATAR_BG_COLORS.map((sw) => {
                    const active = selectedBgColor.toUpperCase() === sw.hex.toUpperCase();
                    return (
                      <button
                        key={sw.hex}
                        type="button"
                        title={sw.label[lang]}
                        onClick={() => {
                          soundEngine.playKeystroke(1);
                          onUpdateIdentity({ avatarBgColor: sw.hex });
                        }}
                        className={`h-9 w-9 rounded-lg border-2 cursor-pointer transition-transform ${
                          active
                            ? 'border-[#F0B93C] scale-110 ring-2 ring-[#F0B93C]/50'
                            : 'border-[#0D0E17] hover:scale-105'
                        }`}
                        style={{ backgroundColor: sw.hex }}
                      />
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Unlockable Titles */}
            <div className="lg:col-span-6 pixel-panel rounded-2xl p-3 sm:p-4 space-y-2.5">
              <div className="flex items-center justify-between font-mono-keeb text-[11px] font-bold text-[#9F7AEA]">
                <span>{lang === 'id' ? 'GELAR BENGKEL' : 'WORKSHOP TITLES'}</span>
                <span className="text-[#9BA3C2]">
                  {titles.filter((t) => t.unlocked).length}/{titles.length}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {titles.map((t) => {
                  const active = selectedTitleId === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      disabled={!t.unlocked}
                      onClick={() => {
                        if (!t.unlocked) return;
                        soundEngine.playKeystroke(3);
                        onUpdateIdentity({ title: t.id, titleId: t.id });
                      }}
                      className={`min-h-[48px] rounded-xl border-2 px-3 py-2 text-left transition-colors ${
                        !t.unlocked
                          ? 'border-[#0D0E17] bg-[#151724] opacity-55 cursor-not-allowed'
                          : active
                          ? 'border-[#F0B93C] bg-[#312A1B] cursor-pointer'
                          : 'border-[#0D0E17] bg-[#242740] hover:bg-[#2F3454] cursor-pointer'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5 font-mono-keeb text-[11px] font-bold text-[#EFEAD8]">
                        <span className="leading-tight">{t.label[lang]}</span>
                        {!t.unlocked ? (
                          <Lock className="w-3 h-3 text-[#9BA3C2] shrink-0" />
                        ) : active ? (
                          <Check className="w-3.5 h-3.5 text-[#78C87A] shrink-0" />
                        ) : null}
                      </div>
                      <div className="font-mono-keeb text-[10px] text-[#9BA3C2] leading-snug mt-0.5">
                        {t.reqHint[lang]}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: AVATAR & BINGKAI */}
        {activeTab === 'avatar' && (
          <div className="space-y-3 sm:space-y-4">
            {/* 12 Avatars Grid + 1 Crisp Inspector Bar */}
            <section className="pixel-panel rounded-2xl p-3 sm:p-4 space-y-2.5">
              <div className="flex items-center justify-between font-mono-keeb text-[11px] font-bold text-[#F0B93C]">
                <span>{lang === 'id' ? 'MASKOT AVATAR (12)' : 'AVATAR MASCOTS (12)'}</span>
                <span className="text-[#9BA3C2] tabular-nums">
                  {unlockedAvatars.length}/{AVATAR_CATALOG.length}
                </span>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-1.5 sm:gap-2">
                {AVATAR_CATALOG.map((av) => {
                  const unlocked = unlockedAvatars.includes(av.id);
                  const active = selectedAvatar === av.id && !profile.customAvatarDataUrl;
                  const inspecting = inspectedAvatarId === av.id;
                  return (
                    <button
                      key={av.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playKeystroke(2);
                        setInspectedAvatarId(av.id);
                        if (unlocked) {
                          onUpdateIdentity({
                            avatarId: av.id,
                            avatarVariant: av.id,
                            customAvatarDataUrl: null,
                          });
                        }
                      }}
                      className={`rounded-xl border-2 p-2 flex flex-col items-center gap-1 cursor-pointer transition-colors ${
                        active
                          ? 'border-[#52D6DE] bg-[#1A2D38]'
                          : inspecting
                          ? 'border-[#F0B93C] bg-[#242740]'
                          : unlocked
                          ? 'border-[#0D0E17] bg-[#242740] hover:bg-[#2F3454]'
                          : 'border-[#0D0E17] bg-[#151724] opacity-80'
                      }`}
                    >
                      <div className="relative">
                        <span className="sm:hidden inline-flex">
                          <AvatarWithFrame avatarId={av.id} bgColor={selectedBgColor} frameId="frame_basic" size={28} />
                        </span>
                        <span className="hidden sm:inline-flex">
                          <AvatarWithFrame avatarId={av.id} bgColor={selectedBgColor} frameId="frame_basic" size={38} />
                        </span>
                        {!unlocked && (
                          <div className="absolute inset-0 rounded-lg bg-black/55 flex items-center justify-center">
                            <Lock className="w-3 h-3 text-[#F0B93C]" />
                          </div>
                        )}
                      </div>
                      <span className="font-mono-keeb text-[10px] font-bold text-[#EFEAD8] leading-tight text-center">
                        {av.name[lang]}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Single Crisp Avatar Inspector Bar */}
              <div className="rounded-xl border-2 border-[#0D0E17] bg-[#11121F] px-3 py-2 flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <AvatarWithFrame avatarId={inspectedAvatar.id} bgColor={selectedBgColor} frameId={selectedFrame} size={34} />
                  <div className="min-w-0">
                    <div className="font-mono-keeb text-xs font-bold text-[#EFEAD8]">
                      {inspectedAvatar.name[lang]}
                    </div>
                    <div className="font-mono-keeb text-[10px] text-[#9BA3C2]">
                      {inspectedAvatarActive
                        ? lang === 'id' ? 'Sedang dipakai' : 'Currently equipped'
                        : inspectedAvatarUnlocked
                        ? lang === 'id' ? 'Sudah terbuka' : 'Unlocked'
                        : inspectedAvatar.unlockHint[lang]}
                    </div>
                  </div>
                </div>
                {!inspectedAvatarUnlocked && (inspectedAvatar.coinCost ?? 0) > 0 && onPurchaseAvatar ? (
                  <button
                    type="button"
                    disabled={profile.keebCoins < (inspectedAvatar.coinCost ?? 0)}
                    onClick={() => {
                      const cost = inspectedAvatar.coinCost ?? 0;
                      if (profile.keebCoins < cost) return;
                      soundEngine.playCashChime();
                      onPurchaseAvatar(inspectedAvatar.id, cost);
                    }}
                    className="pixel-btn min-h-[36px] inline-flex items-center gap-1.5 rounded-xl bg-[#F0B93C] px-3 py-1.5 font-mono-keeb text-[11px] font-extrabold text-[#0D0E17] disabled:bg-[#242740] disabled:text-[#9BA3C2] cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
                  >
                    <span>{lang === 'id' ? 'Buka' : 'Unlock'}</span>
                    <PixelCoinIcon size={13} />
                    <span>{inspectedAvatar.coinCost}</span>
                  </button>
                ) : inspectedAvatarUnlocked && !inspectedAvatarActive ? (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playKeystroke(2);
                      onUpdateIdentity({
                        avatarId: inspectedAvatar.id,
                        avatarVariant: inspectedAvatar.id,
                        customAvatarDataUrl: null,
                      });
                    }}
                    className="pixel-btn min-h-[36px] rounded-xl bg-[#52D6DE] px-3 py-1.5 font-mono-keeb text-[11px] font-extrabold text-[#0D0E17] cursor-pointer whitespace-nowrap"
                  >
                    {lang === 'id' ? 'Pakai' : 'Equip'}
                  </button>
                ) : null}
              </div>
            </section>

            {/* 8 Border Frames Grid + 1 Crisp Inspector Bar */}
            <section className="pixel-panel rounded-2xl p-3 sm:p-4 space-y-2.5">
              <div className="flex items-center justify-between font-mono-keeb text-[11px] font-bold text-[#9F7AEA]">
                <span>{lang === 'id' ? 'BINGKAI AVATAR (8)' : 'AVATAR BORDERS (8)'}</span>
                <span className="text-[#9BA3C2] tabular-nums">
                  {unlockedFrames.length}/{AVATAR_FRAMES.length}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {AVATAR_FRAMES.map((fr) => {
                  const unlocked = unlockedFrames.includes(fr.id);
                  const active = selectedFrame === fr.id;
                  const inspecting = inspectedFrameId === fr.id;
                  return (
                    <button
                      key={fr.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playKeystroke(3);
                        setInspectedFrameId(fr.id);
                        if (unlocked) {
                          onUpdateIdentity({ avatarFrameId: fr.id });
                        }
                      }}
                      className={`rounded-xl border-2 p-2.5 flex flex-col items-center gap-1.5 cursor-pointer transition-colors ${
                        active
                          ? 'border-[#9F7AEA] bg-[#261E3A]'
                          : inspecting
                          ? 'border-[#F0B93C] bg-[#242740]'
                          : unlocked
                          ? 'border-[#0D0E17] bg-[#242740] hover:bg-[#2F3454]'
                          : 'border-[#0D0E17] bg-[#151724] opacity-80'
                      }`}
                    >
                      <AvatarWithFrame
                        avatarId={selectedAvatar}
                        customPhotoUrl={profile.customAvatarDataUrl}
                        frameId={fr.id}
                        bgColor={selectedBgColor}
                        rankPoints={rankPoints}
                        size={36}
                      />
                      <span className="font-mono-keeb text-[10px] font-bold text-[#EFEAD8] leading-tight text-center">
                        {fr.name[lang]}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Single Crisp Frame Inspector Bar */}
              <div className="rounded-xl border-2 border-[#0D0E17] bg-[#11121F] px-3 py-2 flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <AvatarWithFrame
                    avatarId={selectedAvatar}
                    customPhotoUrl={profile.customAvatarDataUrl}
                    frameId={inspectedFrame.id}
                    bgColor={selectedBgColor}
                    rankPoints={rankPoints}
                    size={34}
                  />
                  <div className="min-w-0">
                    <div className="font-mono-keeb text-xs font-bold text-[#EFEAD8]">
                      {inspectedFrame.name[lang]}
                    </div>
                    <div className="font-mono-keeb text-[10px] text-[#9BA3C2]">
                      {inspectedFrameActive
                        ? lang === 'id' ? 'Sedang dipakai' : 'Currently equipped'
                        : inspectedFrameUnlocked
                        ? lang === 'id' ? 'Sudah terbuka' : 'Unlocked'
                        : inspectedFrame.unlockHint[lang]}
                    </div>
                  </div>
                </div>
                {!inspectedFrameUnlocked && (inspectedFrame.coinCost ?? 0) > 0 && onPurchaseAvatarFrame ? (
                  <button
                    type="button"
                    disabled={profile.keebCoins < (inspectedFrame.coinCost ?? 0)}
                    onClick={() => {
                      const cost = inspectedFrame.coinCost ?? 0;
                      if (profile.keebCoins < cost) return;
                      soundEngine.playCashChime();
                      onPurchaseAvatarFrame(inspectedFrame.id, cost);
                    }}
                    className="pixel-btn min-h-[36px] inline-flex items-center gap-1.5 rounded-xl bg-[#F0B93C] px-3 py-1.5 font-mono-keeb text-[11px] font-extrabold text-[#0D0E17] disabled:bg-[#242740] disabled:text-[#9BA3C2] cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
                  >
                    <span>{lang === 'id' ? 'Buka' : 'Unlock'}</span>
                    <PixelCoinIcon size={13} />
                    <span>{inspectedFrame.coinCost}</span>
                  </button>
                ) : inspectedFrameUnlocked && !inspectedFrameActive ? (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playKeystroke(3);
                      onUpdateIdentity({ avatarFrameId: inspectedFrame.id });
                    }}
                    className="pixel-btn min-h-[36px] rounded-xl bg-[#9F7AEA] px-3 py-1.5 font-mono-keeb text-[11px] font-extrabold text-[#0D0E17] cursor-pointer whitespace-nowrap"
                  >
                    {lang === 'id' ? 'Pakai' : 'Equip'}
                  </button>
                ) : null}
              </div>
            </section>
          </div>
        )}

        {/* TAB 3: PRESTASI */}
        {activeTab === 'trophies' && (
          <div className="space-y-3 sm:space-y-4">
            {/* Ranked Tier Showcase */}
            <section
              className="rounded-2xl border-2 p-3 sm:p-4 space-y-3"
              style={{
                backgroundColor: currentTier.bgColor,
                borderColor: currentTier.borderColor,
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="h-[60px] w-[60px] sm:h-[76px] sm:w-[76px] rounded-xl border-2 border-[#0D0E17] bg-[#11121F]/90 flex items-center justify-center shrink-0">
                    <RankEmblemArt tierId={currentTier.id} size={46} />
                  </div>
                  <div className="space-y-0.5">
                    <div className="font-mono-keeb text-[10px] font-bold text-[#EFEAD8]/75">
                      {lang === 'id' ? 'RANKED 1V1' : 'RANKED 1V1'}
                    </div>
                    <div
                      className="font-display text-xl sm:text-2xl font-extrabold leading-none"
                      style={{ color: currentTier.color }}
                    >
                      {currentTier.label[lang]}
                    </div>
                    <div className="font-mono-keeb text-xs font-bold text-[#EFEAD8] tabular-nums">
                      {rankPoints} RP · {rankedWins}W-{rankedLosses}L
                      {rankedTotal > 0 ? ` (${rankedWinrate}%)` : ''}
                    </div>
                  </div>
                </div>
                <div className="font-mono-keeb text-[11px] font-bold text-[#EFEAD8]/85 tabular-nums">
                  {nextTier
                    ? lang === 'id'
                      ? `${nextTier.minRp - rankPoints} RP → ${nextTier.label.id}`
                      : `${nextTier.minRp - rankPoints} RP → ${nextTier.label.en}`
                    : lang === 'id'
                    ? 'Tier Puncak!'
                    : 'Apex Tier!'}
                </div>
              </div>

              <div className="relative h-2.5 rounded-md border-2 border-[#0D0E17] bg-[#11121F] overflow-hidden">
                <div
                  className="h-full transition-all duration-300"
                  style={{ width: `${tierPct}%`, backgroundColor: currentTier.color }}
                />
                <div className="absolute inset-0 hp-segments pointer-events-none" />
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                {RANKED_TIERS.map((tier) => {
                  const isMine = tier.id === currentTier.id;
                  return (
                    <div
                      key={tier.id}
                      className={`rounded-xl border-2 p-1.5 flex flex-col items-center gap-0.5 text-center ${
                        isMine ? 'ring-1 ring-[#EFEAD8] bg-[#11121F]' : 'bg-[#11121F]/70 opacity-75'
                      }`}
                      style={{ borderColor: isMine ? tier.color : '#0D0E17' }}
                    >
                      <RankEmblemArt tierId={tier.id} size={24} />
                      <div className="font-mono-keeb text-[10px] font-bold leading-tight" style={{ color: tier.color }}>
                        {tier.shortLabelI18n[lang]}
                      </div>
                      <div className="font-mono-keeb text-[10px] text-[#9BA3C2] tabular-nums">
                        {tier.minRp}+
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* 4 Key Stats + Sparkline */}
            <section className="pixel-panel rounded-2xl p-3 sm:p-4 space-y-3">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { icon: Zap, label: lang === 'id' ? 'REKOR WPM' : 'PEAK WPM', val: `${profile.bestWpm || 0}`, color: '#52D6DE' },
                  { icon: Trophy, label: 'ENDLESS', val: `${lang === 'id' ? 'Tahap' : 'Stg'} ${profile.bestEndlessStage || 0}`, color: '#F0B93C' },
                  { icon: Swords, label: 'MAX DMG', val: `${profile.bestDuelDamage || 0}`, color: '#EB5358' },
                  { icon: Sparkles, label: lang === 'id' ? 'BUKU MONTIR' : 'GUIDEBOOK', val: `${discoveryPct}%`, color: '#78C87A' },
                ].map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <div key={stat.label} className="rounded-xl border-2 border-[#0D0E17] bg-[#242740] p-2.5">
                      <div className="flex items-center gap-1 font-mono-keeb text-[10px] text-[#9BA3C2]">
                        <Icon className="w-3 h-3" style={{ color: stat.color }} />
                        <span>{stat.label}</span>
                      </div>
                      <div className="font-mono-keeb text-base font-extrabold mt-0.5 tabular-nums" style={{ color: stat.color }}>
                        {stat.val}
                      </div>
                    </div>
                  );
                })}
              </div>
              <WpmSparkline entries={matchHistory} lang={lang} height={52} />
            </section>

            {/* 12 Achievement Trophy Cards */}
            <section className="pixel-panel rounded-2xl p-3 sm:p-4 space-y-2.5">
              <div className="flex items-center justify-between font-mono-keeb text-[11px] font-bold text-[#F0B93C]">
                <span className="inline-flex items-center gap-1.5">
                  <PixelTrophyIcon size={15} />
                  <span>{lang === 'id' ? 'PRESTASI & TROFI (12)' : 'ACHIEVEMENTS (12)'}</span>
                </span>
                <span className="text-[#9BA3C2] tabular-nums">
                  {unlockedAchCount}/{achievements.length}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {achievements.map((ach) => {
                  const done = ach.cur >= ach.target;
                  const pct = Math.min(100, Math.round((ach.cur / Math.max(1, ach.target)) * 100));
                  return (
                    <div
                      key={ach.id}
                      className={`rounded-xl border-2 p-2.5 flex items-center gap-2.5 ${
                        done
                          ? 'border-[#F0B93C]/70 bg-[#2C2518]'
                          : 'border-[#0D0E17] bg-[#242740]'
                      }`}
                    >
                      <div
                        className="w-9 h-9 rounded-lg border-2 border-[#0D0E17] flex items-center justify-center shrink-0"
                        style={{ backgroundColor: done ? '#3A2E14' : '#1A1C2E' }}
                      >
                        <Trophy
                          className="w-4 h-4"
                          style={{ color: done ? '#F0B93C' : '#9BA3C2', opacity: done ? 1 : 0.45 }}
                        />
                      </div>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono-keeb text-[11px] font-bold text-[#EFEAD8] leading-tight">
                            {ach.title[lang]}
                          </span>
                          <span
                            className="font-mono-keeb text-[10px] font-bold tabular-nums shrink-0"
                            style={{ color: done ? '#78C87A' : '#9BA3C2' }}
                          >
                            {Math.min(ach.cur, ach.target)}/{ach.target}
                          </span>
                        </div>
                        <div className="font-mono-keeb text-[10px] text-[#9BA3C2] leading-tight">
                          {ach.desc[lang]}
                        </div>
                        <div className="h-1.5 rounded-full bg-[#11121F] overflow-hidden border border-[#0D0E17]">
                          <div
                            className="h-full transition-all"
                            style={{ width: `${pct}%`, backgroundColor: done ? '#78C87A' : ach.color }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* TAB 4: AKUN & SAVE */}
        {activeTab === 'account' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4 items-stretch">
            {/* Cloud Account Card */}
            <div className="pixel-panel rounded-2xl p-3 sm:p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2F3454] pb-2.5">
                <div>
                  <h2 className="font-mono-keeb text-xs font-extrabold text-[#52D6DE]">
                    {lang === 'id' ? 'AKUN CLOUD (SYNC)' : 'CLOUD ACCOUNT (SYNC)'}
                  </h2>
                  <p className="font-mono-keeb text-[11px] text-[#9BA3C2] mt-0.5">
                    {lang === 'id'
                      ? 'Masuk untuk menggabungkan & menyinkronkan save otomatis.'
                      : 'Sign in to auto-merge and sync your save across devices.'}
                  </p>
                </div>
                {cloudSession ? (
                  <span className="inline-flex items-center gap-1 rounded-md border border-[#52D6DE]/50 bg-[#152B33] px-2 py-0.5 font-mono-keeb text-[10px] font-bold text-[#52D6DE]">
                    <Cloud className="w-3 h-3" />
                    <span>{cloudSession.provider === 'supabase' ? 'CLOUD' : lang === 'id' ? 'LOKAL' : 'LOCAL'}</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-md border border-[#9F7AEA]/50 bg-[#241E38] px-2 py-0.5 font-mono-keeb text-[10px] font-bold text-[#CBB8FA]">
                    <CloudOff className="w-3 h-3" />
                    <span>{lang === 'id' ? 'TAMU' : 'GUEST'}</span>
                  </span>
                )}
              </div>

              {cloudNotice && (
                <div
                  role="status"
                  className={`rounded-xl border-2 px-3 py-2 font-mono-keeb text-xs font-bold ${
                    cloudNotice.tone === 'ok'
                      ? 'border-[#78C87A] bg-[#182B20] text-[#78C87A]'
                      : cloudNotice.tone === 'err'
                      ? 'border-[#EB5358] bg-[#361A1E] text-[#FF8C8F]'
                      : 'border-[#52D6DE]/70 bg-[#14252E] text-[#9EEFF2]'
                  }`}
                >
                  {cloudNotice.text}
                </div>
              )}

              {cloudSession ? (
                <div className="space-y-3">
                  <div className="rounded-xl border-2 border-[#0D0E17] bg-[#11121F] p-3">
                    <div className="font-mono-keeb text-[10px] text-[#9BA3C2]">
                      {lang === 'id' ? 'AKUN TERHUBUNG' : 'SIGNED IN AS'}
                    </div>
                    <div className="font-mono-keeb text-sm font-extrabold text-[#EFEAD8] truncate">
                      {cloudSession.email}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={cloudBusy}
                      onClick={handleManualSyncClick}
                      className="pixel-btn min-h-[38px] inline-flex items-center gap-1.5 rounded-xl bg-[#52D6DE] px-3.5 py-2 font-mono-keeb text-xs font-extrabold text-[#0D0E17] cursor-pointer disabled:opacity-60"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${cloudBusy ? 'animate-spin' : ''}`} />
                      <span>{lang === 'id' ? 'Sync Sekarang' : 'Sync Now'}</span>
                    </button>
                    <button
                      type="button"
                      disabled={cloudBusy}
                      onClick={handleCloudSignOut}
                      className="pixel-btn min-h-[38px] inline-flex items-center gap-1.5 rounded-xl bg-[#2D222B] px-3.5 py-2 font-mono-keeb text-xs font-bold text-[#EB5358] cursor-pointer disabled:opacity-60"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>{lang === 'id' ? 'Keluar Akun' : 'Sign Out'}</span>
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleCloudAuthSubmit} className="space-y-2.5">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setAuthTab('signin');
                        setCloudNotice(null);
                      }}
                      className={`min-h-[34px] rounded-lg border-2 px-3 py-1 font-mono-keeb text-[11px] font-bold cursor-pointer ${
                        authTab === 'signin'
                          ? 'border-[#52D6DE] bg-[#172B35] text-[#52D6DE]'
                          : 'border-[#0D0E17] bg-[#11121F] text-[#9BA3C2]'
                      }`}
                    >
                      {lang === 'id' ? 'Masuk' : 'Sign In'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthTab('signup');
                        setCloudNotice(null);
                      }}
                      className={`min-h-[34px] rounded-lg border-2 px-3 py-1 font-mono-keeb text-[11px] font-bold cursor-pointer ${
                        authTab === 'signup'
                          ? 'border-[#F0B93C] bg-[#302815] text-[#F0B93C]'
                          : 'border-[#0D0E17] bg-[#11121F] text-[#9BA3C2]'
                      }`}
                    >
                      {lang === 'id' ? 'Daftar Baru' : 'Sign Up'}
                    </button>
                    {!supabaseReady && (
                      <span className="font-mono-keeb text-[10px] text-[#9BA3C2] ml-auto">
                        {lang === 'id' ? 'Fallback lokal' : 'Local fallback'}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="email"
                      required
                      value={cloudEmail}
                      onChange={(e) => setCloudEmail(e.target.value)}
                      placeholder="email@contoh.com"
                      autoComplete="email"
                      className="min-h-[40px] rounded-xl border-2 border-[#0D0E17] bg-[#11121F] px-3 py-2 font-mono-keeb text-xs text-[#EFEAD8] placeholder:text-[#9BA3C2]/45 focus:outline-none focus:border-[#52D6DE]"
                    />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={cloudPassword}
                      onChange={(e) => setCloudPassword(e.target.value)}
                      placeholder={lang === 'id' ? 'Kata sandi (min 6)' : 'Password (min 6)'}
                      autoComplete={authTab === 'signup' ? 'new-password' : 'current-password'}
                      className="min-h-[40px] rounded-xl border-2 border-[#0D0E17] bg-[#11121F] px-3 py-2 font-mono-keeb text-xs text-[#EFEAD8] placeholder:text-[#9BA3C2]/45 focus:outline-none focus:border-[#52D6DE]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={cloudBusy}
                    className="pixel-btn w-full min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#52D6DE] px-4 py-2 font-mono-keeb text-xs font-extrabold text-[#0D0E17] cursor-pointer disabled:opacity-60"
                  >
                    <Cloud className="w-3.5 h-3.5" />
                    <span>
                      {cloudBusy
                        ? lang === 'id' ? 'Memproses...' : 'Working...'
                        : authTab === 'signup'
                        ? lang === 'id' ? 'Daftar & Sync' : 'Sign Up & Sync'
                        : lang === 'id' ? 'Masuk & Gabung' : 'Sign In & Merge'}
                    </span>
                  </button>
                </form>
              )}
            </div>

            {/* Portable Save Code, JSON Backup & Reset */}
            <div className="pixel-panel rounded-2xl p-3 sm:p-4 space-y-3">
              <div className="flex items-center justify-between gap-2 border-b border-[#2F3454] pb-2.5">
                <div>
                  <h2 className="font-mono-keeb text-xs font-extrabold text-[#F0B93C]">
                    {lang === 'id' ? 'KODE SAVE & BACKUP (.JSON)' : 'SAVE CODE & BACKUP (.JSON)'}
                  </h2>
                  <p className="font-mono-keeb text-[11px] text-[#9BA3C2] mt-0.5">
                    {lang === 'id'
                      ? 'Salin kode TYPA1: atau file .json untuk pindah perangkat.'
                      : 'Copy a TYPA1: code or .json file to move devices.'}
                  </p>
                </div>
                <Shield className="w-4 h-4 text-[#78C87A] shrink-0" />
              </div>

              {transferToast && (
                <div
                  role="status"
                  className={`rounded-xl border-2 px-3 py-2 font-mono-keeb text-xs font-bold ${
                    transferToast.tone === 'ok'
                      ? 'border-[#78C87A] bg-[#182B20] text-[#78C87A]'
                      : 'border-[#EB5358] bg-[#361A1E] text-[#FF8C8F]'
                  }`}
                >
                  {transferToast.text}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={handleCopySaveCode}
                  className="pixel-btn min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#52D6DE] px-3 py-2 font-mono-keeb text-[11px] font-extrabold text-[#0D0E17] cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5 shrink-0" />
                  <span>{lang === 'id' ? 'Salin Kode' : 'Copy Code'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadJsonBackup}
                  className="pixel-btn min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#F0B93C] px-3 py-2 font-mono-keeb text-[11px] font-extrabold text-[#0D0E17] cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 shrink-0" />
                  <span>{lang === 'id' ? 'Unduh .json' : 'Download'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="pixel-btn min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#242740] px-3 py-2 font-mono-keeb text-[11px] font-bold text-[#EFEAD8] cursor-pointer hover:bg-[#2F3454]"
                >
                  <Upload className="w-3.5 h-3.5 shrink-0 text-[#78C87A]" />
                  <span>{lang === 'id' ? 'Muat .json' : 'Load .json'}</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,application/json"
                  onChange={handleUploadJsonFile}
                  className="hidden"
                  aria-label={lang === 'id' ? 'Pilih file backup .json' : 'Select .json backup file'}
                />
              </div>

              <form onSubmit={handleImportSaveCode} className="space-y-1.5">
                <label
                  htmlFor="import-save-code-input"
                  className="block font-mono-keeb text-[11px] font-bold text-[#52D6DE]"
                >
                  {lang === 'id' ? 'MUAT KODE TYPA1:' : 'IMPORT TYPA1: CODE'}
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    id="import-save-code-input"
                    type="text"
                    value={importCodeInput}
                    onChange={(e) => setImportCodeInput(e.target.value)}
                    placeholder="TYPA1:eyJ2IjoxLC..."
                    className="flex-1 min-h-[40px] rounded-xl border-2 border-[#0D0E17] bg-[#11121F] px-3 py-2 font-mono-keeb text-xs text-[#EFEAD8] placeholder:text-[#9BA3C2]/40 focus:outline-none focus:border-[#52D6DE]"
                  />
                  <button
                    type="submit"
                    className="pixel-btn min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#78C87A] px-4 py-2 font-mono-keeb text-xs font-extrabold text-[#0D0E17] cursor-pointer shrink-0"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{lang === 'id' ? 'Muat' : 'Load'}</span>
                  </button>
                </div>
              </form>

              {/* Safe In-App Reset Data */}
              <div className="border-t border-[#2F3454] pt-2.5">
                {!showResetConfirm ? (
                  <button
                    type="button"
                    onClick={() => setShowResetConfirm(true)}
                    className="w-full min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-[#EB5358]/50 bg-[#2A171E] px-3 py-2 font-mono-keeb text-[11px] font-bold text-[#EB5358] hover:bg-[#3A1E28] cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{lang === 'id' ? 'Reset Data Lokal' : 'Reset Local Data'}</span>
                  </button>
                ) : (
                  <div className="rounded-xl border-2 border-[#EB5358] bg-[#2A171E] p-2.5 space-y-2">
                    <p className="font-mono-keeb text-[11px] text-[#EFEAD8] leading-snug">
                      {lang === 'id'
                        ? 'Yakin reset save lokal ke Tamu baru? Backup .json/Cloud tetap aman.'
                        : 'Reset local save to a fresh Guest? Your .json/Cloud backup stays safe.'}
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={handleResetGuestData}
                        className="min-h-[34px] rounded-lg border-2 border-[#0D0E17] bg-[#EB5358] font-mono-keeb text-[11px] font-extrabold text-white cursor-pointer"
                      >
                        {lang === 'id' ? 'Ya, Reset' : 'Yes, Reset'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowResetConfirm(false)}
                        className="min-h-[34px] rounded-lg border-2 border-[#0D0E17] bg-[#242740] font-mono-keeb text-[11px] font-bold text-[#EFEAD8] cursor-pointer"
                      >
                        {lang === 'id' ? 'Batal' : 'Cancel'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
