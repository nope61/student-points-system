import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { ArrowLeft, Check, X, Package } from "lucide-react";
import { useLocation } from "wouter";

type RedemptionStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'DELIVERED';

export default function AdminRewardReview() {
  const [, setLocation] = useLocation();
  const [statusFilter, setStatusFilter] = useState<RedemptionStatus | undefined>('PENDING');
  const [selectedRedemption, setSelectedRedemption] = useState<any>(null);
  const [adminNote, setAdminNote] = useState("");
  const [actionType, setActionType] = useState<'approve' | 'reject' | 'deliver' | null>(null);

  const { data: redemptions, isLoading, refetch } = trpc.admin.getRedemptions.useQuery({
    status: statusFilter,
  });

  const approveMutation = trpc.admin.approveRedemption.useMutation({
    onSuccess: () => {
      toast.success("兌換申請已批准");
      refetch();
      setSelectedRedemption(null);
      setAdminNote("");
    },
    onError: (error) => {
      toast.error(`批准失敗：${error.message}`);
    },
  });

  const rejectMutation = trpc.admin.rejectRedemption.useMutation({
    onSuccess: () => {
      toast.success("兌換申請已拒絕，金鑰匙已退還");
      refetch();
      setSelectedRedemption(null);
      setAdminNote("");
    },
    onError: (error) => {
      toast.error(`拒絕失敗：${error.message}`);
    },
  });

  const deliverMutation = trpc.admin.markAsDelivered.useMutation({
    onSuccess: () => {
      toast.success("已標記為已發放");
      refetch();
      setSelectedRedemption(null);
      setAdminNote("");
    },
    onError: (error) => {
      toast.error(`標記失敗：${error.message}`);
    },
  });

  const handleAction = () => {
    if (!selectedRedemption) return;

    const payload = {
      redemptionId: selectedRedemption.id,
      adminNote: adminNote || undefined,
    };

    if (actionType === 'approve') {
      approveMutation.mutate(payload);
    } else if (actionType === 'reject') {
      rejectMutation.mutate(payload);
    } else if (actionType === 'deliver') {
      deliverMutation.mutate(payload);
    }
  };

  const openActionDialog = (redemption: any, action: 'approve' | 'reject' | 'deliver') => {
    setSelectedRedemption(redemption);
    setActionType(action);
    setAdminNote("");
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      PENDING: { label: "待審核", className: "bg-yellow-500" },
      APPROVED: { label: "已批准", className: "bg-green-500" },
      REJECTED: { label: "已拒絕", className: "bg-red-500" },
      DELIVERED: { label: "已發放", className: "bg-blue-500" },
    };

    const config = statusConfig[status as keyof typeof statusConfig] || { label: status, className: "bg-gray-500" };
    return <Badge className={config.className}>{config.label}</Badge>;
  };

  const getTierBadge = (tier: number) => {
    const tierColors = [
      "bg-gray-400",
      "bg-green-500",
      "bg-blue-500",
      "bg-purple-500",
      "bg-yellow-500",
      "bg-orange-500",
      "bg-red-500",
      "bg-pink-500",
    ];

    return (
      <Badge className={tierColors[tier] || "bg-gray-500"}>
        Tier {tier}
      </Badge>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-yellow-50 p-4">
      <div className="container mx-auto max-w-7xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setLocation("/")}
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-orange-600">獎品兌換審核</h1>
              <p className="text-gray-600">管理學生的獎品兌換申請</p>
            </div>
          </div>
        </div>

        {/* Status Filter */}
        <div className="flex gap-2 mb-6">
          <Button
            variant={statusFilter === undefined ? "default" : "outline"}
            onClick={() => setStatusFilter(undefined)}
          >
            全部
          </Button>
          <Button
            variant={statusFilter === 'PENDING' ? "default" : "outline"}
            onClick={() => setStatusFilter('PENDING')}
          >
            待審核
          </Button>
          <Button
            variant={statusFilter === 'APPROVED' ? "default" : "outline"}
            onClick={() => setStatusFilter('APPROVED')}
          >
            已批准
          </Button>
          <Button
            variant={statusFilter === 'REJECTED' ? "default" : "outline"}
            onClick={() => setStatusFilter('REJECTED')}
          >
            已拒絕
          </Button>
          <Button
            variant={statusFilter === 'DELIVERED' ? "default" : "outline"}
            onClick={() => setStatusFilter('DELIVERED')}
          >
            已發放
          </Button>
        </div>

        {/* Redemptions List */}
        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-gray-500">載入中...</p>
          </div>
        ) : redemptions && redemptions.length > 0 ? (
          <div className="grid gap-4">
            {redemptions.map((redemption: any) => (
              <Card key={redemption.id} className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-bold">{redemption.rewardName}</h3>
                      {getTierBadge(redemption.rewardTier)}
                      {getStatusBadge(redemption.status)}
                    </div>
                    
                    <p className="text-gray-600 mb-3">{redemption.rewardDescription}</p>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500">學生：</span>
                        <span className="font-medium ml-2">
                          {redemption.studentName} ({redemption.studentNumber})
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500">所需金鑰匙：</span>
                        <span className="font-medium ml-2">
                          🔑 {redemption.requiredGoldenKeys} 把
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500">申請時間：</span>
                        <span className="font-medium ml-2">
                          {new Date(redemption.createdAt).toLocaleString('zh-TW')}
                        </span>
                      </div>
                      {redemption.adminNote && (
                        <div className="col-span-2">
                          <span className="text-gray-500">管理員備註：</span>
                          <span className="font-medium ml-2">{redemption.adminNote}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2 ml-4">
                    {redemption.status === 'PENDING' && (
                      <>
                        <Button
                          size="sm"
                          className="bg-green-500 hover:bg-green-600"
                          onClick={() => openActionDialog(redemption, 'approve')}
                        >
                          <Check className="h-4 w-4 mr-1" />
                          批准
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => openActionDialog(redemption, 'reject')}
                        >
                          <X className="h-4 w-4 mr-1" />
                          拒絕
                        </Button>
                      </>
                    )}
                    {redemption.status === 'APPROVED' && (
                      <Button
                        size="sm"
                        className="bg-blue-500 hover:bg-blue-600"
                        onClick={() => openActionDialog(redemption, 'deliver')}
                      >
                        <Package className="h-4 w-4 mr-1" />
                        標記已發放
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center">
            <p className="text-gray-500">暫無兌換申請</p>
          </Card>
        )}

        {/* Action Dialog */}
        <Dialog open={!!selectedRedemption} onOpenChange={() => setSelectedRedemption(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {actionType === 'approve' && '批准兌換申請'}
                {actionType === 'reject' && '拒絕兌換申請'}
                {actionType === 'deliver' && '標記為已發放'}
              </DialogTitle>
              <DialogDescription>
                {actionType === 'approve' && '確認批准此兌換申請？'}
                {actionType === 'reject' && '確認拒絕此兌換申請？金鑰匙將退還給學生。'}
                {actionType === 'deliver' && '確認已將獎品發放給學生？'}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              {selectedRedemption && (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="font-medium">{selectedRedemption.rewardName}</p>
                  <p className="text-sm text-gray-600">
                    學生：{selectedRedemption.studentName} ({selectedRedemption.studentNumber})
                  </p>
                </div>
              )}

              <div>
                <label className="text-sm font-medium mb-2 block">管理員備註（選填）</label>
                <Textarea
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  placeholder="輸入備註..."
                  rows={3}
                />
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setSelectedRedemption(null)}>
                取消
              </Button>
              <Button
                onClick={handleAction}
                disabled={approveMutation.isPending || rejectMutation.isPending || deliverMutation.isPending}
                className={
                  actionType === 'approve'
                    ? "bg-green-500 hover:bg-green-600"
                    : actionType === 'reject'
                    ? "bg-red-500 hover:bg-red-600"
                    : "bg-blue-500 hover:bg-blue-600"
                }
              >
                確認
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
