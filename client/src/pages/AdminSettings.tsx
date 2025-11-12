import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { AlertTriangle, ArrowLeft, Settings, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Link, useLocation } from "wouter";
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

export default function AdminSettings() {
  const { user, loading } = useAuth();
  const [, navigate] = useLocation();
  const [showResetDialog, setShowResetDialog] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  const resetMutation = trpc.admin.resetAllBadges.useMutation({
    onSuccess: (data) => {
      toast.success(data.message);
      setIsResetting(false);
      setShowResetDialog(false);
    },
    onError: (error) => {
      toast.error(error.message || "重置失敗");
      setIsResetting(false);
    },
  });

  const handleReset = () => {
    setIsResetting(true);
    resetMutation.mutate();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">載入中...</p>
        </div>
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-100 flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle className="text-red-600">權限不足</CardTitle>
            <CardDescription>只有管理員可以訪問此頁面</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => navigate("/")} className="w-full">
              返回首頁
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-100">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => window.history.back()}>
                  返回上一頁
                </Button>
                <Button variant="outline" size="sm" onClick={() => window.location.href = '/admin'}>
                  返回首頁
                </Button>
              </div>
              <div className="flex items-center gap-2">
                <Settings className="w-6 h-6 text-purple-600" />
                <h1 className="text-2xl font-bold text-gray-800">系統設定</h1>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Danger Zone */}
          <Card className="border-red-200">
            <CardHeader>
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-600" />
                <CardTitle className="text-red-600">危險區域</CardTitle>
              </div>
              <CardDescription>
                這些操作無法撤銷，請謹慎使用
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Reset All Badges */}
              <div className="flex items-center justify-between p-4 bg-red-50 rounded-lg border border-red-200">
                <div>
                  <h3 className="font-semibold text-gray-800">重置所有學生徽章記錄</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    清空所有學生的徽章收藏記錄，此操作無法撤銷
                  </p>
                </div>
                <Button
                  variant="destructive"
                  onClick={() => setShowResetDialog(true)}
                  disabled={isResetting}
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  重置徽章記錄
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Badge Management */}
          <Card>
            <CardHeader>
              <CardTitle>徽章管理</CardTitle>
              <CardDescription>
                管理系統中的徽章圖片和設定
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/admin/badge-images">
                <Button className="w-full">
                  前往徽章圖片管理
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Reset Confirmation Dialog */}
      <AlertDialog open={showResetDialog} onOpenChange={setShowResetDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="w-5 h-5" />
              確認重置所有徽章記錄？
            </AlertDialogTitle>
            <AlertDialogDescription className="space-y-2">
              <p>此操作將會：</p>
              <ul className="list-disc list-inside space-y-1 text-sm">
                <li>清空所有學生的徽章收藏記錄</li>
                <li>無法恢復已刪除的數據</li>
                <li>學生的積分和鑰匙不受影響</li>
              </ul>
              <p className="font-semibold text-red-600 mt-4">
                這個操作無法撤銷，請確認是否繼續？
              </p>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isResetting}>取消</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleReset}
              disabled={isResetting}
              className="bg-red-600 hover:bg-red-700"
            >
              {isResetting ? "重置中..." : "確認重置"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
