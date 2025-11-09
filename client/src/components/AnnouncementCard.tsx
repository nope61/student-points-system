import { Sparkles, Trophy, Key } from "lucide-react";
import { Card } from "@/components/ui/card";

interface AnnouncementCardProps {
  announcement: {
    id: number;
    studentName: string;
    badgeName: string;
    badgeRarity: string;
    badgeQuality: string;
    keyType: string;
    keyQuality: string;
    createdAt: Date | string;
  };
}

const rarityColors = {
  COMMON: "from-gray-400 to-gray-600",
  UNCOMMON: "from-green-400 to-green-600",
  RARE: "from-blue-400 to-blue-600",
  EPIC: "from-purple-400 to-purple-600",
  LEGENDARY: "from-yellow-400 to-yellow-600",
  MYTHICAL: "from-pink-400 to-pink-600",
  ONE_ABOVE_ALL: "from-red-400 via-purple-500 to-blue-600",
};

const qualityColors = {
  STANDARD: "text-gray-600",
  GOLD: "text-yellow-500",
  RAINBOW: "text-purple-500",
  ASTRAL: "text-cyan-500",
};

const rarityLabels: Record<string, string> = {
  COMMON: "普通",
  UNCOMMON: "非凡",
  RARE: "稀有",
  EPIC: "史詩",
  LEGENDARY: "傳說",
  MYTHICAL: "神話",
  ONE_ABOVE_ALL: "至高無上",
};

const qualityLabels: Record<string, string> = {
  STANDARD: "標準",
  GOLD: "金色",
  RAINBOW: "彩虹",
  ASTRAL: "星塵",
};

const keyTypeLabels: Record<string, string> = {
  BRONZE: "銅",
  SILVER: "銀",
  GOLD: "金",
};

const keyQualityLabels: Record<string, string> = {
  STANDARD: "標準",
  GOLD: "金色",
  RAINBOW: "彩虹",
  ASTRAL: "星塵",
};

export default function AnnouncementCard({ announcement }: AnnouncementCardProps) {
  const gradientClass = rarityColors[announcement.badgeRarity as keyof typeof rarityColors] || rarityColors.COMMON;
  const qualityColorClass = qualityColors[announcement.badgeQuality as keyof typeof qualityColors] || qualityColors.STANDARD;
  
  const timeAgo = (date: Date | string) => {
    const now = new Date();
    const diff = now.getTime() - new Date(date).getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    
    if (days > 0) return `${days}天前`;
    if (hours > 0) return `${hours}小時前`;
    if (minutes > 0) return `${minutes}分鐘前`;
    return "剛剛";
  };

  return (
    <Card className={`p-4 bg-gradient-to-r ${gradientClass} text-white shadow-lg animate-in fade-in slide-in-from-bottom-2 duration-500`}>
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 mt-1">
          <Sparkles className="w-6 h-6" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <Trophy className="w-4 h-4" />
            <span className="font-bold text-sm">稀有獲得！</span>
            <span className="text-xs opacity-80 ml-auto">{timeAgo(announcement.createdAt)}</span>
          </div>
          <p className="text-sm mb-2">
            <span className="font-semibold">{announcement.studentName}</span> 使用
            <Key className="w-3 h-3 inline mx-1" />
            <span className="font-medium">
              {keyQualityLabels[announcement.keyQuality]}{keyTypeLabels[announcement.keyType]}鑰匙
            </span>
            {" "}抽到了
          </p>
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`font-bold text-base ${qualityColorClass} drop-shadow-lg`}>
              【{qualityLabels[announcement.badgeQuality]}】
            </span>
            <span className="font-bold text-base drop-shadow-lg">
              {announcement.badgeName}
            </span>
            <span className="text-xs px-2 py-0.5 bg-white/20 rounded-full">
              {rarityLabels[announcement.badgeRarity]}
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
}
