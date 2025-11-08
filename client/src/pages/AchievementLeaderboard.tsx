import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Trophy, Medal, Award } from "lucide-react";
import { useLocation, useParams } from "wouter";

export default function AchievementLeaderboard() {
  const [, setLocation] = useLocation();
  const params = useParams();
  const currentStudentId = params.id ? parseInt(params.id) : undefined;

  const { data: leaderboard, isLoading } = trpc.achievements.leaderboard.useQuery();

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="h-8 w-8 text-yellow-500" />;
      case 2:
        return <Medal className="h-8 w-8 text-gray-400" />;
      case 3:
        return <Award className="h-8 w-8 text-amber-600" />;
      default:
        return <span className="text-2xl font-bold text-gray-500">#{rank}</span>;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 p-4">
      <div className="container mx-auto max-w-4xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => currentStudentId ? setLocation(`/student/${currentStudentId}`) : setLocation("/")}
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-purple-600">成就排行榜</h1>
              <p className="text-gray-600">查看所有學生的成就完成情況</p>
            </div>
          </div>
        </div>

        {/* Leaderboard */}
        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-gray-500">載入中...</p>
          </div>
        ) : leaderboard && leaderboard.length > 0 ? (
          <div className="space-y-3">
            {leaderboard.map((student: any, index: number) => {
              const rank = index + 1;
              const isCurrentStudent = currentStudentId && student.id === currentStudentId;

              return (
                <Card
                  key={student.id}
                  className={`p-6 transition-all duration-200 ${
                    isCurrentStudent
                      ? "border-4 border-purple-500 shadow-xl bg-purple-50"
                      : rank <= 3
                      ? "border-2 border-yellow-300 shadow-lg"
                      : "hover:shadow-md"
                  }`}
                >
                  <div className="flex items-center gap-6">
                    {/* Rank Icon */}
                    <div className="flex-shrink-0 w-16 flex items-center justify-center">
                      {getRankIcon(rank)}
                    </div>

                    {/* Student Info */}
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-bold">{student.name}</h3>
                        <Badge variant="outline">{student.studentNumber}</Badge>
                        {isCurrentStudent && (
                          <Badge className="bg-purple-500">你</Badge>
                        )}
                      </div>

                      <div className="flex items-center gap-6 text-sm">
                        <div>
                          <span className="text-gray-500">完成數：</span>
                          <span className="font-bold text-purple-600 ml-1">
                            {student.completedCount}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-500">總成就數：</span>
                          <span className="font-medium ml-1">
                            {student.totalAchievements}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-500">完成率：</span>
                          <span className="font-bold text-green-600 ml-1">
                            {student.completionRate || 0}%
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="flex-shrink-0 w-32">
                      <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            rank === 1
                              ? "bg-gradient-to-r from-yellow-400 to-yellow-600"
                              : rank === 2
                              ? "bg-gradient-to-r from-gray-300 to-gray-500"
                              : rank === 3
                              ? "bg-gradient-to-r from-amber-400 to-amber-600"
                              : "bg-gradient-to-r from-purple-400 to-purple-600"
                          }`}
                          style={{ width: `${student.completionRate || 0}%` }}
                        />
                      </div>
                      <p className="text-xs text-center mt-1 text-gray-500">
                        {student.completionRate || 0}%
                      </p>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card className="p-12 text-center">
            <p className="text-gray-500">暫無成就數據</p>
          </Card>
        )}
      </div>
    </div>
  );
}
