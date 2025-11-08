import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { APP_TITLE } from "@/const";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, Home, Gift, Key, Package, Clock, CheckCircle, XCircle } from "lucide-react";
import { Link, useParams } from "wouter";
import { useState } from "react";
import { toast } from "sonner";

export default function RewardsPage() {
  const { studentId } = useParams();
  const [selectedTier, setSelectedTier] = useState<number | null>(null);
  
  const { data: rewards, isLoading: rewardsLoading, refetch: refetchRewards } = trpc.rewards.getAllRewards.useQuery();
  const { data: keysData, refetch: refetchKeys } = trpc.rewards.getStudentGoldenKeys.useQuery(
    { studentId: Number(studentId) },
    { enabled: !!studentId }
  );
  const { data: redemptions, refetch: refetchRedemptions } = trpc.rewards.getStudentRedemptions.useQuery(
    { studentId: Number(studentId) },
    { enabled: !!studentId }
  );
  
  const redeemMutation = trpc.rewards.redeemReward.useMutation({
    onSuccess: (data) => {
      toast.success(data.message);
      refetchKeys();
      refetchRewards();
      refetchRedemptions();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleRedeem = (rewardId: number) => {
    if (!studentId) return;
    redeemMutation.mutate({ studentId: Number(studentId), rewardId });
  };

  const getTierColor = (tier: number) => {
    const colors = [
      "bg-gray-500",
      "bg-green-500",
      "bg-blue-500",
      "bg-purple-500",
      "bg-pink-500",
      "bg-orange-500",
      "bg-red-500",
    ];
    return colors[tier - 1] || "bg-gray-500";
  };

  const getTierName = (tier: number) => {
    return `Tier ${tier}`;
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return (
          <Badge className="bg-yellow-500">
            <Clock className="w-3 h-3 mr-1" />
            待審核
          </Badge>
        );
      case "approved":
        return (
          <Badge className="bg-green-500">
            <CheckCircle className="w-3 h-3 mr-1" />
            已批准
          </Badge>
        );
      case "rejected":
        return (
          <Badge className="bg-red-500">
            <XCircle className="w-3 h-3 mr-1" />
            已拒絕
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (rewardsLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-yellow-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-900 mx-auto"></div>
          <p className="mt-4 text-orange-900">載入中...</p>
        </div>
      </div>
    );
  }

  // Group rewards by tier
  const rewardsByTier = rewards?.reduce((acc, reward) => {
    if (!acc[reward.tier]) {
      acc[reward.tier] = [];
    }
    acc[reward.tier].push(reward);
    return acc;
  }, {} as Record<number, any[]>) || {};

  const tiers = Object.keys(rewardsByTier).map(Number).sort((a, b) => a - b);
  const displayedRewards = selectedTier 
    ? rewardsByTier[selectedTier] || []
    : rewards || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-yellow-100">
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
            <h1 className="text-2xl font-bold text-orange-900">{APP_TITLE}</h1>
          </div>
          <div className="flex items-center gap-2 bg-yellow-100 px-4 py-2 rounded-lg">
            <Key className="w-5 h-5 text-yellow-600" />
            <span className="font-bold text-orange-900">{keysData?.goldenKeys || 0}</span>
            <span className="text-sm text-muted-foreground">金鑰匙</span>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <h2 className="text-3xl font-bold text-orange-900 mb-2">獎品兌換</h2>
          <p className="text-muted-foreground">使用金鑰匙兌換實體獎品</p>
        </div>

        {/* Tier filter */}
        <div className="mb-6 flex flex-wrap gap-2">
          <Button
            variant={selectedTier === null ? "default" : "outline"}
            onClick={() => setSelectedTier(null)}
          >
            全部
          </Button>
          {tiers.map((tier) => (
            <Button
              key={tier}
              variant={selectedTier === tier ? "default" : "outline"}
              onClick={() => setSelectedTier(tier)}
              className={selectedTier === tier ? getTierColor(tier) : ""}
            >
              {getTierName(tier)} ({rewardsByTier[tier].length})
            </Button>
          ))}
        </div>

        {/* Rewards grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {displayedRewards.map((reward: any) => (
            <Card key={reward.id} className="border-2">
              <CardHeader>
                <div className="flex items-start justify-between mb-2">
                  <Badge className={getTierColor(reward.tier)}>
                    {getTierName(reward.tier)}
                  </Badge>
                  <div className="flex items-center gap-1 text-sm">
                    <Key className="w-4 h-4 text-yellow-600" />
                    <span className="font-bold">{reward.requiredGoldenKeys}</span>
                  </div>
                </div>
                <CardTitle className="text-xl">{reward.name}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  {reward.description}
                </p>

                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2 text-sm">
                    <Package className="w-4 h-4" />
                    <span>庫存：{reward.stock}</span>
                  </div>
                </div>

                <Button
                  className="w-full"
                  disabled={
                    reward.stock <= 0 ||
                    (keysData?.goldenKeys || 0) < reward.requiredGoldenKeys ||
                    redeemMutation.isPending
                  }
                  onClick={() => handleRedeem(reward.id)}
                >
                  {reward.stock <= 0 ? (
                    "已售罄"
                  ) : (keysData?.goldenKeys || 0) < reward.requiredGoldenKeys ? (
                    "金鑰匙不足"
                  ) : redeemMutation.isPending ? (
                    "兌換中..."
                  ) : (
                    <>
                      <Gift className="w-4 h-4 mr-2" />
                      兌換
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {displayedRewards.length === 0 && (
          <Card className="mb-12">
            <CardContent className="py-12 text-center">
              <Gift className="w-16 h-16 mx-auto text-gray-400 mb-4" />
              <p className="text-lg text-muted-foreground">此類別暫無獎品</p>
            </CardContent>
          </Card>
        )}

        {/* Redemption history */}
        <div>
          <h3 className="text-2xl font-bold text-orange-900 mb-4">兌換記錄</h3>
          <div className="space-y-4">
            {redemptions && redemptions.length > 0 ? (
              redemptions.map((redemption: any) => (
                <Card key={redemption.id}>
                  <CardContent className="py-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="font-bold">{redemption.rewardName}</h4>
                          <Badge className={getTierColor(redemption.rewardTier)}>
                            {getTierName(redemption.rewardTier)}
                          </Badge>
                          {getStatusBadge(redemption.status)}
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">
                          {redemption.rewardDescription}
                        </p>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>消耗：{redemption.requiredGoldenKeys} 金鑰匙</span>
                          <span>
                            兌換時間：{new Date(redemption.createdAt).toLocaleString("zh-TW")}
                          </span>
                        </div>
                        {redemption.adminNote && (
                          <p className="text-sm text-orange-600 mt-2">
                            管理員備註：{redemption.adminNote}
                          </p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card>
                <CardContent className="py-12 text-center">
                  <Clock className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                  <p className="text-lg text-muted-foreground">暫無兌換記錄</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
