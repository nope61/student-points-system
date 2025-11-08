import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ArrowRight, Key, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";

export default function KeyCrafting() {
  const { studentId } = useParams<{ studentId: string }>();
  const [, setLocation] = useLocation();
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [selectedCraft, setSelectedCraft] = useState<{
    type: "gold" | "astral" | "rainbow";
    keyType: "BRONZE" | "SILVER" | "GOLD";
  } | null>(null);

  const { data: student, isLoading: studentLoading } = trpc.students.getById.useQuery(
    { id: Number(studentId) },
    { enabled: !!studentId }
  );

  const { data: keys, isLoading: keysLoading, refetch: refetchKeys } = trpc.gacha.getStudentKeys.useQuery(
    { studentId: Number(studentId) },
    { enabled: !!studentId }
  );

  const craftToGoldMutation = trpc.gacha.craftKeyToGold.useMutation({
    onSuccess: () => {
      toast.success("成功合成金色鑰匙！");
      refetchKeys();
      setConfirmDialogOpen(false);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const craftToAstralMutation = trpc.gacha.craftKeyToAstral.useMutation({
    onSuccess: () => {
      toast.success("成功合成星塵鑰匙！");
      refetchKeys();
      setConfirmDialogOpen(false);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const craftToRainbowMutation = trpc.gacha.craftKeyToRainbow.useMutation({
    onSuccess: () => {
      toast.success("成功合成彩虹鑰匙！");
      refetchKeys();
      setConfirmDialogOpen(false);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  if (studentLoading || keysLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
      </div>
    );
  }

  if (!student) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">找不到學生資料</p>
      </div>
    );
  }

  const getKeyQuantity = (keyType: "BRONZE" | "SILVER" | "GOLD", quality: "STANDARD" | "GOLD" | "ASTRAL" | "RAINBOW") => {
    const key = keys?.find((k: any) => k.keyType === keyType && k.quality === quality);
    return key?.quantity || 0;
  };

  const handleCraft = () => {
    if (!selectedCraft) return;

    const { type, keyType } = selectedCraft;
    if (type === "gold") {
      craftToGoldMutation.mutate({ studentId: Number(studentId), keyType });
    } else if (type === "astral") {
      craftToAstralMutation.mutate({ studentId: Number(studentId), keyType });
    } else if (type === "rainbow") {
      craftToRainbowMutation.mutate({ studentId: Number(studentId), keyType });
    }
  };

  const keyTypes: Array<"BRONZE" | "SILVER" | "GOLD"> = ["BRONZE", "SILVER", "GOLD"];
  const keyTypeNames = {
    BRONZE: "銅鑰匙",
    SILVER: "銀鑰匙",
    GOLD: "金鑰匙",
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 p-4 sm:p-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-6">
          <Button variant="outline" onClick={() => setLocation(`/student/${studentId}`)}>
            ← 返回
          </Button>
        </div>

        <Card className="mb-6 border-2 border-purple-300">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl">
              <Sparkles className="w-6 h-6" />
              鑰匙合成工坊
            </CardTitle>
            <CardDescription>
              將低品級的鑰匙合成為更高品級的鑰匙，提升抽獎效果
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
              <p className="text-sm text-blue-900">
                <strong>當前積分：</strong>{student.currentPoints}
              </p>
            </div>
          </CardContent>
        </Card>

        {keyTypes.map((keyType) => (
          <Card key={keyType} className="mb-6">
            <CardHeader>
              <CardTitle className="text-xl">{keyTypeNames[keyType]}合成</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Standard -> Gold */}
                <div className="border rounded-lg p-4 bg-gradient-to-r from-gray-50 to-yellow-50">
                  <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="text-center">
                        <div className="text-sm text-muted-foreground mb-1">材料</div>
                        <div className="flex items-center gap-2">
                          <Key className="w-5 h-5" />
                          <span className="font-bold">5個標準</span>
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">
                          持有：{getKeyQuantity(keyType, "STANDARD")}
                        </div>
                      </div>
                      <span className="text-2xl text-muted-foreground">+</span>
                      <div className="text-center">
                        <div className="text-sm text-muted-foreground mb-1">積分</div>
                        <div className="font-bold text-orange-600">500</div>
                      </div>
                      <ArrowRight className="w-6 h-6 text-muted-foreground" />
                      <div className="text-center">
                        <div className="text-sm text-muted-foreground mb-1">結果</div>
                        <div className="flex items-center gap-2">
                          <Key className="w-5 h-5 text-yellow-600" />
                          <span className="font-bold text-yellow-600">1個金色</span>
                        </div>
                      </div>
                    </div>
                    <Button
                      onClick={() => {
                        setSelectedCraft({ type: "gold", keyType });
                        setConfirmDialogOpen(true);
                      }}
                      disabled={getKeyQuantity(keyType, "STANDARD") < 5 || student.currentPoints < 500}
                      className="bg-gradient-to-r from-yellow-500 to-yellow-600"
                    >
                      合成金色
                    </Button>
                  </div>
                </div>

                {/* Gold -> Astral */}
                <div className="border rounded-lg p-4 bg-gradient-to-r from-yellow-50 to-purple-50">
                  <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="text-center">
                        <div className="text-sm text-muted-foreground mb-1">材料</div>
                        <div className="flex items-center gap-2">
                          <Key className="w-5 h-5 text-yellow-600" />
                          <span className="font-bold">3個金色</span>
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">
                          持有：{getKeyQuantity(keyType, "GOLD")}
                        </div>
                      </div>
                      <span className="text-2xl text-muted-foreground">+</span>
                      <div className="text-center">
                        <div className="text-sm text-muted-foreground mb-1">積分</div>
                        <div className="font-bold text-orange-600">2000</div>
                      </div>
                      <ArrowRight className="w-6 h-6 text-muted-foreground" />
                      <div className="text-center">
                        <div className="text-sm text-muted-foreground mb-1">結果</div>
                        <div className="flex items-center gap-2">
                          <Key className="w-5 h-5 text-purple-600" />
                          <span className="font-bold text-purple-600">1個星塵</span>
                        </div>
                      </div>
                    </div>
                    <Button
                      onClick={() => {
                        setSelectedCraft({ type: "astral", keyType });
                        setConfirmDialogOpen(true);
                      }}
                      disabled={getKeyQuantity(keyType, "GOLD") < 3 || student.currentPoints < 2000}
                      className="bg-gradient-to-r from-purple-500 to-purple-600"
                    >
                      合成星塵
                    </Button>
                  </div>
                </div>

                {/* Astral -> Rainbow */}
                <div className="border rounded-lg p-4 bg-gradient-to-r from-purple-50 to-pink-50">
                  <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="text-center">
                        <div className="text-sm text-muted-foreground mb-1">材料</div>
                        <div className="flex items-center gap-2">
                          <Key className="w-5 h-5 text-purple-600" />
                          <span className="font-bold">2個星塵</span>
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">
                          持有：{getKeyQuantity(keyType, "ASTRAL")}
                        </div>
                      </div>
                      <span className="text-2xl text-muted-foreground">+</span>
                      <div className="text-center">
                        <div className="text-sm text-muted-foreground mb-1">積分</div>
                        <div className="font-bold text-orange-600">5000</div>
                      </div>
                      <ArrowRight className="w-6 h-6 text-muted-foreground" />
                      <div className="text-center">
                        <div className="text-sm text-muted-foreground mb-1">結果</div>
                        <div className="flex items-center gap-2">
                          <Key className="w-5 h-5 text-pink-600" />
                          <span className="font-bold text-pink-600">1個彩虹</span>
                        </div>
                      </div>
                    </div>
                    <Button
                      onClick={() => {
                        setSelectedCraft({ type: "rainbow", keyType });
                        setConfirmDialogOpen(true);
                      }}
                      disabled={getKeyQuantity(keyType, "ASTRAL") < 2 || student.currentPoints < 5000}
                      className="bg-gradient-to-r from-pink-500 to-pink-600"
                    >
                      合成彩虹
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={confirmDialogOpen} onOpenChange={setConfirmDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>確認合成</DialogTitle>
            <DialogDescription>
              確定要進行鑰匙合成嗎？此操作將消耗材料和積分。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmDialogOpen(false)}>
              取消
            </Button>
            <Button
              onClick={handleCraft}
              disabled={
                craftToGoldMutation.isPending ||
                craftToAstralMutation.isPending ||
                craftToRainbowMutation.isPending
              }
            >
              {(craftToGoldMutation.isPending ||
                craftToAstralMutation.isPending ||
                craftToRainbowMutation.isPending) && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
              確認合成
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
