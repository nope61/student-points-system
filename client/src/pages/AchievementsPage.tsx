import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { APP_TITLE } from "@/const";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, Home, Trophy, Lock } from "lucide-react";
import { Link, useParams } from "wouter";

export default function AchievementsPage() {
  const { studentId } = useParams();
  const { data: achievements, isLoading } = trpc.achievements.getStudentAchievements.useQuery(
    { studentId: Number(studentId) },
    { enabled: !!studentId }
  );

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "COLLECTOR":
        return "bg-blue-500";
      case "CONNOISSEUR":
        return "bg-purple-500";
      case "MILESTONE":
        return "bg-green-500";
      case "ULTIMATE_LEGEND":
        return "bg-orange-500";
      default:
        return "bg-gray-500";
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

  const getRewardLevelColor = (level: number) => {
    switch (level) {
      case 1:
        return "bg-gray-100 text-gray-700";
      case 2:
        return "bg-blue-100 text-blue-700";
      case 3:
        return "bg-purple-100 text-purple-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-900 mx-auto"></div>
          <p className="mt-4 text-purple-900">載入中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100">
      <header className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href={`/student/${studentId}`}>
              <Button variant="ghost" size="icon">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <Link href="/">
              <Button variant="ghost" size="icon">
                <Home className="w-5 h-5" />
              </Button>
            </Link>
            <h1 className="text-2xl font-bold text-purple-900">{APP_TITLE}</h1>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <h2 className="text-3xl font-bold text-purple-900 mb-2">我的成就</h2>
          <p className="text-muted-foreground">查看你的成就完成情況和獎勵</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {achievements?.map((achievement: any) => {
            const progressPercentage = achievement.targetValue > 0
              ? Math.min((achievement.currentProgress / achievement.targetValue) * 100, 100)
              : 0;
            const isCompleted = achievement.isCompleted === 1;

            return (
              <Card
                key={achievement.id}
                className={`${
                  isCompleted
                    ? "border-2 border-green-500 bg-green-50"
                    : "border-2 border-gray-200"
                }`}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge className={getCategoryColor(achievement.category)}>
                          {getCategoryName(achievement.category)}
                        </Badge>
                        {isCompleted && (
                          <Badge className="bg-green-500">
                            <Trophy className="w-3 h-3 mr-1" />
                            已完成
                          </Badge>
                        )}
                        {!isCompleted && progressPercentage === 0 && (
                          <Badge variant="outline">
                            <Lock className="w-3 h-3 mr-1" />
                            未開始
                          </Badge>
                        )}
                      </div>
                      <CardTitle className="text-xl">{achievement.name}</CardTitle>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    {achievement.description}
                  </p>

                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-muted-foreground">進度</span>
                        <span className="font-medium">
                          {achievement.currentProgress} / {achievement.targetValue}
                        </span>
                      </div>
                      <Progress value={progressPercentage} className="h-2" />
                    </div>

                    <div className="pt-3 border-t">
                      <p className="text-sm font-medium mb-2">獎勵：</p>
                      <div className="flex flex-wrap gap-2">
                        <Badge className={getRewardLevelColor(achievement.rewardLevel)}>
                          Level {achievement.rewardLevel}
                        </Badge>
                        <span className="text-sm text-muted-foreground">
                          {achievement.rewardType === 'POINTS' && `${achievement.rewardAmount}積分`}
                          {achievement.rewardType === 'GOLDEN_KEY' && `${achievement.rewardAmount}個金鑰匙`}
                          {achievement.rewardType === 'PHYSICAL_REWARD' && `實體獎品 Tier ${achievement.rewardAmount}`}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {achievements?.length === 0 && (
          <Card>
            <CardContent className="py-12 text-center">
              <Trophy className="w-16 h-16 mx-auto text-gray-400 mb-4" />
              <p className="text-lg text-muted-foreground">暫無成就記錄</p>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
