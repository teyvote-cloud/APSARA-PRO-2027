import React from "react";
import {
  BookOpen,
  Bot,
  Crown,
  Flame,
  Globe,
  GraduationCap,
  Heart,
  Megaphone,
  Mic,
  Radio,
  Search,
  Smile,
  Sparkles,
  Store,
  Trophy,
  User,
  Wand2,
} from "lucide-react";
import voiceChildKhmer from "../assets/images/voice_child_khmer_1798101524279.jpg";
import voiceElderKhmer from "../assets/images/voice_elder_khmer_1798101531974.jpg";
import voiceFemaleMature from "../assets/images/voice_female_mature_1798101523121.jpg";
import voiceFemaleYoung from "../assets/images/voice_female_young_1798101523607.jpg";
import voiceMaleMature from "../assets/images/voice_male_mature_1798101524676.jpg";
import voiceMaleYoung from "../assets/images/voice_male_young_1798101524562.jpg";
import {
  getVoiceAvatarMeta,
  type MinimalVoiceForAvatar,
  type VoiceAvatarArchetype,
  type VoiceAvatarIconKey,
} from "../utils/voiceAvatars";

const ARCHETYPE_PORTRAITS: Record<VoiceAvatarArchetype, string> = {
  "female-young": voiceFemaleYoung,
  "female-mature": voiceFemaleMature,
  "male-young": voiceMaleYoung,
  "male-mature": voiceMaleMature,
  elder: voiceElderKhmer,
  child: voiceChildKhmer,
};

function renderAvatarIcon(key: VoiceAvatarIconKey, className: string) {
  switch (key) {
    case "bot":
      return <Bot className={className} />;
    case "flame":
      return <Flame className={className} />;
    case "wand":
      return <Wand2 className={className} />;
    case "search":
      return <Search className={className} />;
    case "megaphone":
      return <Megaphone className={className} />;
    case "trophy":
      return <Trophy className={className} />;
    case "radio":
      return <Radio className={className} />;
    case "smile":
      return <Smile className={className} />;
    case "store":
      return <Store className={className} />;
    case "graduation":
      return <GraduationCap className={className} />;
    case "crown":
      return <Crown className={className} />;
    case "book":
      return <BookOpen className={className} />;
    case "globe":
      return <Globe className={className} />;
    case "heart":
      return <Heart className={className} />;
    case "sparkles":
      return <Sparkles className={className} />;
    case "mic":
      return <Mic className={className} />;
    default:
      return <User className={className} />;
  }
}

export type VoiceAvatarSize = "xs" | "sm" | "md" | "lg";

const SIZE_STYLES: Record<
  VoiceAvatarSize,
  {
    box: string;
    badge: string;
    badgeIcon: string;
    emblemIcon: string;
  }
> = {
  xs: {
    box: "w-7 h-7 rounded-lg",
    badge: "w-3.5 h-3.5 -bottom-0.5 -right-0.5",
    badgeIcon: "w-2 h-2",
    emblemIcon: "w-4 h-4",
  },
  sm: {
    box: "w-9 h-9 rounded-lg",
    badge: "w-4 h-4 -bottom-0.5 -right-0.5",
    badgeIcon: "w-2.5 h-2.5",
    emblemIcon: "w-5 h-5",
  },
  md: {
    box: "w-12 h-12 rounded-xl",
    badge: "w-5 h-5 -bottom-1 -right-1",
    badgeIcon: "w-2.5 h-2.5",
    emblemIcon: "w-6 h-6",
  },
  lg: {
    box: "w-14 h-14 rounded-xl",
    badge: "w-5 h-5 -bottom-1 -right-1",
    badgeIcon: "w-3 h-3",
    emblemIcon: "w-7 h-7",
  },
};

interface VoiceAvatarBadgeProps {
  voice: MinimalVoiceForAvatar;
  size?: VoiceAvatarSize;
  isPlaying?: boolean;
  showRoleBadge?: boolean;
  className?: string;
}

export const VoiceAvatarBadge: React.FC<VoiceAvatarBadgeProps> = ({
  voice,
  size = "md",
  isPlaying = false,
  showRoleBadge = true,
  className = "",
}) => {
  const meta = getVoiceAvatarMeta(voice);
  const sz = SIZE_STYLES[size];
  const portraitSrc = ARCHETYPE_PORTRAITS[meta.archetype];

  return (
    <div
      className={`relative shrink-0 select-none ${sz.box} ${className}`}
      title={`${voice.name} · ${meta.roleBadgeTitle}`}
    >
      <div
        className={`w-full h-full ${sz.box} overflow-hidden border ring-1 ${
          isPlaying
            ? "ring-2 ring-amber-400 border-amber-300 shadow-[0_0_16px_rgba(245,158,11,0.45)]"
            : meta.ringClass
        } bg-gradient-to-br ${meta.bgGradientClass} flex items-center justify-center transition-all`}
      >
        {meta.useEmblemArt ? (
          <div className="relative flex items-center justify-center w-full h-full">
            {renderAvatarIcon(
              meta.iconKey,
              `${sz.emblemIcon} text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)]`
            )}
          </div>
        ) : (
          <img
            src={portraitSrc}
            alt={`រូបតំណាងសំឡេង ${voice.name}`}
            referrerPolicy="no-referrer"
            loading="lazy"
            className={`w-full h-full object-cover object-top ${meta.portraitFilterClass}`}
          />
        )}

        {isPlaying && (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-slate-950/45 flex items-end justify-center gap-0.5 pb-1.5"
          >
            <span className="w-0.5 h-2.5 bg-amber-300 rounded-full animate-pulse" />
            <span className="w-0.5 h-4 bg-amber-400 rounded-full animate-pulse [animation-delay:120ms]" />
            <span className="w-0.5 h-3 bg-amber-200 rounded-full animate-pulse [animation-delay:240ms]" />
          </div>
        )}
      </div>

      {showRoleBadge && (
        <span
          aria-hidden="true"
          className={`absolute ${sz.badge} rounded-full ${meta.badgeBgClass} ${meta.badgeTextClass} border border-[#0B0E14] shadow-md flex items-center justify-center`}
        >
          {renderAvatarIcon(meta.iconKey, sz.badgeIcon)}
        </span>
      )}
    </div>
  );
};
