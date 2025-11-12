import { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Loader2, Plus, Pencil, Trash2, Package } from "lucide-react";
import { toast } from "sonner";

type Reward = {
  id: number;
  name: string;
  description: string;
  rewardType: string;
  amount: number;
  goldenTalismansCost: number;
  rainbowStonesCost: number;
  stock: number;
  tier: number;
  icon: string;
};

type RewardFormData = {
  name: string;
  description: string;
  rewardType: string;
  amount: number;
  goldenTalismansCost: number;
  rainbowStonesCost: number;
  stock: number;
  tier: number;
};

export default function RewardManagement() {
  const { data: rewards, isLoading, refetch } = trpc.rewards.getAllRewards.useQuery();
  const createMutation = trpc.rewards.createReward.useMutation();
  const updateMutation = trpc.rewards.updateReward.useMutation();
  const deleteMutation = trpc.rewards.deleteReward.useMutation();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editingReward, setEditingReward] = useState<Reward | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<RewardFormData>({
    name: "",
    description: "",
    rewardType: "POINTS",
    amount: 100,
    goldenTalismansCost: 0,
    rainbowStonesCost: 0,
    stock: -1,
    tier: 1,
  });

  const getTierColor = (tier: number) => {
    if (tier === 1) return "bg-gray-500";
    if (tier === 2) return "bg-blue-500";
    if (tier === 3) return "bg-purple-500";
    if (tier === 4) return "bg-orange-500";
    return "bg-red-500";
  };

  const getTierLabel = (tier: number) => {
    if (tier === 1) return "普通";
    if (tier === 2) return "稀有";
    if (tier === 3) return "史詩";
    if (tier === 4) return "傳說";
    return "神話";
  };

  const handleOpenDialog = (reward?: Reward) => {
    if (reward) {
      setEditingReward(reward);
      setFormData({
        name: reward.name,
        description: reward.description,
        rewardType: reward.rewardType,
        amount: reward.amount,
        goldenTalismansCost: reward.goldenTalismansCost,
        rainbowStonesCost: reward.rainbowStonesCost,
        stock: reward.stock,
        tier: reward.tier,
      });
    } else {
      setEditingReward(null);
      setFormData({
        name: "",
        description: "",
        rewardType: "POINTS",
        amount: 100,
        goldenTalismansCost: 0,
        rainbowStonesCost: 0,
        stock: -1,
        tier: 1,
      });
    }
    setIsDialogOpen(true);
  };

  const handleSubmit = async () => {
    try {
      if (editingReward) {
        await updateMutation.mutateAsync({
          id: editingReward.id,
          ...formData,
        });
        toast.success("獎品更新成功");
      } else {
        await createMutation.mutateAsync(formData);
        toast.success("獎品創建成功");
      }
      setIsDialogOpen(false);
      refetch();
    } catch (error: any) {
      toast.error(error.message || "操作失敗");
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    try {
      await deleteMutation.mutateAsync({ id: deletingId });
      toast.success("獎品刪除成功");
      setIsDeleteDialogOpen(false);
      setDeletingId(null);
      refetch();
    } catch (error: any) {
      toast.error(error.message || "刪除失敗");
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8">
      <div className="flex items-center gap-2 mb-4">
        <Button variant="outline" size="sm" onClick={() => window.history.back()}>
          返回上一頁
        </Button>
        <Button variant="outline" size="sm" onClick={() => window.location.href = '/admin'}>
          返回首頁
        </Button>
      </div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">獎品管理</h1>
          <p className="text-muted-foreground mt-1">管理系統中的所有可兌換獎品</p>
        </div>
        <Button onClick={() => handleOpenDialog()} className="gap-2">
          <Plus className="w-4 h-4" />
          新增獎品
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {rewards?.map((reward) => (
          <Card key={reward.id} className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center justify-between">
                <span className="flex items-center gap-2">
                  {reward.icon || "🎁"}
                  {reward.name}
                </span>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleOpenDialog(reward)}
                  >
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setDeletingId(reward.id);
                      setIsDeleteDialogOpen(true);
                    }}
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              </CardTitle>
              <CardDescription>{reward.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Badge className={`${getTierColor(reward.tier)} text-white`}>
                    {getTierLabel(reward.tier)}
                  </Badge>
                  <Badge variant="outline" className="gap-1">
                    <Package className="w-3 h-3" />
                    {reward.stock === -1 ? "無限" : `${reward.stock} 個`}
                  </Badge>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">獎品內容</span>
                    <span className="font-medium">{reward.rewardType} × {reward.amount}</span>
                  </div>

                  {reward.goldenTalismansCost > 0 && (
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">金符成本</span>
                      <span className="font-medium">🔑 {reward.goldenTalismansCost}</span>
                    </div>
                  )}

                  {reward.rainbowStonesCost > 0 && (
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">彩石成本</span>
                      <span className="font-medium">💎 {reward.rainbowStonesCost}</span>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingReward ? "編輯獎品" : "新增獎品"}</DialogTitle>
            <DialogDescription>
              {editingReward ? "修改獎品的詳細資訊" : "創建一個新的可兌換獎品"}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">獎品名稱</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="例如：積分禮包"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="description">獎品描述</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="例如：獲得額外積分獎勵"
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="rewardType">獎品類型</Label>
                <Input
                  id="rewardType"
                  value={formData.rewardType}
                  onChange={(e) => setFormData({ ...formData, rewardType: e.target.value })}
                  placeholder="例如：POINTS"
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="amount">獎品數量</Label>
                <Input
                  id="amount"
                  type="number"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: parseInt(e.target.value) || 0 })}
                  min="1"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="goldenTalismansCost">金符成本 🔑</Label>
                <Input
                  id="goldenTalismansCost"
                  type="number"
                  value={formData.goldenTalismansCost}
                  onChange={(e) => setFormData({ ...formData, goldenTalismansCost: parseInt(e.target.value) || 0 })}
                  min="0"
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="rainbowStonesCost">彩石成本 💎</Label>
                <Input
                  id="rainbowStonesCost"
                  type="number"
                  value={formData.rainbowStonesCost}
                  onChange={(e) => setFormData({ ...formData, rainbowStonesCost: parseInt(e.target.value) || 0 })}
                  min="0"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="stock">庫存數量</Label>
                <Input
                  id="stock"
                  type="number"
                  value={formData.stock}
                  onChange={(e) => setFormData({ ...formData, stock: parseInt(e.target.value) || 0 })}
                  min="-1"
                  placeholder="-1 表示無限"
                />
                <p className="text-xs text-muted-foreground">-1 表示無限庫存</p>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="tier">稀有度等級</Label>
                <Input
                  id="tier"
                  type="number"
                  value={formData.tier}
                  onChange={(e) => setFormData({ ...formData, tier: parseInt(e.target.value) || 1 })}
                  min="1"
                  max="5"
                />
                <p className="text-xs text-muted-foreground">1=普通, 2=稀有, 3=史詩, 4=傳說, 5=神話</p>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              取消
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={createMutation.isPending || updateMutation.isPending}
            >
              {(createMutation.isPending || updateMutation.isPending) && (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              )}
              {editingReward ? "更新" : "創建"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>確認刪除</AlertDialogTitle>
            <AlertDialogDescription>
              您確定要刪除這個獎品嗎？此操作無法撤銷。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeletingId(null)}>取消</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              刪除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
