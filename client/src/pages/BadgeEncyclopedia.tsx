import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, Trophy, Lock, Check, Book, Sparkles } from "lucide-react";
import { useLocation, useParams } from "wouter";
import { toast } from "sonner";
import { useEffect, useState } from "react";

type Rarity = "COMMON" | "UNCOMMON" | "RARE" | "EPIC" | "LEGENDARY" | "MYTHICAL" | "ONE_ABOVE_ALL";
type Quality = "STANDARD" | "GOLD" | "RAINBOW" | "ASTRAL";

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

const qualityNames: Record<Quality, string> = {
  STANDARD: "標準",
  GOLD: "金色",
  RAINBOW: "彩虹",
  ASTRAL: "星塵",
};

const qualityBorders: Record<Quality, string> = {
  STANDARD: "border-2 border-gray-300",
  GOLD: "border-4 border-yellow-400 shadow-lg shadow-yellow-400/50",
  RAINBOW: "border-4 border-transparent bg-gradient-to-r from-red-500 via-yellow-500 via-green-500 via-blue-500 to-purple-500 p-[4px]",
  ASTRAL: "border-4 border-purple-500 shadow-xl shadow-purple-500/70 animate-pulse",
};

const qualityOrder: Quality[] = ["STANDARD", "GOLD", "RAINBOW", "ASTRAL"];

const seriesNames: Record<string, string> = {
  "學術之道": "學術之道",
  "運動魂": "運動魂",
  "創意工坊": "創意工坊",
  "服務之星": "服務之星",
  "校園探索": "校園探索",
  "榮耀殿堂": "榮耀殿堂",
};

const seriesOrder = ["學術之道", "運動魂", "創意工坊", "服務之星", "校園探索", "榮耀殿堂"];

