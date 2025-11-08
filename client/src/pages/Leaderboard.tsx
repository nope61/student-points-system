import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Trophy, Medal, Award, Crown } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Leaderboard() {
  const { id } = useParams();
  const [, navigate] = useLocation();
  const studentId = parseInt(id || "0");

  // Fetch leaderboard data
  const { data: pointsLeaderboard, isLoading: pointsLoading } = trpc.leaderboard.getPointsLeaderboard.useQuery();
  const { data: badgeLeaderboard, isLoading: badgeLoading } = trpc.leaderboard.getBadgeCollectionLeaderboard.useQuery();
  const { data: rareLeaderboard, isLoading: rareLoading } = trpc.leaderboard.getRareBadgeLeaderboard.useQuery();

  // Get current student's rank in each leaderboard
  const pointsRank = pointsLeaderboard?.findIndex((s) => s.id === studentId) ?? -1;
  const badgeRank = badgeLeaderboard?.findIndex((s) => s.id === studentId) ?? -1;
  const rareRank = rareLeaderboard?.findIndex((s) => s.id === studentId) ?? -1;

  const getRankIcon = (rank: number) => {
    if (rank === 0) return <Crown className="w-6 h-6 text-yellow-500" />;
    if (rank === 1) return <Medal className="w-6 h-6 text-gray-400" />;
    if (rank === 2) return <Award className="w-6 h-6 text-amber-600" />;
    return <Trophy className="w-5 h-5 text-purple-400" />;
  };

  const getRankBgColor = (rank: number, isCurrentStudent: boolean) => {
    if (isCurrentStudent) return "bg-purple-100 border-purple-400 border-2";
    if (rank === 0) return "bg-gradient-to-r from-yellow-50 to-amber-50";
    if (rank === 1) return "bg-gradient-to-r from-gray-50 to-slate-50";
    if (rank === 2) return "bg-gradient-to-r from-amber-50 to-orange-50";
    return "bg-white";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 py-4 sm:py-8 px-4">
      <div className="container max-w-4xl mx-auto">
        {/* 頁首 */}
        <div className="flex items-center justify-between mb-6 sm:mb-8">
          <Button
            variant="ghost"
            onClick={() => navigate(`/student/${studentId}`)}
            className="gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            返回
          </Button>
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 sm:w-6 sm:h-6 text-purple-600" />
            <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              排行榜
            </h1>
          </div>
          <div className="w-16 sm:w-20"></div>
        </div>

        {/* 排行榜標籤 */}
        <Tabs defaultValue="points" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="points" className="text-xs sm:text-sm">積分排名</TabsTrigger>
            <TabsTrigger value="badges" className="text-xs sm:text-sm">徽章收藏</TabsTrigger>
            <TabsTrigger value="rare" className="text-xs sm:text-sm">稀有徽章</TabsTrigger>
          </TabsList>

          {/* 積分排行榜 */}
          <TabsContent value="points">
            <Card className="bg-white/80 backdrop-blur-sm border-purple-200">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="text-lg sm:text-xl">積分排行榜</span>
                  {pointsRank >= 0 && (
                    <span className="text-sm text-purple-600">
                      你的排名: 第 {pointsRank + 1} 名
                    </span>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {pointsLoading ? (
                  <div className="text-center py-8 text-gray-500">載入中...</div>
                ) : pointsLeaderboard && pointsLeaderboard.length > 0 ? (
                  <div className="space-y-2 sm:space-y-3">
                    {pointsLeaderboard.map((student, index) => (
                      <div
                        key={student.id}
                        className={`flex items-center gap-3 sm:gap-4 p-3 sm:p-4 rounded-lg transition-all ${getRankBgColor(
                          index,
                          student.id === studentId
                        )}`}
                      >
                        <div className="flex items-center justify-center w-8 sm:w-10">
                          {getRankIcon(index)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-semibold text-sm sm:text-base text-gray-800 truncate">
                            {student.name}
                          </div>
                          <div className="text-xs sm:text-sm text-gray-500">{student.studentNumber}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-lg sm:text-xl font-bold text-purple-600">
                            {student.currentPoints}
                          </div>
                          <div className="text-xs text-gray-500">積分</div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">暫無排名數據</div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* 徽章收藏排行榜 */}
          <TabsContent value="badges">
            <Card className="bg-white/80 backdrop-blur-sm border-purple-200">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="text-lg sm:text-xl">徽章收藏排行榜</span>
                  {badgeRank >= 0 && (
                    <span className="text-sm text-purple-600">
                      你的排名: 第 {badgeRank + 1} 名
                    </span>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {badgeLoading ? (
                  <div className="text-center py-8 text-gray-500">載入中...</div>
                ) : badgeLeaderboard && badgeLeaderboard.length > 0 ? (
                  <div className="space-y-2 sm:space-y-3">
                    {badgeLeaderboard.map((student, index) => (
                      <div
                        key={student.id}
                        className={`flex items-center gap-3 sm:gap-4 p-3 sm:p-4 rounded-lg transition-all ${getRankBgColor(
                          index,
                          student.id === studentId
                        )}`}
                      >
                        <div className="flex items-center justify-center w-8 sm:w-10">
                          {getRankIcon(index)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-semibold text-sm sm:text-base text-gray-800 truncate">
                            {student.name}
                          </div>
                          <div className="text-xs sm:text-sm text-gray-500">{student.studentNumber}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-lg sm:text-xl font-bold text-purple-600">
                            {student.badgeCount}
                          </div>
                          <div className="text-xs text-gray-500">個徽章</div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">暫無排名數據</div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* 稀有徽章排行榜 */}
          <TabsContent value="rare">
            <Card className="bg-white/80 backdrop-blur-sm border-purple-200">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="text-lg sm:text-xl">稀有徽章排行榜</span>
                  {rareRank >= 0 && (
                    <span className="text-sm text-purple-600">
                      你的排名: 第 {rareRank + 1} 名
                    </span>
                  )}
                </CardTitle>
                <p className="text-xs sm:text-sm text-gray-500 mt-2">
                  統計史詩、傳說、神話、至高無上稀有度的徽章
                </p>
              </CardHeader>
              <CardContent>
                {rareLoading ? (
                  <div className="text-center py-8 text-gray-500">載入中...</div>
                ) : rareLeaderboard && rareLeaderboard.length > 0 ? (
                  <div className="space-y-2 sm:space-y-3">
                    {rareLeaderboard.map((student, index) => (
                      <div
                        key={student.id}
                        className={`flex items-center gap-3 sm:gap-4 p-3 sm:p-4 rounded-lg transition-all ${getRankBgColor(
                          index,
                          student.id === studentId
                        )}`}
                      >
                        <div className="flex items-center justify-center w-8 sm:w-10">
                          {getRankIcon(index)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-semibold text-sm sm:text-base text-gray-800 truncate">
                            {student.name}
                          </div>
                          <div className="text-xs sm:text-sm text-gray-500">{student.studentNumber}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-lg sm:text-xl font-bold text-purple-600">
                            {student.rareBadgeCount}
                          </div>
                          <div className="text-xs text-gray-500">個稀有徽章</div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">暫無排名數據</div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
