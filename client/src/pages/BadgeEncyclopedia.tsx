import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, Trophy, Lock, Check, Book } from "lucide-react";
import { useLocation, useParams } from "wouter";
import { toast } from "sonner";
import { useEffect, useState } from "react";

type Rarity = "COMMON" | "UNCOMMON" | "RARE" | "EPIC" | "LEGENDARY" | "MYTHICAL" | "ONE_ABOVE_ALL";

const rarityColors: Record<Rarity, string> = {
  COMMON: "from-gray-400 to-gray-600",
  UNCOMMON: "from-green-400 to-green-600",
  RARE: "from-blue-400 to-blue-600",
  EPIC: "from-purple-400 to-purple-600",
  LEGENDARY: "from-yellow-400 to-yellow-600",
  MYTHICAL: "from-pink-400 to-pink-600",
  ONE_ABOVE_ALL: "from-red-500 to-orange-500",
};

const rarityNames: Record<Rarity, string> = {
  COMMON: "普通",
  UNCOMMON: "非凡",
  RARE: "稀有",
  EPIC: "史詩",
  LEGENDARY: "傳說",
  MYTHICAL: "神話",
  ONE_ABOVE_ALL: "至高無上",
};

const rarityOrder: Rarity[] = ["COMMON", "UNCOMMON", "RARE", "EPIC", "LEGENDARY", "MYTHICAL", "ONE_ABOVE_ALL"];

const seriesNames: Record<string, string> = {
  "學術之道": "學術之道",
  "運動魂": "運動魂",
  "創意工坊": "創意工坊",
  "服務之星": "服務之星",
  "校園探索": "校園探索",
  "頂級系列": "頂級系列",
};

const seriesOrder = ["學術之道", "運動魂", "創意工坊", "服務之星", "校園探索", "頂級系列"];

