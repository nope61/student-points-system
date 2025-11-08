import { useParams, Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Trophy, Key } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useState } from "react";

export default function RewardsPage() {
  const params = useParams();
  const studentId = params.id ? parseInt(params.id) : null;
  const [selectedReward, setSelectedReward] = useState<any>(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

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

  const handleRedeem = (reward: any) => {
    if (!student) return;
    
    const goldenCost = reward.goldenTalismansCost || 0;
    const stoneCost = reward.rainbowStonesCost || 0;
    
    if (goldenCost > 0 && student.goldenTalismans < goldenCost) {
      toast.error("金符不足！");
      return;
    }
    if (stoneCost > 0 && student.rainbowStones < stoneCost) {
      toast.error("彩石不足！");
      return;
    }
    
    setSelectedReward(reward);
    setShowConfirmDialog(true);
  };

  const confirmRedeem = () => {
    if (selectedReward && studentId) {
      redeemMutation.mutate({ studentId, rewardId: selectedReward.id });
      setShowConfirmDialog(false);
      setSelectedReward(null);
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
          <div className="flex items-center gap-4 text-lg">
            <div className="flex items-center gap-2">
              <Key className="w-5 h-5 text-yellow-500" />
              <span className="font-semibold">金符：</span>
              <span className="text-2xl font-bold text-yellow-600">{student?.goldenTalismans || 0}</span>
            </div>
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-pink-500" />
              <span className="font-semibold">彩石：</span>
              <span className="text-2xl font-bold text-pink-600">{student?.rainbowStones || 0}</span>
            </div>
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
                        {reward.goldenTalismansCost > 0 ? (
                          <>
                            <Key className="w-5 h-5 text-yellow-500" />
                            <span className="text-xl font-bold">{reward.goldenTalismansCost}</span>
                          </>
                        ) : (
                          <>
                            <Trophy className="w-5 h-5 text-pink-500" />
                            <span className="text-xl font-bold">{reward.rainbowStonesCost}</span>
                          </>
                        )}
                      </div>
                    </div>
                    <Button
                      className="w-full"
                      onClick={() => handleRedeem(reward)}
                      disabled={
                        !student || 
                        reward.stock === 0 || 
                        redeemMutation.isPending
                      }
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
                    <div className="flex-1">
                      <p className="font-semibold">{record.rewardName}</p>
                      <div className="flex items-center gap-3 mt-1">
                        <p className="text-sm text-muted-foreground">
                          {new Date(record.createdAt).toLocaleString('zh-TW')}
                        </p>
                        <div className="flex items-center gap-1">
                          {record.goldenTalismansCost > 0 ? (
                            <>
                              <Key className="w-4 h-4 text-yellow-500" />
                              <span className="text-sm font-medium text-yellow-600">
                                {record.goldenTalismansCost} 金符
                              </span>
                            </>
                          ) : (
                            <>
                              <Trophy className="w-4 h-4 text-pink-500" />
                              <span className="text-sm font-medium text-pink-600">
                                {record.rainbowStonesCost} 彩石
                              </span>
                            </>
                          )}
                        </div>
                      </div>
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

      <AlertDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>確認兌換</AlertDialogTitle>
            <AlertDialogDescription>
              {selectedReward && (
                <>
                  確定要兌換 <strong>{selectedReward.name}</strong> 嗎？
                  <br />
                  需要花費：
                  {selectedReward.goldenTalismansCost > 0 && (
                    <span className="font-bold text-yellow-600">
                      {' '}{selectedReward.goldenTalismansCost} 個金符🎯
                    </span>
                  )}
                  {selectedReward.rainbowStonesCost > 0 && (
                    <span className="font-bold text-purple-600">
                      {' '}{selectedReward.rainbowStonesCost} 個彩石💎
                    </span>
                  )}
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={confirmRedeem}>確認兌換</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
