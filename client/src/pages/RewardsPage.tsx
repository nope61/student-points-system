import { useParams, Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Trophy, Key } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

export default function RewardsPage() {
  const params = useParams();
  const studentId = params.id ? parseInt(params.id) : null;

  const { data: student } = trpc.students.getById.useQuery(
    { id: studentId! },
    { enabled: !!studentId }
  );

  const { data: rewards, isLoading } = trpc.rewards.getAllRewards.useQuery();
  const { data: redemptions } = trpc.rewards.getRedemptionHistory.useQuery(
    { studentId: studentId! },
    { enabled: !!studentId }
  );

  const utils = trpc.useUtils();
  const redeemMutation = trpc.rewards.redeemReward.useMutation({
    onSuccess: () => {
      toast.success("兌換成功！");
      utils.rewards.getRedemptionHistory.invalidate({ studentId: studentId! });
      utils.students.getById.invalidate({ id: studentId! });
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleRedeem = (rewardId: number, cost: number) => {
    if (!student) return;
    if (student.goldenKeys < cost) {
      toast.error("金鑰匙不足！");
      return;
    }
    if (confirm(`確定要花費 ${cost} 個金鑰匙兌換此獎品嗎？`)) {
      redeemMutation.mutate({ studentId: studentId!, rewardId });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 p-6">
      <div className="container max-w-6xl mx-auto">
        <Link href={`/student/${studentId}`}>
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            返回學生頁面
          </Button>
        </Link>

        <div className="mb-8">
          <h1 className="text-4xl font-bold text-purple-700 mb-2 flex items-center gap-3">
            <Trophy className="w-10 h-10" />
            獎品兌換
          </h1>
          <div className="flex items-center gap-2 text-lg">
            <Key className="w-5 h-5 text-yellow-500" />
            <span className="font-semibold">金鑰匙餘額：</span>
            <span className="text-2xl font-bold text-yellow-600">{student?.goldenKeys || 0}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {isLoading ? (
            <p>載入中...</p>
          ) : rewards && rewards.length > 0 ? (
            rewards.map((reward: any) => (
              <Card key={reward.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="text-xl">{reward.name}</CardTitle>
                  <p className="text-sm text-muted-foreground">{reward.description}</p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Tier {reward.tier}</span>
                      <Badge variant="secondary">庫存：{reward.stock}</Badge>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                      <span className="font-semibold">需要</span>
                      <div className="flex items-center gap-2">
                        <Key className="w-5 h-5 text-yellow-500" />
                        <span className="text-xl font-bold">{reward.cost}</span>
                      </div>
                    </div>
                    <Button
                      className="w-full"
                      onClick={() => handleRedeem(reward.id, reward.cost)}
                      disabled={!student || student.goldenKeys < reward.cost || reward.stock === 0 || redeemMutation.isPending}
                    >
                      {reward.stock === 0 ? "已售罄" : "兌換"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <p className="col-span-3 text-center text-gray-500">暫無獎品</p>
          )}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>兌換記錄</CardTitle>
          </CardHeader>
          <CardContent>
            {redemptions && redemptions.length > 0 ? (
              <div className="space-y-2">
                {redemptions.map((record: any) => (
                  <div key={record.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-semibold">{record.rewardName}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(record.createdAt).toLocaleString('zh-TW')}
                      </p>
                    </div>
                    <Badge>{record.status}</Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-gray-500 py-8">暫無兌換記錄</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
