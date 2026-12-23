import React, { useEffect, useRef, useState } from 'react';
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
  Sparkles,
  Swords,
  Trash2,
  Trophy,
  Upload,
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

  return (
    <div
      className={`relative min-h-screen w-full ${activeDeskmat.cssClass} px-4 pt-6 pb-20 sm:px-8 lg:pb-6 flex flex-col items-center`}
    >
      {/* Live Equipped Deskmat Backdrop */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <DeskmatArtOverlay deskmatId={activeDeskmat.id} variant="stage" />
        <div className="absolute inset-0 bg-black/30" />
      </div>

      <div className="relative z-10 w-full max-w-[1080px] space-y-5">
        {/* Top Bar */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#3A3A4E]/80 pb-3.5">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                soundEngine.playKeystroke(0);
                onBack();
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#181822] bg-[#20202C] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#2F2F40] cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{lang === 'id' ? 'Kembali [ESC]' : 'Back [ESC]'}</span>
            </button>
            <div>
              <h1 className="font-pixel text-lg sm:text-xl text-white drop-shadow-[2px_2px_0_#181822]">
                {lang === 'id' ? 'PROFIL PEMAIN & RANKED' : 'PLAYER PROFILE & RANKED'}
              </h1>
              <p className="text-xs text-[#F4EBDD]/80">
                {lang === 'id'
                  ? 'Identitas bengkel, lencana tier kompetitif, dan rekam jejak mengetikmu.'
                  : 'Workshop identity, competitive tier regalia, and typing match telemetry.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onOpenLeaderboard && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playKeystroke(3);
                  onOpenLeaderboard();
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#181822] bg-[#312814] px-3 py-2 font-pixel text-[10px] text-[#F5C84C] hover:border-[#F5C84C] cursor-pointer"
              >
                <Trophy className="w-3.5 h-3.5" />
                <span>{lang === 'id' ? 'Peringkat' : 'Leaderboard'}</span>
              </button>
            )}
            <div className="flex items-center gap-2.5 rounded-xl border-2 border-[#181822] bg-[#20202C]/95 px-4 py-2 font-mono-keeb text-sm font-extrabold text-[#F5C84C] tabular-nums">
              <span>🪙 {profile.keebCoins}</span>
              <span className="text-[#F4EBDD]/30">·</span>
              <span className="text-[#57DCE0]">Lv.{profile.level}</span>
            </div>
          </div>
        </header>

        {/* Main 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left Column: Identity Card + Avatar & Title Picker */}
          <div className="lg:col-span-5 rounded-2xl border-[3px] border-[#181822] bg-[#20202C]/95 p-5 keeb-shadow-lg space-y-4">
            <div className="flex items-center gap-4 border-b border-[#34344A] pb-4">
              <div className="shrink-0 p-1">
                <AvatarWithFrame
                  avatarId={selectedAvatar}
                  customPhotoUrl={photoPreviewUrl ?? profile.customAvatarDataUrl}
                  frameId={selectedFrame}
                  bgColor={selectedBgColor}
                  rankPoints={rankPoints}
                  size={80}
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-display text-xl font-extrabold text-white truncate">
                  {profile.username || 'Montir Keeb'}
                </div>
                <div className="inline-flex items-center gap-1.5 rounded-md border border-[#F5C84C]/40 bg-[#312814] px-2 py-0.5 font-pixel text-[9px] text-[#F5C84C] mt-1">
                  <Award className="w-3 h-3" />
                  <span>{selectedTitleObj.label[lang]}</span>
                </div>
                <div className="font-mono-keeb text-[11px] text-[#57DCE0] mt-1 truncate">
                  {activeChar.name} · {activeDeskmat.name[lang]}
                </div>
              </div>
            </div>

            {/* Account Level & EXP Bar */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between font-mono-keeb text-xs tabular-nums">
                <span className="font-pixel text-[11px] text-[#8CCF8A]">
                  LEVEL {profile.level}
                </span>
                <span className="text-[#F4EBDD]/75">
                  {profile.xp} / {xpNeeded} EXP ({xpPct}%)
                </span>
              </div>
              <div className="relative h-3 rounded-md border-2 border-[#181822] bg-[#13141E] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#8CCF8A] via-[#57DCE0] to-[#F5C84C]"
                  style={{ width: `${xpPct}%` }}
                />
                <div className="absolute inset-0 hp-segments pointer-events-none" />
              </div>
            </div>

            {/* Editable Username */}
            <form onSubmit={handleSaveName} className="space-y-1.5">
              <label
                htmlFor="profile-username-input"
                className="block font-pixel text-[10px] text-[#57DCE0]"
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
                  className="flex-1 rounded-xl border-2 border-[#181822] bg-[#161722] px-3 py-2 font-mono-keeb text-sm font-bold text-white focus:outline-none focus:border-[#57DCE0]"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded-xl border-2 border-[#181822] bg-[#57DCE0] px-3.5 py-2 font-pixel text-[10px] text-[#181822] cursor-pointer hover:brightness-105 shrink-0"
                >
                  {savedNotice ? <Check className="w-3.5 h-3.5" /> : <Edit3 className="w-3.5 h-3.5" />}
                  <span>
                    {savedNotice
                      ? lang === 'id'
                        ? 'Tersimpan'
                        : 'Saved'
                      : lang === 'id'
                      ? 'Simpan'
                      : 'Save'}
                  </span>
                </button>
              </div>
            </form>

            {/* Profile Photo Studio */}
            <div className="rounded-xl border-2 border-[#181822] bg-[#151724] p-3 space-y-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="font-pixel text-[10px] text-[#57DCE0]">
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
                    className="inline-flex items-center gap-1 rounded-lg border border-[#57DCE0]/60 bg-[#142934] px-2.5 py-1 font-mono-keeb text-[10px] font-bold text-[#57DCE0] hover:bg-[#1B3746] cursor-pointer"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>{lang === 'id' ? 'Unggah Foto Profil' : 'Upload Photo'}</span>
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
                      className="inline-flex items-center gap-1 rounded-lg border border-[#FF5559]/50 bg-[#36232B] px-2 py-1 font-mono-keeb text-[10px] font-bold text-[#FF5559] hover:bg-[#492D38] cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>{lang === 'id' ? 'Hapus Foto' : 'Remove'}</span>
                    </button>
                  )}
                </div>
              </div>

              {photoError && (
                <div className="rounded-lg border border-[#FF5559]/60 bg-[#36232B] px-2.5 py-1.5 text-[10px] font-mono-keeb text-[#FF9EA0]">
                  {photoError}
                </div>
              )}

              {pendingPhotoFile && (
                <div className="space-y-2 border-t border-[#2A2F42] pt-2">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 font-mono-keeb text-[10px] text-[#F4EBDD]/80">
                    <label className="space-y-1">
                      <div className="flex justify-between">
                        <span>Zoom</span>
                        <span className="text-[#F5C84C] tabular-nums">{photoZoom.toFixed(1)}×</span>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={2.2}
                        step={0.05}
                        value={photoZoom}
                        onChange={(e) => setPhotoZoom(Number(e.target.value))}
                        className="w-full accent-[#57DCE0]"
                      />
                    </label>
                    <label className="space-y-1">
                      <div className="flex justify-between">
                        <span>{lang === 'id' ? 'Geser X' : 'Pan X'}</span>
                        <span className="text-[#57DCE0] tabular-nums">{Math.round(photoOffsetX * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min={-1}
                        max={1}
                        step={0.05}
                        value={photoOffsetX}
                        onChange={(e) => setPhotoOffsetX(Number(e.target.value))}
                        className="w-full accent-[#57DCE0]"
                      />
                    </label>
                    <label className="space-y-1">
                      <div className="flex justify-between">
                        <span>{lang === 'id' ? 'Geser Y' : 'Pan Y'}</span>
                        <span className="text-[#57DCE0] tabular-nums">{Math.round(photoOffsetY * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min={-1}
                        max={1}
                        step={0.05}
                        value={photoOffsetY}
                        onChange={(e) => setPhotoOffsetY(Number(e.target.value))}
                        className="w-full accent-[#57DCE0]"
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
                      className="rounded-lg border border-[#343B52] bg-[#242636] px-2.5 py-1 font-mono-keeb text-[10px] font-bold text-[#F4EBDD]/80 cursor-pointer"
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
                      className="rounded-lg border-2 border-[#181822] bg-[#8CCF8A] px-3 py-1 font-pixel text-[9px] text-[#181822] disabled:opacity-50 cursor-pointer"
                    >
                      {photoBusy
                        ? '...'
                        : lang === 'id'
                        ? 'Simpan Foto'
                        : 'Save Photo'}
                    </button>
                  </div>
                </div>
              )}
              <div className="font-mono-keeb text-[9px] text-[#F4EBDD]/55">
                {lang === 'id'
                  ? 'Otomatis dipotong 128×128 px & dikompresi ≤ 24 KB agar aman & cepat disinkronkan.'
                  : 'Auto-cropped to 128×128 px & compressed ≤ 24 KB for safe, fast sync.'}
              </div>
            </div>

            {/* Avatar Background Color Swatches */}
            <div className="space-y-1.5">
              <div className="font-pixel text-[10px] text-[#8CCF8A]">
                {lang === 'id' ? 'WARNA LATAR AVATAR' : 'AVATAR BACKDROP'}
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
                      className={`h-8 w-8 rounded-lg border-2 cursor-pointer transition-transform ${
                        active
                          ? 'border-[#F5C84C] scale-110 ring-2 ring-[#F5C84C]/50'
                          : 'border-[#181822] hover:scale-105'
                      }`}
                      style={{ backgroundColor: sw.hex }}
                    />
                  );
                })}
              </div>
            </div>

            {/* 12-Avatar Mascot Picker */}
            <div className="space-y-2">
              <div className="flex items-center justify-between font-pixel text-[10px] text-[#F5C84C]">
                <span>{lang === 'id' ? 'MASKOT AVATAR (12)' : 'AVATAR MASCOTS (12)'}</span>
                <span className="font-mono-keeb text-[10px] text-[#F4EBDD]/70">
                  {unlockedAvatars.length}/{AVATAR_CATALOG.length}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 max-h-[290px] sm:max-h-[240px] overflow-y-auto pr-1">
                {AVATAR_CATALOG.map((av) => {
                  const unlocked = unlockedAvatars.includes(av.id);
                  const active = selectedAvatar === av.id && !profile.customAvatarDataUrl;
                  const coinCost = av.coinCost ?? 0;
                  const canBuy = coinCost > 0 && profile.keebCoins >= coinCost;
                  return (
                    <div
                      key={av.id}
                      onClick={() => {
                        if (!unlocked) return;
                        soundEngine.playKeystroke(2);
                        onUpdateIdentity({
                          avatarId: av.id,
                          avatarVariant: av.id,
                          customAvatarDataUrl: null,
                        });
                      }}
                      title={unlocked ? av.name[lang] : av.unlockHint[lang]}
                      className={`rounded-xl border-2 p-2.5 sm:p-2 flex flex-col items-center gap-1.5 transition-transform ${
                        !unlocked
                          ? 'border-[#181822] bg-[#13141E]/80 opacity-85'
                          : active
                          ? 'border-[#57DCE0] bg-[#1A2934] -translate-y-0.5 cursor-pointer'
                          : 'border-[#181822] bg-[#161722] hover:bg-[#242636] cursor-pointer'
                      }`}
                    >
                      <div className="relative">
                        <AvatarWithFrame
                          avatarId={av.id}
                          bgColor={selectedBgColor}
                          frameId="frame_basic"
                          size={38}
                        />
                        {!unlocked && (
                          <div className="absolute inset-0 rounded-lg bg-black/55 flex items-center justify-center">
                            <Lock className="w-3.5 h-3.5 text-[#F5C84C]" />
                          </div>
                        )}
                      </div>
                      <span className="font-mono-keeb text-[11px] font-bold text-[#F4EBDD]/90 truncate w-full text-center">
                        {av.name[lang]}
                      </span>
                      {!unlocked && (
                        coinCost > 0 && onPurchaseAvatar ? (
                          <button
                            type="button"
                            disabled={!canBuy}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (!canBuy) return;
                              soundEngine.playCashChime();
                              onPurchaseAvatar(av.id, coinCost);
                            }}
                            className={`w-full min-h-[34px] rounded-lg border border-[#181822] px-2 py-1 font-mono-keeb text-[10px] font-extrabold whitespace-nowrap ${
                              canBuy
                                ? 'bg-[#F5C84C] text-[#181822] cursor-pointer hover:brightness-105'
                                : 'bg-[#252736] text-[#F4EBDD]/50 cursor-not-allowed'
                            }`}
                          >
                            {lang === 'id' ? `Buka · 🪙${coinCost}` : `Buy · 🪙${coinCost}`}
                          </button>
                        ) : (
                          <span className="font-sans text-[10px] leading-tight text-[#F4EBDD]/65 line-clamp-2 w-full text-center">
                            {av.unlockHint[lang]}
                          </span>
                        )
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 8-Border Frame Picker */}
            <div className="space-y-2">
              <div className="flex items-center justify-between font-pixel text-[10px] text-[#FF70A6]">
                <span>{lang === 'id' ? 'BINGKAI AVATAR (8)' : 'AVATAR BORDERS (8)'}</span>
                <span className="font-mono-keeb text-[10px] text-[#F4EBDD]/70">
                  {unlockedFrames.length}/{AVATAR_FRAMES.length}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {AVATAR_FRAMES.map((fr) => {
                  const unlocked = unlockedFrames.includes(fr.id);
                  const active = selectedFrame === fr.id;
                  const coinCost = fr.coinCost ?? 0;
                  const canBuy = coinCost > 0 && profile.keebCoins >= coinCost;
                  return (
                    <div
                      key={fr.id}
                      onClick={() => {
                        if (!unlocked) return;
                        soundEngine.playKeystroke(3);
                        onUpdateIdentity({ avatarFrameId: fr.id });
                      }}
                      title={unlocked ? fr.name[lang] : fr.unlockHint[lang]}
                      className={`rounded-xl border-2 p-2.5 sm:p-2 flex flex-col items-center gap-1.5 ${
                        !unlocked
                          ? 'border-[#181822] bg-[#13141E]/80 opacity-85'
                          : active
                          ? 'border-[#FF70A6] bg-[#2D1A2B] cursor-pointer'
                          : 'border-[#181822] bg-[#161722] hover:bg-[#242636] cursor-pointer'
                      }`}
                    >
                      <AvatarWithFrame
                        avatarId={selectedAvatar}
                        customPhotoUrl={profile.customAvatarDataUrl}
                        frameId={fr.id}
                        bgColor={selectedBgColor}
                        rankPoints={rankPoints}
                        size={38}
                      />
                      <span className="font-mono-keeb text-[11px] font-bold text-[#F4EBDD]/90 truncate w-full text-center">
                        {fr.name[lang]}
                      </span>
                      {!unlocked && (
                        coinCost > 0 && onPurchaseAvatarFrame ? (
                          <button
                            type="button"
                            disabled={!canBuy}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (!canBuy) return;
                              soundEngine.playCashChime();
                              onPurchaseAvatarFrame(fr.id, coinCost);
                            }}
                            className={`w-full min-h-[34px] rounded-lg border border-[#181822] px-2 py-1 font-mono-keeb text-[10px] font-extrabold whitespace-nowrap ${
                              canBuy
                                ? 'bg-[#F5C84C] text-[#181822] cursor-pointer hover:brightness-105'
                                : 'bg-[#252736] text-[#F4EBDD]/50 cursor-not-allowed'
                            }`}
                          >
                            {lang === 'id' ? `Buka · 🪙${coinCost}` : `Buy · 🪙${coinCost}`}
                          </button>
                        ) : (
                          <span className="font-sans text-[10px] leading-tight text-[#F4EBDD]/65 line-clamp-2 w-full text-center">
                            {fr.unlockHint[lang]}
                          </span>
                        )
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Unlockable Title Selector */}
            <div className="space-y-2">
              <div className="font-pixel text-[10px] text-[#A98BEF]">
                {lang === 'id' ? 'GELAR BENGKEL' : 'WORKSHOP TITLES'}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {titles.map((t) => {
                  const active = selectedTitleId === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      disabled={!t.unlocked}
                      title={t.reqHint[lang]}
                      onClick={() => {
                        if (!t.unlocked) return;
                        soundEngine.playKeystroke(3);
                        onUpdateIdentity({ title: t.id, titleId: t.id });
                      }}
                      className={`rounded-xl border-2 px-2.5 py-2 text-left transition-colors ${
                        !t.unlocked
                          ? 'border-[#181822] bg-[#151620] opacity-55 cursor-not-allowed'
                          : active
                          ? 'border-[#F5C84C] bg-[#312A1B] cursor-pointer'
                          : 'border-[#181822] bg-[#181A27] hover:bg-[#232638] cursor-pointer'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 font-mono-keeb text-[11px] font-bold text-white">
                        <span className="truncate">{t.label[lang]}</span>
                        {!t.unlocked ? (
                          <Lock className="w-3 h-3 text-[#F4EBDD]/50 shrink-0" />
                        ) : active ? (
                          <Check className="w-3.5 h-3.5 text-[#8CCF8A] shrink-0" />
                        ) : null}
                      </div>
                      <div className="font-mono-keeb text-[9px] text-[#F4EBDD]/60 truncate mt-0.5">
                        {t.reqHint[lang]}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Ranked Showcase + Stats + 10-Match Sparkline & History */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            {/* Ranked Showcase Card */}
            <div
              className="rounded-2xl border-[3px] p-5 keeb-shadow-lg space-y-4"
              style={{
                backgroundColor: currentTier.bgColor,
                borderColor: currentTier.borderColor,
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="h-[100px] w-[100px] rounded-2xl border-[3px] border-[#181822] bg-[#12141E]/85 flex items-center justify-center shrink-0 keeb-shadow-sm">
                    <RankEmblemArt tierId={currentTier.id} size={88} />
                  </div>
                  <div className="space-y-1">
                    <div className="font-pixel text-[10px] text-[#F4EBDD]/75">
                      {lang === 'id' ? 'RANKED KOMPETITIF 1V1' : 'COMPETITIVE RANKED 1V1'}
                    </div>
                    <div
                      className="font-display text-2xl sm:text-3xl font-extrabold leading-none"
                      style={{ color: currentTier.color }}
                    >
                      {currentTier.name}
                    </div>
                    <div className="font-mono-keeb text-sm font-extrabold text-white tabular-nums">
                      {rankPoints} RP{' '}
                      <span className="text-xs font-normal text-[#F4EBDD]/75">
                        · {currentTier.desc[lang]}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border-2 border-[#181822] bg-[#141622]/90 px-4 py-2.5 text-right font-mono-keeb tabular-nums">
                  <div className="text-[10px] text-[#F4EBDD]/65">
                    {lang === 'id' ? 'REKOR RANKED' : 'RANKED RECORD'}
                  </div>
                  <div className="text-base font-extrabold text-white mt-0.5">
                    <span className="text-[#8CCF8A]">{rankedWins}W</span>{' '}
                    <span className="text-[#F4EBDD]/40">-</span>{' '}
                    <span className="text-[#FF5559]">{rankedLosses}L</span>
                  </div>
                  <div className="text-[11px] font-bold text-[#57DCE0]">
                    {rankedTotal > 0 ? `${rankedWinrate}% WR` : lang === 'id' ? 'Belum ada duel' : 'No duels yet'}
                  </div>
                </div>
              </div>

              {/* RP Bar toward Next Tier */}
              <div className="space-y-1">
                <div className="flex items-center justify-between font-mono-keeb text-[11px] text-[#F4EBDD]/85 tabular-nums">
                  <span>{currentTier.name}</span>
                  <span>
                    {nextTier
                      ? lang === 'id'
                        ? `${nextTier.minRp - rankPoints} RP menuju ${nextTier.name}`
                        : `${nextTier.minRp - rankPoints} RP to ${nextTier.name}`
                      : lang === 'id'
                      ? 'Tier Puncak Tercapai!'
                      : 'Top Tier Reached!'}
                  </span>
                </div>
                <div className="relative h-3 rounded-md border-2 border-[#181822] bg-[#12141E] overflow-hidden">
                  <div
                    className="h-full transition-all duration-300"
                    style={{ width: `${tierPct}%`, backgroundColor: currentTier.color }}
                  />
                  <div className="absolute inset-0 hp-segments pointer-events-none" />
                </div>
              </div>

              {/* 6-Tier Ladder Preview Strip */}
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 pt-1">
                {RANKED_TIERS.map((tier) => {
                  const isMine = tier.id === currentTier.id;
                  return (
                    <div
                      key={tier.id}
                      className={`rounded-xl border-2 p-2 flex flex-col items-center gap-1 text-center ${
                        isMine ? 'ring-2 ring-white/80 bg-[#141622]' : 'bg-[#141622]/75 opacity-75'
                      }`}
                      style={{ borderColor: isMine ? tier.color : '#181822' }}
                    >
                      <RankEmblemArt tierId={tier.id} size={28} />
                      <div
                        className="font-pixel text-[7px] truncate w-full"
                        style={{ color: tier.color }}
                      >
                        {tier.shortLabel}
                      </div>
                      <div className="font-mono-keeb text-[8px] text-[#F4EBDD]/70 tabular-nums">
                        {tier.minRp}+
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Stats & History Card */}
            <div className="rounded-2xl border-[3px] border-[#181822] bg-[#20202C]/95 p-5 keeb-shadow-lg space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  {
                    icon: Zap,
                    label: lang === 'id' ? 'REKOR WPM' : 'PEAK WPM',
                    val: `${profile.bestWpm || 0}`,
                    color: '#57DCE0',
                  },
                  {
                    icon: Trophy,
                    label: lang === 'id' ? 'BEST ENDLESS' : 'BEST ENDLESS',
                    val: `${lang === 'id' ? 'Tahap' : 'Stage'} ${profile.bestEndlessStage || 0}`,
                    color: '#F5C84C',
                  },
                  {
                    icon: Swords,
                    label: lang === 'id' ? 'REKOR DAMAGE' : 'BEST DAMAGE',
                    val: `${profile.bestDuelDamage || 0}`,
                    color: '#FF9159',
                  },
                  {
                    icon: Sparkles,
                    label: lang === 'id' ? 'BUKU MONTIR' : 'COMPENDIUM',
                    val: `${discoveryPct}%`,
                    color: '#8CCF8A',
                  },
                ].map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <div
                      key={stat.label}
                      className="rounded-xl border-2 border-[#181822] bg-[#161722] p-2.5"
                    >
                      <div className="flex items-center gap-1 font-mono-keeb text-[9px] text-[#F4EBDD]/65">
                        <Icon className="w-3 h-3" style={{ color: stat.color }} />
                        <span>{stat.label}</span>
                      </div>
                      <div
                        className="font-mono-keeb text-base font-extrabold mt-1 tabular-nums"
                        style={{ color: stat.color }}
                      >
                        {stat.val}
                      </div>
                    </div>
                  );
                })}
              </div>

              <WpmSparkline entries={matchHistory} lang={lang} height={58} />

              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 font-pixel text-[10px] text-[#57DCE0]">
                  <span className="inline-flex items-center gap-1.5">
                    <History className="w-3.5 h-3.5" />
                    <span>
                      {lang === 'id'
                        ? `RIWAYAT DUEL TERAKHIR (${matchHistory.length}/20)`
                        : `RECENT MATCH HISTORY (${matchHistory.length}/20)`}
                    </span>
                  </span>
                  {onOpenHistory && (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playKeystroke(2);
                        onOpenHistory();
                      }}
                      className="rounded-lg border border-[#57DCE0]/60 bg-[#152933] px-2.5 py-1 font-mono-keeb text-[10px] font-bold text-[#57DCE0] hover:bg-[#57DCE0] hover:text-[#181822] cursor-pointer"
                    >
                      {lang === 'id' ? 'Evaluasi Ketikan & Detail →' : 'Typing Reflection & Details →'}
                    </button>
                  )}
                </div>

                {matchHistory.length === 0 ? (
                  <div className="rounded-xl border border-[#2F3147] bg-[#161722] p-4 text-center font-mono-keeb text-xs text-[#F4EBDD]/65">
                    {lang === 'id'
                      ? 'Belum ada pertandingan selesai. Mainkan duel untuk mencatat riwayat!'
                      : 'No completed matches yet. Finish a duel to record history!'}
                  </div>
                ) : (
                  <div className="max-h-[190px] overflow-y-auto space-y-1.5 pr-1">
                    {matchHistory.map((item, idx) => (
                      <div
                        key={item.id}
                        className="rounded-xl border border-[#2F3147] bg-[#161722] px-3 py-2 flex flex-wrap items-center justify-between gap-2 font-mono-keeb text-[11px] tabular-nums"
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-[#F4EBDD]/40">#{idx + 1}</span>
                          <span
                            className={`rounded px-1.5 py-0.5 text-[9px] font-extrabold ${
                              item.won
                                ? 'bg-[#8CCF8A] text-[#181822]'
                                : 'bg-[#FF5559] text-white'
                            }`}
                          >
                            {item.won ? (lang === 'id' ? 'MENANG' : 'WIN') : lang === 'id' ? 'SELESAI' : 'END'}
                          </span>
                          <span className="font-bold text-white uppercase">
                            {item.mode.replace('_', ' ')} · {item.league}
                          </span>
                        </div>
                        <span className="text-[#57DCE0] font-bold">
                          {item.avgWpm} WPM · {item.accuracy}% · {item.totalDamageDealt} DMG
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Save & Transfer + Guest-First Cloud Sync Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
          {/* Card 1: Simpan & Pindah Perangkat / Save & Transfer */}
          <div className="rounded-2xl border-[3px] border-[#181822] bg-[#20202C]/95 p-5 keeb-shadow-lg space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#34344A] pb-3">
              <div>
                <h2 className="font-pixel text-xs text-[#F5C84C]">
                  {lang === 'id'
                    ? 'SIMPAN & PINDAH PERANGKAT'
                    : 'SAVE & TRANSFER'}
                </h2>
                <p className="font-mono-keeb text-[11px] text-[#F4EBDD]/70 mt-1">
                  {lang === 'id'
                    ? 'Salin kode TYPA1: atau unduh backup .json untuk pindah perangkat tanpa akun.'
                    : 'Copy a TYPA1: save code or download a .json backup to move devices without an account.'}
                </p>
              </div>
              <span className="rounded-md border border-[#8CCF8A]/50 bg-[#1B3123] px-2 py-0.5 font-mono-keeb text-[10px] font-bold text-[#8CCF8A]">
                {lang === 'id' ? 'SIAP LOKAL' : 'ZERO-BACKEND'}
              </span>
            </div>

            {transferToast && (
              <div
                role="status"
                className={`rounded-xl border-2 px-3 py-2 font-mono-keeb text-xs font-bold ${
                  transferToast.tone === 'ok'
                    ? 'border-[#8CCF8A] bg-[#182B20] text-[#8CCF8A]'
                    : 'border-[#FF5559] bg-[#361A1E] text-[#FF8C8F]'
                }`}
              >
                {transferToast.text}
              </div>
            )}

            {/* Quick Copy & JSON Backup Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={handleCopySaveCode}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-[#181822] bg-[#57DCE0] px-3 py-2.5 font-pixel text-[10px] text-[#181822] cursor-pointer hover:brightness-105"
              >
                <Copy className="w-3.5 h-3.5 shrink-0" />
                <span>{lang === 'id' ? 'Salin Kode Save' : 'Copy Save Code'}</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadJsonBackup}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-[#181822] bg-[#F5C84C] px-3 py-2.5 font-pixel text-[10px] text-[#181822] cursor-pointer hover:brightness-105"
              >
                <Download className="w-3.5 h-3.5 shrink-0" />
                <span>{lang === 'id' ? 'Unduh .json' : 'Download .json'}</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-[#181822] bg-[#2B2D40] px-3 py-2.5 font-pixel text-[10px] text-white cursor-pointer hover:bg-[#383B54]"
              >
                <Upload className="w-3.5 h-3.5 shrink-0 text-[#8CCF8A]" />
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

            {/* Paste & Load TYPA1: Code */}
            <form onSubmit={handleImportSaveCode} className="space-y-1.5">
              <label
                htmlFor="import-save-code-input"
                className="block font-pixel text-[10px] text-[#57DCE0]"
              >
                {lang === 'id' ? 'MUAT KODE SAVE (TYPA1:)' : 'LOAD SAVE CODE (TYPA1:)'}
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  id="import-save-code-input"
                  type="text"
                  value={importCodeInput}
                  onChange={(e) => setImportCodeInput(e.target.value)}
                  placeholder="TYPA1:eyJ2IjoxLC..."
                  className="flex-1 rounded-xl border-2 border-[#181822] bg-[#161722] px-3 py-2 font-mono-keeb text-xs text-white placeholder:text-[#F4EBDD]/30 focus:outline-none focus:border-[#57DCE0]"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-[#181822] bg-[#8CCF8A] px-4 py-2 font-pixel text-[10px] text-[#181822] cursor-pointer hover:brightness-105 shrink-0"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{lang === 'id' ? 'Muat Kode Save' : 'Load Code'}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Card 2: Akun Cloud (Sync Lintas Perangkat) */}
          <div className="rounded-2xl border-[3px] border-[#181822] bg-[#20202C]/95 p-5 keeb-shadow-lg space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#34344A] pb-3">
              <div>
                <h2 className="font-pixel text-xs text-[#57DCE0]">
                  {lang === 'id'
                    ? 'AKUN CLOUD (SYNC LINTAS PERANGKAT)'
                    : 'CLOUD ACCOUNT (CROSS-DEVICE SYNC)'}
                </h2>
                <p className="font-mono-keeb text-[11px] text-[#F4EBDD]/70 mt-1">
                  {lang === 'id'
                    ? 'Main sebagai Tamu kapan saja; masuk akun untuk menggabungkan & menyinkronkan save otomatis.'
                    : 'Play as Guest anytime; sign in to auto-merge and sync your save across devices.'}
                </p>
              </div>
              {cloudSession ? (
                <span className="inline-flex items-center gap-1 rounded-md border border-[#57DCE0]/60 bg-[#152B33] px-2 py-0.5 font-mono-keeb text-[10px] font-bold text-[#57DCE0]">
                  <Cloud className="w-3 h-3" />
                  <span>
                    {cloudSession.provider === 'supabase'
                      ? 'CLOUD'
                      : lang === 'id'
                      ? 'LOKAL PREVIEW'
                      : 'LOCAL PREVIEW'}
                  </span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-md border border-[#A98BEF]/50 bg-[#241E38] px-2 py-0.5 font-mono-keeb text-[10px] font-bold text-[#CBB8FA]">
                  <CloudOff className="w-3 h-3" />
                  <span>{lang === 'id' ? 'MODE TAMU' : 'GUEST MODE'}</span>
                </span>
              )}
            </div>

            {cloudNotice && (
              <div
                role="status"
                className={`rounded-xl border-2 px-3 py-2 font-mono-keeb text-xs font-bold ${
                  cloudNotice.tone === 'ok'
                    ? 'border-[#8CCF8A] bg-[#182B20] text-[#8CCF8A]'
                    : cloudNotice.tone === 'err'
                    ? 'border-[#FF5559] bg-[#361A1E] text-[#FF8C8F]'
                    : 'border-[#57DCE0]/70 bg-[#14252E] text-[#9EEFF2]'
                }`}
              >
                {cloudNotice.text}
              </div>
            )}

            {cloudSession ? (
              <div className="space-y-3">
                <div className="rounded-xl border-2 border-[#181822] bg-[#161722] p-3.5 flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-mono-keeb text-[10px] text-[#F4EBDD]/60">
                      {lang === 'id' ? 'AKUN TERHUBUNG' : 'SIGNED IN AS'}
                    </div>
                    <div className="font-mono-keeb text-sm font-extrabold text-white truncate">
                      {cloudSession.email}
                    </div>
                    <div className="font-mono-keeb text-[10px] text-[#8CCF8A] mt-0.5">
                      {lang === 'id'
                        ? 'Auto-sync aktif setiap selesai duel & belanja Bengkel.'
                        : 'Auto-sync active after every match & Workshop purchase.'}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={cloudBusy}
                    onClick={handleManualSyncClick}
                    className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#181822] bg-[#57DCE0] px-4 py-2 font-pixel text-[10px] text-[#181822] cursor-pointer hover:brightness-105 disabled:opacity-60"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${cloudBusy ? 'animate-spin' : ''}`} />
                    <span>{lang === 'id' ? 'Sync Sekarang' : 'Sync Now'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={cloudBusy}
                    onClick={handleCloudSignOut}
                    className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#181822] bg-[#2D222B] px-4 py-2 font-pixel text-[10px] text-[#FF8C8F] cursor-pointer hover:bg-[#3E2A35] disabled:opacity-60"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>{lang === 'id' ? 'Keluar Akun' : 'Sign Out'}</span>
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleCloudAuthSubmit} className="space-y-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthTab('signin');
                      setCloudNotice(null);
                    }}
                    className={`rounded-lg border-2 px-3 py-1.5 font-pixel text-[9px] cursor-pointer ${
                      authTab === 'signin'
                        ? 'border-[#57DCE0] bg-[#172B35] text-[#57DCE0]'
                        : 'border-[#181822] bg-[#161722] text-[#F4EBDD]/70 hover:text-white'
                    }`}
                  >
                    {lang === 'id' ? 'MASUK' : 'SIGN IN'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthTab('signup');
                      setCloudNotice(null);
                    }}
                    className={`rounded-lg border-2 px-3 py-1.5 font-pixel text-[9px] cursor-pointer ${
                      authTab === 'signup'
                        ? 'border-[#F5C84C] bg-[#302815] text-[#F5C84C]'
                        : 'border-[#181822] bg-[#161722] text-[#F4EBDD]/70 hover:text-white'
                    }`}
                  >
                    {lang === 'id' ? 'DAFTAR BARU' : 'SIGN UP'}
                  </button>
                  {!supabaseReady && (
                    <span className="font-mono-keeb text-[10px] text-[#F4EBDD]/55 ml-auto">
                      {lang === 'id'
                        ? 'Fallback lokal aktif (env Supabase opsional)'
                        : 'Local fallback active (Supabase env optional)'}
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
                    className="rounded-xl border-2 border-[#181822] bg-[#161722] px-3 py-2 font-mono-keeb text-xs text-white placeholder:text-[#F4EBDD]/35 focus:outline-none focus:border-[#57DCE0]"
                  />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={cloudPassword}
                    onChange={(e) => setCloudPassword(e.target.value)}
                    placeholder={lang === 'id' ? 'Kata sandi (min 6)' : 'Password (min 6)'}
                    autoComplete={authTab === 'signup' ? 'new-password' : 'current-password'}
                    className="rounded-xl border-2 border-[#181822] bg-[#161722] px-3 py-2 font-mono-keeb text-xs text-white placeholder:text-[#F4EBDD]/35 focus:outline-none focus:border-[#57DCE0]"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono-keeb text-[10px] text-[#F4EBDD]/65">
                    {lang === 'id'
                      ? 'Login otomatis menggabungkan progres Tamu & Cloud (Auto-Merge).'
                      : 'Login automatically merges Guest & Cloud progress.'}
                  </span>
                  <button
                    type="submit"
                    disabled={cloudBusy}
                    className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#181822] bg-[#57DCE0] px-4 py-2 font-pixel text-[10px] text-[#181822] cursor-pointer hover:brightness-105 disabled:opacity-60"
                  >
                    <Cloud className="w-3.5 h-3.5" />
                    <span>
                      {cloudBusy
                        ? lang === 'id'
                          ? 'Memproses...'
                          : 'Working...'
                        : authTab === 'signup'
                        ? lang === 'id'
                          ? 'Daftar & Sync'
                          : 'Sign Up & Sync'
                        : lang === 'id'
                        ? 'Masuk & Gabung'
                        : 'Sign In & Merge'}
                    </span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