export default function BadgeEncyclopedia() {
  const params = useParams();
  const [, navigate] = useLocation();
  const studentId = params.studentId ? parseInt(params.studentId) : null;
  const [selectedSeries, setSelectedSeries] = useState<string | null>(null);
  const [selectedQuality, setSelectedQuality] = useState<Quality | "ALL">("ALL");

  const { data: student } = trpc.students.getById.useQuery(
    { id: studentId! },
    { enabled: !!studentId }
  );

  // Get all badges
  const { data: allBadges } = trpc.gacha.getAllBadges.useQuery();

  // Get student's collected badges
  const { data: studentBadges } = trpc.gacha.getStudentBadges.useQuery(
    { studentId: studentId! },
    { enabled: !!studentId }
  );

  useEffect(() => {
    if (!studentId) {
      const storedStudentId = sessionStorage.getItem("studentId");
      if (storedStudentId) {
        navigate(`/badge-encyclopedia/${storedStudentId}`);
      } else {
        toast.error("請先登入");
        navigate("/student-login");
      }
    }
  }, [studentId, navigate]);

  if (!student || !allBadges || !studentBadges) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">載入中...</p>
        </div>
      </div>
    );
  }

  // Create a map of collected badges (badgeId-quality -> badge)
  const collectedMap = new Map<string, any>();
  studentBadges.forEach(badge => {
    const key = `${badge.badgeId}-${badge.quality}`;
    collectedMap.set(key, badge);
  });

  // Calculate total possible combinations (56 badges x 4 qualities = 224)
  const totalPossible = allBadges.length * 4;
  const totalCollected = studentBadges.length;
  const collectionRate = ((totalCollected / totalPossible) * 100).toFixed(1);

  // Group badges by series
  const badgesBySeries = allBadges.reduce((acc, badge) => {
    const series = badge.series || "其他";
    if (!acc[series]) {
      acc[series] = [];
    }
    acc[series].push(badge);
    return acc;
  }, {} as Record<string, typeof allBadges>);

  // Calculate series progress
  const seriesProgress = Object.entries(badgesBySeries).map(([series, badges]) => {
    const totalInSeries = badges.length * 4; // Each badge has 4 qualities
    const collectedInSeries = badges.reduce((sum, badge) => {
      return sum + qualityOrder.filter(q => collectedMap.has(`${badge.id}-${q}`)).length;
    }, 0);
    return {
      series,
      total: totalInSeries,
      collected: collectedInSeries,
      percentage: ((collectedInSeries / totalInSeries) * 100).toFixed(1),
    };
  });

  // Filter badges by selected series and quality
  const filteredBadges = selectedSeries
    ? badgesBySeries[selectedSeries] || []
    : allBadges;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              size="icon"
              onClick={() => navigate(`/student/${studentId}`)}
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-2xl md:text-4xl font-bold text-purple-900 flex items-center gap-2">
                <Book className="w-8 h-8" />
                徽章圖鑑
              </h1>
              <p className="text-sm text-gray-600 mt-1">收集所有品級的徽章，成為收藏大師！</p>
            </div>
          </div>
        </div>

        {/* Collection Stats */}
        <Card className="mb-6 bg-gradient-to-r from-purple-500 to-pink-500 text-white">
          <CardContent className="pt-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <p className="text-3xl font-bold">{totalCollected}</p>
                <p className="text-sm opacity-90">已收集</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold">{totalPossible}</p>
                <p className="text-sm opacity-90">總數量</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold">{collectionRate}%</p>
                <p className="text-sm opacity-90">完成度</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold">{allBadges.length}</p>
                <p className="text-sm opacity-90">徽章種類</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quality Filter */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5" />
              品級篩選
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2 flex-wrap">
              <Button
                variant={selectedQuality === "ALL" ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedQuality("ALL")}
              >
                全部品級
              </Button>
              {qualityOrder.map((quality) => (
                <Button
                  key={quality}
                  variant={selectedQuality === quality ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedQuality(quality)}
                  className={
                    quality === "GOLD" ? "border-yellow-400" :
                    quality === "RAINBOW" ? "border-purple-400" :
                    quality === "ASTRAL" ? "border-purple-600" :
                    ""
                  }
                >
                  {qualityNames[quality]}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Series Progress */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>系列收集進度</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {seriesOrder.map((series) => {
                const progress = seriesProgress.find((p) => p.series === series);
                if (!progress) return null;

                return (
                  <Card
                    key={series}
                    className={`cursor-pointer transition-all hover:shadow-lg ${
                      selectedSeries === series ? "ring-2 ring-purple-500" : ""
                    }`}
                    onClick={() => setSelectedSeries(selectedSeries === series ? null : series)}
                  >
                    <CardContent className="pt-4">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-bold text-lg">{seriesNames[series] || series}</h3>
                        <span className="text-sm text-gray-600">
                          {progress.collected}/{progress.total}
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                        <div
                          className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full transition-all"
                          style={{ width: `${progress.percentage}%` }}
                        />
                      </div>
                      <p className="text-sm text-gray-600 text-right">{progress.percentage}%</p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Badge Grid */}
        <Card>
          <CardHeader>
            <CardTitle>
              {selectedSeries ? `${seriesNames[selectedSeries]} - ` : ""}
              {selectedQuality !== "ALL" ? `${qualityNames[selectedQuality]}品級` : "所有徽章"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredBadges.map((badge) => {
                // For each badge, show all 4 qualities
                const qualitiesToShow = selectedQuality === "ALL" ? qualityOrder : [selectedQuality];
                
                return qualitiesToShow.map((quality) => {
                  const key = `${badge.id}-${quality}`;
                  const collected = collectedMap.has(key);
                  const collectedBadge = collectedMap.get(key);
                  const isRainbow = quality === "RAINBOW";

                  return (
                    <div key={key} className={`rounded-lg ${qualityBorders[quality]}`}>
                      <Card className={`${collected ? "" : "opacity-50 grayscale"} ${isRainbow ? 'bg-white' : ''} border-0 h-full`}>
                        <CardHeader className={`bg-gradient-to-br ${rarityColors[badge.badgeRarity as Rarity]} text-white relative`}>
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <CardTitle className="text-base">{badge.name}</CardTitle>
                              <div className="flex items-center gap-1 mt-1 flex-wrap">
                                <div className="text-xs bg-white/30 px-2 py-0.5 rounded">
                                  {rarityNames[badge.badgeRarity as Rarity]}
                                </div>
                                {quality !== "STANDARD" && (
                                  <div className={`text-xs px-2 py-0.5 rounded ${
                                    quality === "GOLD" ? "bg-yellow-400 text-yellow-900" :
                                    quality === "RAINBOW" ? "bg-gradient-to-r from-red-500 to-purple-500 text-white" :
                                    "bg-purple-500 text-white"
                                  }`}>
                                    {qualityNames[quality]}
                                  </div>
                                )}
                              </div>
                            </div>
                            <div className="ml-2">
                              {collected ? (
                                <div className="bg-green-500 rounded-full p-1">
                                  <Check className="w-4 h-4 text-white" />
                                </div>
                              ) : (
                                <div className="bg-gray-500/50 rounded-full p-1">
                                  <Lock className="w-4 h-4 text-white" />
                                </div>
                              )}
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="pt-4">
                          <p className="text-sm text-gray-600 mb-2">{badge.description}</p>
                          {collected && collectedBadge && (
                            <div className="text-xs text-gray-500">
                              <p>數量: x{collectedBadge.quantity}</p>
                              <p>獲得: {new Date(collectedBadge.obtainedAt).toLocaleDateString('zh-TW')}</p>
                            </div>
                          )}
                          {!collected && (
                            <p className="text-xs text-gray-400 italic">尚未獲得</p>
                          )}
                        </CardContent>
                      </Card>
                    </div>
                  );
                });
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
