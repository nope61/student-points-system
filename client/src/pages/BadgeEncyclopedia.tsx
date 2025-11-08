import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, Trophy, Lock, Check } from "lucide-react";
import { useLocation, useParams } from "wouter";
import { toast } from "sonner";
import { useEffect } from "react";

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

export default function BadgeEncyclopedia() {
  const params = useParams();
  const [, navigate] = useLocation();
  const studentId = params.studentId ? parseInt(params.studentId) : null;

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
      const sessionData = sessionStorage.getItem("student_session");
      if (sessionData) {
        const { studentId: id } = JSON.parse(sessionData);
        navigate(`/badge-encyclopedia/${id}`);
      }
    }
  }, [studentId, navigate]);

  if (!student || !collection) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin text-6xl mb-4">🏆</div>
          <p className="text-xl font-bold text-purple-900">載入中...</p>
        </div>
      </div>
    );
  }

  // Group badges by rarity
  const badgesByRarity = rarityOrder.reduce((acc, rarity) => {
    acc[rarity] = collection.badges.filter(b => b.rarity === rarity);
    return acc;
  }, {} as Record<Rarity, typeof collection.badges>);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
      <header className="bg-white shadow-sm border-b border-purple-100">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate(`/student/${studentId}`)}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                返回
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-purple-900 flex items-center gap-2">
                  <Trophy className="w-6 h-6" />
                  徽章圖鑑
                </h1>
                <p className="text-sm text-gray-600">{student.name} ({student.studentNumber})</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Collection Progress */}
        <Card className="mb-8 bg-gradient-to-br from-purple-500 to-pink-500 text-white">
          <CardHeader>
            <CardTitle className="text-2xl">收集進度</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-lg font-semibold">
                    {collection.stats.collected} / {collection.stats.total} 個徽章
                  </span>
                  <span className="text-2xl font-bold">{collection.stats.percentage}%</span>
                </div>
                <div className="w-full bg-white/20 rounded-full h-4 overflow-hidden">
                  <div
                    className="bg-white h-full rounded-full transition-all duration-500"
                    style={{ width: `${collection.stats.percentage}%` }}
                  />
                </div>
              </div>

              {/* Rarity breakdown */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                {rarityOrder.map(rarity => {
                  const badges = badgesByRarity[rarity];
                  const collected = badges.filter(b => b.collected).length;
                  const total = badges.length;
                  return (
                    <div key={rarity} className="bg-white/10 rounded-lg p-3 text-center">
                      <div className="text-sm font-semibold mb-1">{rarityNames[rarity]}</div>
                      <div className="text-lg font-bold">{collected}/{total}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Badges by Rarity */}
        {rarityOrder.map(rarity => {
          const badges = badgesByRarity[rarity];
          if (badges.length === 0) return null;

          return (
            <div key={rarity} className="mb-8">
              <h2 className="text-2xl font-bold text-purple-900 mb-4 flex items-center gap-2">
                <div className={`w-4 h-4 rounded-full bg-gradient-to-br ${rarityColors[rarity]}`} />
                {rarityNames[rarity]} ({badges.filter(b => b.collected).length}/{badges.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {badges.map(badge => (
                  <Card
                    key={badge.id}
                    className={`relative overflow-hidden transition-all ${
                      badge.collected
                        ? "hover:shadow-lg cursor-pointer"
                        : "opacity-60 grayscale"
                    }`}
                  >
                    {/* Collected indicator */}
                    {badge.collected && (
                      <div className="absolute top-2 right-2 z-10">
                        <div className="bg-green-500 text-white rounded-full p-1">
                          <Check className="w-4 h-4" />
                        </div>
                      </div>
                    )}

                    {/* Locked overlay */}
                    {!badge.collected && (
                      <div className="absolute inset-0 bg-black/20 flex items-center justify-center z-10">
                        <Lock className="w-12 h-12 text-white/80" />
                      </div>
                    )}

                    <CardHeader className={`bg-gradient-to-br ${rarityColors[badge.rarity]} text-white`}>
                      <div className="text-center">
                        <div className="text-5xl mb-2">🏆</div>
                        <CardTitle className="text-lg">{badge.name}</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-4">
                      <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                        {badge.description}
                      </p>
                      {badge.collected && (
                        <div className="space-y-1 text-xs text-gray-500">
                          <div>數量: {badge.quantity}</div>
                          {badge.obtainedAt && (
                            <div>
                              獲得時間: {new Date(badge.obtainedAt).toLocaleDateString('zh-TW')}
                            </div>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          );
        })}
      </main>
    </div>
  );
}
