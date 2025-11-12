import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { APP_LOGO, APP_TITLE } from "@/const";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, LogOut, Target, Plus, Edit, Trash2 } from "lucide-react";
import { Link, useLocation } from "wouter";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

export default function AchievementManagement() {
  const { user, logout } = useAuth();
  const [, setLocation] = useLocation();

  // Redirect if not authenticated
  if (!user) {
    setLocation("/");
    return null;
  }

  const { data: achievementTemplates, isLoading } = trpc.achievements.getAllTemplates.useQuery();

  const categoryNames: Record<string, string> = {
    COLLECTOR: "收藏家",
    CONNOISSEUR: "鑑賞家",
    MILESTONE: "里程碑",
    ULTIMATE_LEGEND: "終極傳說"
  };

  const categoryColors: Record<string, string> = {
    COLLECTOR: "bg-blue-500",
    CONNOISSEUR: "bg-purple-500",
    MILESTONE: "bg-green-500",
    ULTIMATE_LEGEND: "bg-red-500"
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "COLLECTOR":
        return "📦";
      case "CONNOISSEUR":
        return "🎨";
      case "MILESTONE":
        return "🏆";
      case "ULTIMATE_LEGEND":
        return "👑";
      default:
        return "🎯";
    }
  };

  const getRewardIcon = (rewardType: string) => {
    switch (rewardType) {
      case "POINTS":
        return "💰";
      case "GOLDEN_TALISMAN":
        return "🎯";
      case "RAINBOW_STONE":
        return "💎";
      default:
        return "🎁";
    }
  };

  const getRewardText = (rewardType: string) => {
    switch (rewardType) {
      case "POINTS":
        return "積分";
      case "GOLDEN_TALISMAN":
        return "金符";
      case "RAINBOW_STONE":
        return "彩石";
      default:
        return "獎勵";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
      <header className="bg-white/80 backdrop-blur-sm shadow-sm border-b sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-3">
            {APP_LOGO && (
              <img src={APP_LOGO} alt="Logo" className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg" />
            )}
            <h1 className="text-lg sm:text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              {APP_TITLE}
            </h1>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <span className="hidden sm:inline text-sm text-muted-foreground">
              管理員：{user.name}
            </span>
            <Button variant="outline" size="sm" onClick={() => logout()}>
              <LogOut className="w-4 h-4 mr-2" />
              登出
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-4 mb-6">
            <Link href="/admin">
              <Button variant="outline" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                返回控制台
              </Button>
            </Link>
          </div>

          <div className="mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-3xl sm:text-4xl font-bold mb-2 bg-gradient-to-r from-purple-600 via-pink-600 to-rose-600 bg-clip-text text-transparent flex items-center gap-3">
                  <Target className="w-8 h-8 text-purple-600" />
                  成就管理系統
                </h2>
                <p className="text-muted-foreground">管理所有成就模板，設定成就條件和獎勵。</p>
              </div>
              <Button
                onClick={() => toast.info("新增成就功能開發中...")}
                className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
              >
                <Plus className="w-4 h-4 mr-2" />
                新增成就
              </Button>
            </div>
          </div>

          {isLoading && (
            <div className="text-center py-12">
              <p className="text-muted-foreground">載入中...</p>
            </div>
          )}

          {achievementTemplates && achievementTemplates.length === 0 && (
            <Card className="border-2 border-dashed">
              <CardContent className="py-12 text-center">
                <Target className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground">尚無成就模板</p>
              </CardContent>
            </Card>
          )}

          {achievementTemplates && achievementTemplates.length > 0 && (
            <div className="space-y-6">
              {Object.entries(categoryNames).map(([category, categoryName]) => {
                const categoryAchievements = achievementTemplates.filter(
                  (a) => a.category === category
                );

                if (categoryAchievements.length === 0) return null;

                return (
                  <div key={category}>
                    <div className="flex items-center gap-2 mb-4">
                      <Badge className={`${categoryColors[category]} text-white`}>
                        {categoryName}
                      </Badge>
                      <span className="text-sm text-muted-foreground">
                        {categoryAchievements.length} 個成就
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {categoryAchievements.map((achievement) => (
                        <Card key={achievement.id} className="hover:shadow-lg transition-shadow">
                          <CardHeader className="pb-3">
                            <CardTitle className="text-lg flex items-center justify-between">
                              <span className="flex items-center gap-2">
                                {getCategoryIcon(achievement.category)}
                                {achievement.name}
                              </span>
                              <div className="flex items-center gap-1">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => toast.info("編輯成就功能開發中...")}
                                >
                                  <Edit className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => toast.info("刪除成就功能開發中...")}
                                >
                                  <Trash2 className="w-4 h-4 text-red-500" />
                                </Button>
                              </div>
                            </CardTitle>
                          </CardHeader>
                          <CardContent>
                            <p className="text-sm text-muted-foreground mb-3">
                              {achievement.description}
                            </p>
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-muted-foreground">目標：{achievement.targetValue}</span>
                              <span className="font-medium">
                                {getRewardIcon(achievement.rewardType)} {achievement.rewardAmount} {getRewardText(achievement.rewardType)}
                              </span>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      <footer className="bg-white/80 backdrop-blur-sm border-t mt-20">
        <div className="container mx-auto px-4 py-6 text-center text-sm text-muted-foreground">
          <p>© 2025 {APP_TITLE}. 讓學習更有動力。</p>
        </div>
      </footer>
    </div>
  );
}
