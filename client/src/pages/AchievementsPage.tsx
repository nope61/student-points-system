import { useParams, Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, Award, Trophy, Star, Crown } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function AchievementsPage() {
  const params = useParams();
  const studentId = params.id ? parseInt(params.id) : null;

  const { data: achievements, isLoading, error } = trpc.achievements.getStudentAchievements.useQuery(
    { studentId: studentId! },
    { enabled: !!studentId }
  );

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

  const getCompletionStatus = (completed: number) => {
    if (completed === 1) return { text: "已完成", color: "bg-green-100 text-green-700" };
    return { text: "未開始", color: "bg-gray-100 text-gray-700" };
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 p-6">
        <div className="container max-w-6xl mx-auto">
          <p className="text-center text-lg">載入中...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 p-6">
        <div className="container max-w-6xl mx-auto">
          <p className="text-center text-red-600">載入失敗：{error.message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 p-6">
      <div className="container max-w-6xl mx-auto">
        <Link href={`/student/${studentId}`}>
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            返回學生頁面
          </Button>
        </Link>

        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-purple-700 mb-2 flex items-center justify-center gap-3">
            <Trophy className="w-10 h-10" />
            我的成就
          </h1>
          <p className="text-gray-600">完成成就獲得豐厚獎勵！</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {achievements && achievements.length > 0 ? (
            achievements.map((achievement: any) => {
              const status = getCompletionStatus(achievement.isCompleted);
              const progress = (achievement.currentProgress / achievement.targetValue) * 100;

              return (
                <Card key={achievement.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge className={categoryColors[achievement.category]}>
                            {categoryNames[achievement.category]}
                          </Badge>
                          <Badge className={status.color}>{status.text}</Badge>
                        </div>
                        <CardTitle className="text-xl">{achievement.name}</CardTitle>
                        <p className="text-sm text-muted-foreground mt-1">
                          {achievement.description}
                        </p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between text-sm mb-2">
                          <span className="text-muted-foreground">進度</span>
                          <span className="font-semibold">
                            {achievement.currentProgress} / {achievement.targetValue}
                          </span>
                        </div>
                        <Progress value={progress} className="h-2" />
                      </div>

                      <div className="flex items-center justify-between p-3 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg">
                        <span className="text-sm font-medium text-gray-700">獎勵</span>
                        <div className="flex items-center gap-2">
                          <span className="text-2xl">{getRewardIcon(achievement.rewardType)}</span>
                          <span className="font-bold text-lg text-orange-600">
                            {achievement.rewardAmount} {getRewardText(achievement.rewardType)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          ) : (
            <div className="col-span-2 text-center py-12">
              <p className="text-gray-500">暫無成就數據</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
