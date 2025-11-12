import { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Loader2, Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

type Achievement = {
  id: number;
  name: string;
  description: string;
  category: string;
  targetValue: number;
  rewardType: string;
  rewardAmount: number;
};

type AchievementFormData = {
  name: string;
  description: string;
  category: "COLLECTOR" | "CONNOISSEUR" | "MILESTONE" | "ULTIMATE_LEGEND";
  conditionType: string;
  conditionValue: number;
  rewardType: "POINTS" | "GOLDEN_TALISMAN" | "RAINBOW_STONE";
  rewardAmount: number;
};

export default function AchievementManagement() {
  const { data: achievements, isLoading, refetch } = trpc.achievements.getAllTemplates.useQuery();
  const createMutation = trpc.achievements.createAchievement.useMutation();
  const updateMutation = trpc.achievements.updateAchievement.useMutation();
  const deleteMutation = trpc.achievements.deleteAchievement.useMutation();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editingAchievement, setEditingAchievement] = useState<Achievement | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<AchievementFormData>({
    name: "",
    description: "",
    category: "COLLECTOR",
    conditionType: "BADGE_COUNT",
    conditionValue: 1,
    rewardType: "POINTS",
    rewardAmount: 100,
  });

  const categoryLabels: Record<string, string> = {
    COLLECTOR: "收藏家",
    CONNOISSEUR: "鑑賞家",
    MILESTONE: "里程碑",
    ULTIMATE_LEGEND: "終極傳說"
  };

  const categoryColors: Record<string, string> = {
    COLLECTOR: "bg-blue-500",
    CONNOISSEUR: "bg-purple-500",
    MILESTONE: "bg-green-500",
    ULTIMATE_LEGEND: "bg-red-500"
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "COLLECTOR":
        return "📦";
      case "CONNOISSEUR":
        return "🎨";
      case "MILESTONE":
        return "🏆";
      case "ULTIMATE_LEGEND":
        return "👑";
      default:
        return "🎯";
    }
  };

  const getRewardIcon = (rewardType: string) => {
    switch (rewardType) {
      case "POINTS":
        return "⭐";
      case "GOLDEN_TALISMAN":
        return "🔑";
      case "RAINBOW_STONE":
        return "💎";
      default:
        return "🎁";
    }
  };

  const handleOpenDialog = (achievement?: Achievement) => {
    if (achievement) {
      setEditingAchievement(achievement);
      setFormData({
        name: achievement.name,
        description: achievement.description,
        category: achievement.category as any,
        conditionType: "BADGE_COUNT",
        conditionValue: achievement.targetValue,
        rewardType: achievement.rewardType as any,
        rewardAmount: achievement.rewardAmount,
      });
    } else {
      setEditingAchievement(null);
      setFormData({
        name: "",
        description: "",
        category: "COLLECTOR",
        conditionType: "BADGE_COUNT",
        conditionValue: 1,
        rewardType: "POINTS",
        rewardAmount: 100,
      });
    }
    setIsDialogOpen(true);
  };

  const handleSubmit = async () => {
    try {
      if (editingAchievement) {
        await updateMutation.mutateAsync({
          id: editingAchievement.id,
          ...formData,
        });
        toast.success("成就更新成功");
      } else {
        await createMutation.mutateAsync(formData);
        toast.success("成就創建成功");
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
      toast.success("成就刪除成功");
      setIsDeleteDialogOpen(false);
      setDeletingId(null);
      refetch();
    } catch (error: any) {
      toast.error(error.message || "刪除失敗");
    }
  };

  const groupedAchievements = achievements?.reduce((acc, achievement) => {
    const category = achievement.category;
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(achievement);
    return acc;
  }, {} as Record<string, Achievement[]>);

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
          <h1 className="text-3xl font-bold">成就管理</h1>
          <p className="text-muted-foreground mt-1">管理系統中的所有成就模板</p>
        </div>
        <Button onClick={() => handleOpenDialog()} className="gap-2">
          <Plus className="w-4 h-4" />
          新增成就
        </Button>
      </div>

      <div className="space-y-8">
        {Object.entries(groupedAchievements || {}).map(([category, categoryAchievements]: [string, any]) => (
          <div key={category}>
            <div className="flex items-center gap-3 mb-4">
              <div className={`w-10 h-10 rounded-full ${categoryColors[category]} flex items-center justify-center text-white text-xl`}>
                {getCategoryIcon(category)}
              </div>
              <div>
                <h2 className="text-2xl font-bold">{categoryLabels[category]}</h2>
                <p className="text-sm text-muted-foreground">{categoryAchievements.length} 個成就</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {categoryAchievements.map((achievement: any) => (
                <Card key={achievement.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg flex items-center justify-between">
                      <span className="flex items-center gap-2">
                        {getCategoryIcon(achievement.category)}
                        {achievement.name}
                      </span>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleOpenDialog(achievement)}
                        >
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setDeletingId(achievement.id);
                            setIsDeleteDialogOpen(true);
                          }}
                        >
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
                      </div>
                    </CardTitle>
                    <CardDescription>{achievement.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">目標值</span>
                        <span className="font-medium">{achievement.targetValue}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">獎勵</span>
                        <span className="font-medium">
                          {getRewardIcon(achievement.rewardType)} {achievement.rewardAmount}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ))}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingAchievement ? "編輯成就" : "新增成就"}</DialogTitle>
            <DialogDescription>
              {editingAchievement ? "修改成就的詳細資訊" : "創建一個新的成就模板"}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">成就名稱</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="例如：徽章收藏家"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="description">成就描述</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="例如：收集10個不同的徽章"
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="category">成就類別</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value: any) => setFormData({ ...formData, category: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="COLLECTOR">📦 收藏家</SelectItem>
                    <SelectItem value="CONNOISSEUR">🎨 鑑賞家</SelectItem>
                    <SelectItem value="MILESTONE">🏆 里程碑</SelectItem>
                    <SelectItem value="ULTIMATE_LEGEND">👑 終極傳說</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="conditionType">條件類型</Label>
                <Input
                  id="conditionType"
                  value={formData.conditionType}
                  onChange={(e) => setFormData({ ...formData, conditionType: e.target.value })}
                  placeholder="例如：BADGE_COUNT"
                />
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="conditionValue">目標值</Label>
              <Input
                id="conditionValue"
                type="number"
                value={formData.conditionValue}
                onChange={(e) => setFormData({ ...formData, conditionValue: parseInt(e.target.value) || 0 })}
                min="1"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="rewardType">獎勵類型</Label>
                <Select
                  value={formData.rewardType}
                  onValueChange={(value: any) => setFormData({ ...formData, rewardType: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="POINTS">⭐ 積分</SelectItem>
                    <SelectItem value="GOLDEN_TALISMAN">🔑 金符</SelectItem>
                    <SelectItem value="RAINBOW_STONE">💎 彩石</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="rewardAmount">獎勵數量</Label>
                <Input
                  id="rewardAmount"
                  type="number"
                  value={formData.rewardAmount}
                  onChange={(e) => setFormData({ ...formData, rewardAmount: parseInt(e.target.value) || 0 })}
                  min="1"
                />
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
              {editingAchievement ? "更新" : "創建"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>確認刪除</AlertDialogTitle>
            <AlertDialogDescription>
              您確定要刪除這個成就嗎？此操作無法撤銷。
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
