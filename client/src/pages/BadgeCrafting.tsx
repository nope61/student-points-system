import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { ArrowRight, Sparkles, Home } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Link, useParams } from "wouter";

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

const qualityNames: Record<Quality, string> = {
  STANDARD: "標準",
  GOLD: "金色",
  RAINBOW: "彩虹",
  ASTRAL: "星塵",
};

export default function BadgeCrafting() {
  const params = useParams();
  const studentId = params.studentId ? parseInt(params.studentId) : null;
  const [selectedBadge, setSelectedBadge] = useState<any>(null);
  const [craftType, setCraftType] = useState<"gold" | "rainbow" | null>(null);

  const { data: student } = trpc.students.getById.useQuery(
    { id: studentId! },
    { enabled: !!studentId }
  );

  const { data: badges, refetch: refetchBadges } = trpc.gacha.getStudentBadges.useQuery(
    { studentId: studentId! },
    { enabled: !!studentId }
  );

  const craftGold = trpc.gacha.craftGold.useMutation({
    onSuccess: () => {
      toast.success("成功合成金色徽章！");
      refetchBadges();
      setSelectedBadge(null);
      setCraftType(null);
    },
    onError: (error) => {
      toast.error(`合成失敗: ${error.message}`);
    },
  });

  const craftRainbow = trpc.gacha.craftRainbow.useMutation({
    onSuccess: () => {
      toast.success("成功合成彩虹徽章！");
      refetchBadges();
      setSelectedBadge(null);
      setCraftType(null);
    },
    onError: (error) => {
      toast.error(`合成失敗: ${error.message}`);
    },
  });

  const handleCraft = () => {
    if (!selectedBadge || !studentId || !craftType) return;

    if (craftType === "gold") {
      craftGold.mutate({ studentId, badgeId: selectedBadge.badgeId });
    } else {
      craftRainbow.mutate({ studentId, badgeId: selectedBadge.badgeId });
    }
  };

  // Group badges by badge ID and quality
  const groupedBadges = badges?.reduce((acc, badge) => {
    const key = `${badge.badgeId}-${badge.quality}`;
    if (!acc[key]) {
      acc[key] = badge;
    }
    return acc;
  }, {} as Record<string, any>);

  const uniqueBadges = groupedBadges ? Object.values(groupedBadges) : [];

  // Filter badges for crafting
  const standardBadges = uniqueBadges.filter(b => b.quality === "STANDARD" && b.quantity >= 10);
  const goldBadges = uniqueBadges.filter(b => b.quality === "GOLD" && b.quantity >= 5);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-purple-900 mb-2">徽章合成工坊</h1>
            <p className="text-gray-600">將重複的徽章合成為更高品級的徽章</p>
          </div>
          <Link href={`/student/${studentId}`}>
            <Button variant="outline" size="sm">
              <Home className="w-4 h-4 mr-2" />
              返回
            </Button>
          </Link>
        </div>

        {/* Student Info */}
        {student && (
          <Card className="mb-6 bg-white/80 backdrop-blur">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">學生</p>
                  <p className="text-lg font-bold">{student.name} ({student.studentNumber})</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600">當前積分</p>
                  <p className="text-2xl font-bold text-purple-600">{student.currentPoints}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Crafting Recipes */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {/* Standard to Gold */}
          <Card className="bg-gradient-to-br from-yellow-50 to-orange-50 border-2 border-yellow-400">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-yellow-600" />
                合成金色徽章
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-center gap-4">
                  <div className="text-center">
                    <div className="bg-white rounded-lg p-4 mb-2">
                      <p className="text-2xl font-bold">10</p>
                      <p className="text-sm text-gray-600">標準徽章</p>
                    </div>
                  </div>
                  <ArrowRight className="w-6 h-6 text-gray-400" />
                  <div className="text-center">
                    <div className="bg-gradient-to-br from-yellow-400 to-orange-400 text-white rounded-lg p-4 mb-2">
                      <p className="text-2xl font-bold">1</p>
                      <p className="text-sm">金色徽章</p>
                    </div>
                  </div>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-600">消耗積分: <span className="font-bold text-purple-600">1,000</span></p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Gold to Rainbow */}
          <Card className="bg-gradient-to-br from-pink-50 to-purple-50 border-2 border-purple-400">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-purple-600" />
                合成彩虹徽章
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-center gap-4">
                  <div className="text-center">
                    <div className="bg-gradient-to-br from-yellow-400 to-orange-400 text-white rounded-lg p-4 mb-2">
                      <p className="text-2xl font-bold">5</p>
                      <p className="text-sm">金色徽章</p>
                    </div>
                  </div>
                  <ArrowRight className="w-6 h-6 text-gray-400" />
                  <div className="text-center">
                    <div className="bg-gradient-to-r from-red-500 via-yellow-500 via-green-500 via-blue-500 to-purple-500 text-white rounded-lg p-4 mb-2">
                      <p className="text-2xl font-bold">1</p>
                      <p className="text-sm">彩虹徽章</p>
                    </div>
                  </div>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-600">消耗積分: <span className="font-bold text-purple-600">5,000</span></p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Available Badges for Crafting */}
        <div className="space-y-6">
          {/* Standard Badges */}
          {standardBadges.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>可合成金色徽章 ({standardBadges.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {standardBadges.map((badge) => (
                    <Card key={badge.id} className="hover:shadow-lg transition-shadow cursor-pointer"
                      onClick={() => {
                        setSelectedBadge(badge);
                        setCraftType("gold");
                      }}>
                      <CardHeader className={`bg-gradient-to-br ${rarityColors[badge.badgeRarity as Rarity]} text-white`}>
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-lg">{badge.badgeName}</CardTitle>
                          <div className="bg-white/20 px-3 py-1 rounded-full">
                            <span className="font-bold">x{badge.quantity}</span>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="pt-4">
                        <p className="text-sm text-gray-600 mb-2">{badge.badgeDescription}</p>
                        <Button className="w-full" size="sm">
                          合成金色
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Gold Badges */}
          {goldBadges.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>可合成彩虹徽章 ({goldBadges.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {goldBadges.map((badge) => (
                    <Card key={badge.id} className="hover:shadow-lg transition-shadow cursor-pointer border-4 border-yellow-400"
                      onClick={() => {
                        setSelectedBadge(badge);
                        setCraftType("rainbow");
                      }}>
                      <CardHeader className={`bg-gradient-to-br ${rarityColors[badge.badgeRarity as Rarity]} text-white`}>
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <CardTitle className="text-lg">{badge.badgeName}</CardTitle>
                            <div className="text-xs mt-1 bg-white/30 px-2 py-0.5 rounded inline-block">
                              金色
                            </div>
                          </div>
                          <div className="bg-white/20 px-3 py-1 rounded-full">
                            <span className="font-bold">x{badge.quantity}</span>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="pt-4">
                        <p className="text-sm text-gray-600 mb-2">{badge.badgeDescription}</p>
                        <Button className="w-full" size="sm">
                          合成彩虹
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {standardBadges.length === 0 && goldBadges.length === 0 && (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-gray-500">目前沒有可合成的徽章</p>
                <p className="text-sm text-gray-400 mt-2">
                  需要10個相同的標準徽章才能合成金色徽章<br />
                  需要5個相同的金色徽章才能合成彩虹徽章
                </p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Confirmation Dialog */}
        {selectedBadge && craftType && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <Card className="max-w-md w-full">
              <CardHeader>
                <CardTitle>確認合成</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  <p className="text-lg font-bold mb-2">{selectedBadge.badgeName}</p>
                  <div className="flex items-center justify-center gap-4 my-4">
                    <div>
                      <p className="text-2xl font-bold">{craftType === "gold" ? "10" : "5"}</p>
                      <p className="text-sm text-gray-600">{craftType === "gold" ? "標準" : "金色"}</p>
                    </div>
                    <ArrowRight className="w-6 h-6" />
                    <div>
                      <p className="text-2xl font-bold">1</p>
                      <p className="text-sm text-gray-600">{craftType === "gold" ? "金色" : "彩虹"}</p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600">
                    消耗積分: <span className="font-bold text-purple-600">{craftType === "gold" ? "1,000" : "5,000"}</span>
                  </p>
                  <p className="text-sm text-gray-500 mt-2">
                    當前積分: {student?.currentPoints}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" className="flex-1" onClick={() => {
                    setSelectedBadge(null);
                    setCraftType(null);
                  }}>
                    取消
                  </Button>
                  <Button className="flex-1" onClick={handleCraft}>
                    確認合成
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
