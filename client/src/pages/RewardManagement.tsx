import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { APP_LOGO, APP_TITLE } from "@/const";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, LogOut, Gift, Plus, Edit, Trash2 } from "lucide-react";
import { Link, useLocation } from "wouter";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

export default function RewardManagement() {
  const { user, logout } = useAuth();
  const [, setLocation] = useLocation();

  // Redirect if not authenticated
  if (!user) {
    setLocation("/");
    return null;
  }

  const { data: rewards, isLoading } = trpc.rewards.getAllRewards.useQuery();

  const getRewardTypeText = (type: string) => {
    switch (type) {
      case "GOLDEN_KEY":
        return "金鑰🔑";
      case "SILVER_KEY":
        return "銀鑰🗝️";
      case "POINTS":
        return "積分💰";
      default:
        return type;
    }
  };

  const getRewardTypeBadge = (type: string) => {
    switch (type) {
      case "GOLDEN_KEY":
        return "bg-yellow-500";
      case "SILVER_KEY":
        return "bg-gray-400";
      case "POINTS":
        return "bg-green-500";
      default:
        return "bg-blue-500";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
      <header className="bg-white/80 backdrop-blur-sm shadow-sm border-b sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-3">
            {APP_LOGO && (
              <img src={APP_LOGO} alt="Logo" className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg" />
            )}
            <h1 className="text-lg sm:text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              {APP_TITLE}
            </h1>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <span className="hidden sm:inline text-sm text-muted-foreground">
              管理員：{user.name}
            </span>
            <Button variant="outline" size="sm" onClick={() => logout()}>
              <LogOut className="w-4 h-4 mr-2" />
              登出
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-4 mb-6">
            <Link href="/admin">
              <Button variant="outline" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                返回控制台
              </Button>
            </Link>
          </div>

          <div className="mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-3xl sm:text-4xl font-bold mb-2 bg-gradient-to-r from-pink-600 via-rose-600 to-red-600 bg-clip-text text-transparent flex items-center gap-3">
                  <Gift className="w-8 h-8 text-pink-600" />
                  獎品管理系統
                </h2>
                <p className="text-muted-foreground">管理所有可兌換獎品，設定兌換成本（金符💰、彩石💎）。</p>
              </div>
              <Button
                onClick={() => toast.info("新增獎品功能開發中...")}
                className="bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600"
              >
                <Plus className="w-4 h-4 mr-2" />
                新增獎品
              </Button>
            </div>
          </div>

          {isLoading && (
            <div className="text-center py-12">
              <p className="text-muted-foreground">載入中...</p>
            </div>
          )}

          {rewards && rewards.length === 0 && (
            <Card className="border-2 border-dashed">
              <CardContent className="py-12 text-center">
                <Gift className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground">尚無獎品</p>
              </CardContent>
            </Card>
          )}

          {rewards && rewards.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {rewards.map((reward) => (
                <Card key={reward.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg flex items-center justify-between">
                      <span className="flex items-center gap-2">
                        {reward.icon}
                        {reward.name}
                      </span>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toast.info("編輯獎品功能開發中...")}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toast.info("刪除獎品功能開發中...")}
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </Button>
                      </div>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="mb-3">
                      <Badge className={`${getRewardTypeBadge(reward.rewardType)} text-white`}>
                        {getRewardTypeText(reward.rewardType)}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-4">
                      {reward.description}
                    </p>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">獎勵數量：</span>
                        <span className="font-medium">{reward.amount}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">兌換成本：</span>
                        <div className="flex items-center gap-2">
                          {reward.goldenTalismansCost > 0 && (
                            <span className="font-medium">
                              💰 {reward.goldenTalismansCost}
                            </span>
                          )}
                          {reward.rainbowStonesCost > 0 && (
                            <span className="font-medium">
                              💎 {reward.rainbowStonesCost}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">庫存：</span>
                        <span className="font-medium">
                          {reward.stock === -1 ? "無限" : reward.stock}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>

      <footer className="bg-white/80 backdrop-blur-sm border-t mt-20">
        <div className="container mx-auto px-4 py-6 text-center text-sm text-muted-foreground">
          <p>© 2025 {APP_TITLE}. 讓學習更有動力。</p>
        </div>
      </footer>
    </div>
  );
}
