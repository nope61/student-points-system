import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Trophy, Sparkles } from "lucide-react";

interface Achievement {
  id: number;
  code: string;
  name: string;
  description: string;
  category: string;
  rewardLevel: number;
  rewardType: string;
  rewardAmount: number;
}

interface AchievementUnlockModalProps {
  achievements: Achievement[];
  onClose: () => void;
}

export function AchievementUnlockModal({ achievements, onClose }: AchievementUnlockModalProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isOpen, setIsOpen] = useState(true);

  useEffect(() => {
    if (achievements.length === 0) {
      setIsOpen(false);
      return;
    }

    // Auto-advance to next achievement after 3 seconds
    if (currentIndex < achievements.length - 1) {
      const timer = setTimeout(() => {
        setCurrentIndex(currentIndex + 1);
      }, 3000);
      return () => clearTimeout(timer);
    } else {
      // Close modal after showing last achievement
      const timer = setTimeout(() => {
        setIsOpen(false);
        onClose();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [currentIndex, achievements.length, onClose]);

  if (achievements.length === 0 || !isOpen) return null;

  const achievement = achievements[currentIndex];

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "COLLECTOR":
        return "from-blue-500 to-blue-700";
      case "CONNOISSEUR":
        return "from-purple-500 to-purple-700";
      case "MILESTONE":
        return "from-green-500 to-green-700";
      case "ULTIMATE_LEGEND":
        return "from-orange-500 to-orange-700";
      default:
        return "from-gray-500 to-gray-700";
    }
  };

  const getCategoryName = (category: string) => {
    switch (category) {
      case "COLLECTOR":
        return "收藏家";
      case "CONNOISSEUR":
        return "鑑賞家";
      case "MILESTONE":
        return "里程碑";
      case "ULTIMATE_LEGEND":
        return "終極傳說";
      default:
        return category;
    }
  };

  const getRewardIcon = (rewardType: string) => {
    switch (rewardType) {
      case "POINTS":
        return "💰";
      case "BRONZE_KEY":
      case "SILVER_KEY":
        return "🗝️";
      case "GOLDEN_TALISMAN":
        return "🎯";
      case "RAINBOW_STONE":
        return "💎";
      case "PHYSICAL_REWARD":
        return "🎁";
      default:
        return "🎁";
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      if (!open) {
        setIsOpen(false);
        onClose();
      }
    }}>
      <DialogContent className="sm:max-w-md">
        <div className={`absolute inset-0 bg-gradient-to-br ${getCategoryColor(achievement.category)} opacity-10 rounded-lg animate-pulse`} />
        
        <DialogHeader className="relative">
          <div className="flex items-center justify-center mb-4">
            <div className="relative">
              <Trophy className="w-20 h-20 text-yellow-500 animate-bounce" />
              <Sparkles className="w-8 h-8 text-yellow-300 absolute -top-2 -right-2 animate-spin" />
            </div>
          </div>
          <DialogTitle className="text-center text-2xl font-bold">
            🎉 成就解鎖！
          </DialogTitle>
        </DialogHeader>

        <div className="relative space-y-4 py-4">
          <div className={`inline-block px-3 py-1 rounded-full bg-gradient-to-r ${getCategoryColor(achievement.category)} text-white text-sm font-medium`}>
            {getCategoryName(achievement.category)}
          </div>

          <h3 className="text-xl font-bold">{achievement.name}</h3>
          <p className="text-gray-600">{achievement.description}</p>

          <div className="bg-yellow-50 border-2 border-yellow-300 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">獎勵</span>
              <div className="flex items-center gap-2">
                <span className="text-2xl">{getRewardIcon(achievement.rewardType)}</span>
                <span className="text-lg font-bold text-yellow-700">
                  {achievement.rewardType === "POINTS" 
                    ? `${achievement.rewardAmount}積分`
                    : achievement.rewardType === "PHYSICAL_REWARD"
                    ? `Tier ${achievement.rewardAmount}獎品`
                    : achievement.rewardType === "GOLDEN_TALISMAN"
                    ? `${achievement.rewardAmount}金符`
                    : achievement.rewardType === "RAINBOW_STONE"
                    ? `${achievement.rewardAmount}彩石`
                    : `${achievement.rewardAmount}鑰匙`}
                </span>
              </div>
            </div>
          </div>

          {achievements.length > 1 && (
            <div className="text-center text-sm text-gray-500">
              {currentIndex + 1} / {achievements.length}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