export default function BadgeEncyclopedia() {
  const params = useParams();
  const [, navigate] = useLocation();
  const studentId = params.studentId ? parseInt(params.studentId) : null;
  const [selectedSeries, setSelectedSeries] = useState<string | null>(null);

  const { data: student } = trpc.students.getById.useQuery(
    { id: studentId! },
    { enabled: !!studentId }
  );

  const { data: collection } = trpc.gacha.getBadgeCollection.useQuery(
    { studentId: studentId! },
    { enabled: !!studentId }
  );

  useEffect(() => {
    if (!studentId) {
      // 嘗試從session中獲取學生ID
      const storedStudentId = sessionStorage.getItem("studentId");
      if (storedStudentId) {
        navigate(`/badge-encyclopedia/${storedStudentId}`);
      } else {
        toast.error("請先登入");
        navigate("/student-login");
      }
    }
  }, [studentId, navigate]);

  if (!student || !collection) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">載入中...</p>
        </div>
      </div>
    );
  }

  const totalBadges = collection.badges.length;
  const collectedBadges = collection.badges.filter((b) => b.collected).length;
  const collectionRate = totalBadges > 0 ? ((collectedBadges / totalBadges) * 100).toFixed(1) : "0.0";

  // 按系列分組徽章
  const badgesBySeries = collection.badges.reduce((acc, badge) => {
    const series = badge.series || "其他";
    if (!acc[series]) {
      acc[series] = [];
    }
    acc[series].push(badge);
    return acc;
  }, {} as Record<string, typeof collection.badges>);

  // 計算每個系列的收集進度
  const seriesProgress = Object.entries(badgesBySeries).map(([series, badges]) => {
    const total = badges.length;
    const collected = badges.filter((b) => b.collected).length;
    return { series, total, collected, rate: total > 0 ? ((collected / total) * 100).toFixed(1) : "0.0" };
  });

  // 過濾顯示的徽章
  const displayBadges = selectedSeries
    ? badgesBySeries[selectedSeries] || []
    : collection.badges;

  // 按稀有度分組顯示的徽章
  const badgesByRarity = displayBadges.reduce((acc, badge) => {
    const rarity = badge.rarity as Rarity;
    if (!acc[rarity]) {
      acc[rarity] = [];
    }
    acc[rarity].push(badge);
    return acc;
  }, {} as Record<Rarity, typeof displayBadges>);

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 py-8 px-4">
      <div className="container max-w-7xl mx-auto">
        {/* 頁首 */}
        <div className="flex items-center justify-between mb-8">
          <Button
            variant="ghost"
            onClick={() => navigate(`/student/${studentId}`)}
            className="gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            返回
          </Button>
          <div className="flex items-center gap-2">
            <Book className="w-6 h-6 text-purple-600" />
            <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              徽章圖鑑
            </h1>
          </div>
          <div className="w-20"></div>
        </div>

        {/* 學生資訊和整體進度 */}
        <Card className="mb-8 bg-white/80 backdrop-blur-sm border-purple-200">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>{student.name} 的徽章收藏</span>
              <span className="text-xl sm:text-2xl font-bold text-purple-600">{collectionRate}%</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4 mb-4">
              <div className="flex-1">
                <div className="h-4 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-500"
                    style={{ width: `${collectionRate}%` }}
                  ></div>
                </div>
              </div>
              <div className="text-sm text-gray-600">
                {collectedBadges} / {totalBadges}
              </div>
            </div>

            {/* 系列進度統計 */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 mt-6">
              {seriesOrder.map((series) => {
                const progress = seriesProgress.find((p) => p.series === series);
                if (!progress) return null;
                return (
                  <div
                    key={series}
                    className="text-center p-3 bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg cursor-pointer hover:shadow-md transition-all"
                    onClick={() => setSelectedSeries(selectedSeries === series ? null : series)}
                  >
                    <div className="text-sm font-semibold text-purple-700 mb-1">{series}</div>
                    <div className="text-xs text-gray-600">
                      {progress.collected}/{progress.total}
                    </div>
                    <div className="text-lg font-bold text-purple-600">{progress.rate}%</div>
                  </div>
                );
              })}
            </div>

            {/* 系列篩選按鈕 */}
            <div className="flex flex-wrap gap-2 mt-6">
              <Button
                variant={selectedSeries === null ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedSeries(null)}
              >
                全部系列
              </Button>
              {seriesOrder.map((series) => (
                <Button
                  key={series}
                  variant={selectedSeries === series ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedSeries(series)}
                >
                  {series}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* 按稀有度分類顯示徽章 */}
        <div className="space-y-8">
          {rarityOrder.map((rarity) => {
            const badges = badgesByRarity[rarity] || [];
            if (badges.length === 0) return null;

            const collectedCount = badges.filter((b) => b.collected).length;

            return (
              <Card key={rarity} className="bg-white/80 backdrop-blur-sm border-purple-200">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-3 h-3 rounded-full bg-gradient-to-r ${rarityColors[rarity]}`}></div>
                      <span>{rarityNames[rarity]}</span>
                    </div>
                    <span className="text-sm text-gray-600">
                      {collectedCount} / {badges.length}
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {badges.map((badge) => (
                      <div
                        key={badge.id}
                        className={`relative p-4 rounded-lg border-2 transition-all ${
                          badge.collected
                            ? `border-transparent bg-gradient-to-br ${rarityColors[rarity]} text-white shadow-lg`
                            : "border-gray-300 bg-gray-100 opacity-60"
                        }`}
                      >
                        {/* 徽章代碼 */}
                        <div className="text-xs font-mono mb-2 opacity-80">
                          {badge.badgeCode || "N/A"}
                        </div>

                        {/* 徽章名稱 */}
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-bold text-lg">{badge.name}</h3>
                          {badge.collected ? (
                            <Check className="w-5 h-5" />
                          ) : (
                            <Lock className="w-5 h-5 text-gray-400" />
                          )}
                        </div>

                        {/* 徽章描述 */}
                        <p className={`text-sm mb-2 ${badge.collected ? "text-white/90" : "text-gray-600"}`}>
                          {badge.description}
                        </p>

                        {/* 風味文字 */}
                        {badge.flavorText && (
                          <p className={`text-xs italic ${badge.collected ? "text-white/75" : "text-gray-500"}`}>
                            {badge.flavorText}
                          </p>
                        )}

                        {/* 擁有數量 */}
                        {badge.collected && badge.quantity && badge.quantity > 1 && (
                          <div className="absolute top-2 right-2 bg-white/20 backdrop-blur-sm px-2 py-1 rounded-full text-xs font-bold">
                            x{badge.quantity}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
