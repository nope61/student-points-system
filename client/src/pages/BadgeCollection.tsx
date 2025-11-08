import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Home, Sparkles, Trophy } from "lucide-react";
import { useEffect } from "react";
import { toast } from "sonner";
import { Link, useLocation, useParams } from "wouter";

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

type Quality = "STANDARD" | "GOLD" | "RAINBOW" | "ASTRAL";

const qualityBorders: Record<Quality, string> = {
  STANDARD: "border-2 border-transparent",
  GOLD: "border-4 border-yellow-400 shadow-lg shadow-yellow-400/50",
  RAINBOW: "border-4 border-transparent bg-gradient-to-r from-red-500 via-yellow-500 via-green-500 via-blue-500 to-purple-500 p-[4px]",
  ASTRAL: "border-4 border-purple-500 shadow-xl shadow-purple-500/70 animate-pulse",
};

const qualityNames: Record<Quality, string> = {
  STANDARD: "標準",
  GOLD: "金色",
  RAINBOW: "彩虹",
  ASTRAL: "星塵",
};

const rarityOrder: Rarity[] = ["ONE_ABOVE_ALL", "MYTHICAL", "LEGENDARY", "EPIC", "RARE", "UNCOMMON", "COMMON"];

export default function BadgeCollection() {
  const params = useParams();
  const [, navigate] = useLocation();
  const studentId = params.studentId ? parseInt(params.studentId) : null;

  const { data: student } = trpc.students.getById.useQuery(
    { id: studentId! },
    { enabled: !!studentId }
  );

  const { data: badges, isLoading } = trpc.gacha.getStudentBadges.useQuery(
    { studentId: studentId! },
    { enabled: !!studentId }
  );

  useEffect(() => {
    if (!studentId) {
      const sessionData = sessionStorage.getItem("student_session");
      if (sessionData) {
        const { studentId: id } = JSON.parse(sessionData);
        navigate(`/badge-collection/${id}`);
      } else {
        toast.error("請先登入");
        navigate("/student-login");
      }
    }
  }, [studentId, navigate]);

  if (!student || !studentId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">載入中...</p>
        </div>
      </div>
    );
  }

  // Group badges by rarity
  const badgesByRarity = badges?.reduce((acc, badge) => {
    const rarity = badge.badgeRarity as Rarity;
    if (!acc[rarity]) {
      acc[rarity] = [];
    }
    acc[rarity].push(badge);
    return acc;
  }, {} as Record<Rarity, typeof badges>);

  const totalBadges = badges?.reduce((sum, badge) => sum + badge.quantity, 0) || 0;
  const uniqueBadges = badges?.length || 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100">
      <header className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href={`/student/${studentId}`}>
              <Button variant="ghost" size="icon">
                <Home className="w-5 h-5" />
              </Button>
            </Link>
            <h1 className="text-2xl font-bold text-purple-900">徽章收藏</h1>
          </div>
          <Link href={`/gacha/${studentId}`}>
            <Button variant="outline" size="sm">
              <Sparkles className="w-4 h-4 mr-2" />
              前往抽獎
            </Button>
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">總徽章數</p>
                    <p className="text-3xl font-bold text-purple-900">{totalBadges}</p>
                  </div>
                  <Trophy className="w-12 h-12 text-purple-600" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">獨特徽章</p>
                    <p className="text-3xl font-bold text-blue-900">{uniqueBadges}</p>
                  </div>
                  <Sparkles className="w-12 h-12 text-blue-600" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">收藏進度</p>
                    <p className="text-3xl font-bold text-green-900">{uniqueBadges}/224</p>
                    <p className="text-xs text-gray-500 mt-1">56種徽章 × 4品級</p>
                  </div>
                  <div className="text-2xl">📊</div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
            <p className="text-gray-600">載入中...</p>
          </div>
        ) : badges && badges.length > 0 ? (
          <div className="space-y-8">
            {rarityOrder.map((rarity) => {
              const rarityBadges = badgesByRarity?.[rarity];
              if (!rarityBadges || rarityBadges.length === 0) return null;

              return (
                <div key={rarity}>
                  <div className={`inline-block bg-gradient-to-r ${rarityColors[rarity]} text-white px-6 py-2 rounded-full mb-4`}>
                    <h2 className="text-xl font-bold">{rarityNames[rarity]}</h2>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {rarityBadges.map((badge) => {
                      const quality = (badge.quality || "STANDARD") as Quality;
                      const isRainbow = quality === "RAINBOW";
                      
                      return (
                        <div key={badge.id} className={`rounded-lg ${qualityBorders[quality]}`}>
                          <Card className={`hover:shadow-lg transition-shadow ${isRainbow ? 'bg-white' : ''} border-0`}>
                            <CardHeader className={`bg-gradient-to-br ${rarityColors[rarity as Rarity]} text-white relative`}>
                              <div className="flex items-center justify-between">
                                <div className="flex-1">
                                  <CardTitle className="text-lg">{badge.badgeName}</CardTitle>
                                  {quality !== "STANDARD" && (
                                    <div className="text-xs mt-1 bg-white/30 px-2 py-0.5 rounded inline-block">
                                      {qualityNames[quality]}
                                    </div>
                                  )}
                                </div>
                                <div className="bg-white/20 px-3 py-1 rounded-full">
                                  <span className="font-bold">x{badge.quantity}</span>
                                </div>
                              </div>
                            </CardHeader>
                            <CardContent className="pt-4">
                              <p className="text-sm text-gray-600">{badge.badgeDescription}</p>
                              <p className="text-xs text-gray-400 mt-2">
                                獲得時間: {new Date(badge.obtainedAt).toLocaleDateString('zh-TW')}
                              </p>
                            </CardContent>
                          </Card>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🎁</div>
            <h3 className="text-2xl font-bold text-gray-700 mb-2">還沒有徽章</h3>
            <p className="text-gray-600 mb-6">開始抽獎來獲得您的第一個徽章吧！</p>
            <Link href={`/gacha/${studentId}`}>
              <Button size="lg" className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700">
                <Sparkles className="w-5 h-5 mr-2" />
                前往抽獎
              </Button>
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
