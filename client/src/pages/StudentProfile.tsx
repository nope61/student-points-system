import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { APP_TITLE } from "@/const";
import { trpc } from "@/lib/trpc";
import { Loader2, Home, ArrowLeft, TrendingUp, Award, History, Edit, Key, Trophy, Gift } from "lucide-react";
import { Link, useParams } from "wouter";
import { useState } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function StudentProfile() {
  const params = useParams();
  const studentId = params.id ? parseInt(params.id) : null;
  
  const [nameDialogOpen, setNameDialogOpen] = useState(false);
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  const { data: student, isLoading: studentLoading } = trpc.students.getById.useQuery(
    { id: studentId! },
    { enabled: !!studentId }
  );
  
  const { data: activityLog, isLoading: activityLoading } = trpc.students.getActivityLog.useQuery(
    { studentId: studentId! },
    { enabled: !!studentId }
  );
  
  const utils = trpc.useUtils();
  
  const updateNameMutation = trpc.students.updateName.useMutation({
    onSuccess: () => {
      toast.success("名字修改成功！");
      setNameDialogOpen(false);
      setNewName("");
      utils.students.getById.invalidate({ id: studentId! });
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
  
  const updatePasswordMutation = trpc.students.updatePassword.useMutation({
    onSuccess: () => {
      toast.success("密碼修改成功！");
      setPasswordDialogOpen(false);
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const isLoading = studentLoading || activityLoading;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-pink-100">
        <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
      </div>
    );
  }

  if (!student) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-pink-100">
        <Card className="w-96">
          <CardHeader>
            <CardTitle>找不到學生</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-4 text-muted-foreground">無法找到該學生的資料</p>
            <Link href="/students">
              <Button className="w-full">返回學生列表</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100">
      <header className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/students">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <Link href="/">
              <Button variant="ghost" size="icon">
                <Home className="w-5 h-5" />
              </Button>
            </Link>
            <h1 className="text-2xl font-bold text-purple-900">{APP_TITLE}</h1>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* 學生資料卡片 */}
        <Card className="mb-6 border-2 border-purple-300 bg-gradient-to-r from-purple-50 to-pink-50">
          <CardHeader>
            <CardTitle className="text-3xl text-purple-900 flex items-center gap-3">
              <div className="w-16 h-16 rounded-full bg-purple-500 text-white flex items-center justify-center text-2xl font-bold">
                {student.name.charAt(0)}
              </div>
              <div>
                <div>{student.name}</div>
                <div className="text-sm font-normal text-muted-foreground">{student.studentNumber}</div>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2 mb-4">
              <Dialog open={nameDialogOpen} onOpenChange={setNameDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm" className="gap-2">
                    <Edit className="w-4 h-4" />
                    修改名字
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>修改名字</DialogTitle>
                    <DialogDescription>
                      請輸入新的名字
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="newName">新名字</Label>
                      <Input
                        id="newName"
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        placeholder={student.name}
                      />
                    </div>
                    <Button
                      onClick={() => {
                        if (!newName.trim()) {
                          toast.error("請輸入新名字");
                          return;
                        }
                        updateNameMutation.mutate({ id: studentId!, name: newName });
                      }}
                      disabled={updateNameMutation.isPending}
                      className="w-full"
                    >
                      {updateNameMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "確認修改"}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
              
              <Dialog open={passwordDialogOpen} onOpenChange={setPasswordDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm" className="gap-2">
                    <Key className="w-4 h-4" />
                    修改密碼
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>修改密碼</DialogTitle>
                    <DialogDescription>
                      請輸入舊密碼和新密碼
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="oldPassword">舊密碼</Label>
                      <Input
                        id="oldPassword"
                        type="password"
                        value={oldPassword}
                        onChange={(e) => setOldPassword(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="newPassword">新密碼</Label>
                      <Input
                        id="newPassword"
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword">確認新密碼</Label>
                      <Input
                        id="confirmPassword"
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                      />
                    </div>
                    <Button
                      onClick={() => {
                        if (!oldPassword || !newPassword || !confirmPassword) {
                          toast.error("請填寫完整資料");
                          return;
                        }
                        if (newPassword !== confirmPassword) {
                          toast.error("新密碼與確認密碼不一致");
                          return;
                        }
                        updatePasswordMutation.mutate({
                          id: studentId!,
                          oldPassword,
                          newPassword,
                        });
                      }}
                      disabled={updatePasswordMutation.isPending}
                      className="w-full"
                    >
                      {updatePasswordMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "確認修改"}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
              
              <Link href={`/student/${studentId}/achievements`}>
                <Button variant="outline" size="sm" className="gap-2">
                  <Award className="w-4 h-4" />
                  我的成就
                </Button>
              </Link>
              
              <Link href={`/student/${studentId}/rewards`}>
                <Button variant="outline" size="sm" className="gap-2">
                  <Gift className="w-4 h-4" />
                  獎品兌換
                </Button>
              </Link>
              
              <Link href={`/student/${studentId}/achievement-leaderboard`}>
                <Button variant="outline" size="sm" className="gap-2">
                  <Trophy className="w-4 h-4" />
                  成就排行榜
                </Button>
              </Link>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white rounded-lg p-4 shadow-sm">
                <p className="text-sm text-muted-foreground mb-1">當前積分</p>
                <p className="text-3xl font-bold text-purple-600">{student.currentPoints}</p>
              </div>
              <div className="bg-white rounded-lg p-4 shadow-sm">
                <p className="text-sm text-muted-foreground mb-1">累計獲得</p>
                <p className="text-3xl font-bold text-green-600">{student.totalEarned}</p>
              </div>
              <div className="bg-white rounded-lg p-4 shadow-sm">
                <p className="text-sm text-muted-foreground mb-1">累計使用</p>
                <p className="text-3xl font-bold text-orange-600">{student.totalSpent}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 學生活動記錄 */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <History className="w-5 h-5" />
              學生活動記錄
            </CardTitle>
          </CardHeader>
          <CardContent>
            {activityLog && activityLog.length > 0 ? (
              <div className="space-y-3 max-h-[600px] overflow-y-auto">
                {activityLog.map((activity: any, index: number) => (
                  <div
                    key={`${activity.type}-${activity.id}-${index}`}
                    className={`flex items-start gap-3 p-4 rounded-lg border ${
                      activity.type === 'points' ? 'bg-blue-50 border-blue-200' :
                      activity.type === 'key' ? 'bg-purple-50 border-purple-200' :
                      activity.type === 'gacha' ? 'bg-yellow-50 border-yellow-200' :
                      'bg-green-50 border-green-200'
                    }`}
                  >
                    <div className="flex-shrink-0 mt-1">
                      {activity.type === 'points' && <TrendingUp className="w-5 h-5 text-blue-600" />}
                      {activity.type === 'key' && <Key className="w-5 h-5 text-purple-600" />}
                      {activity.type === 'gacha' && <Award className="w-5 h-5 text-yellow-600" />}
                      {activity.type === 'achievement' && <Trophy className="w-5 h-5 text-green-600" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm">{activity.description}</p>
                      {activity.details && (
                        <p className="text-sm text-muted-foreground mt-1">{activity.details}</p>
                      )}
                      <p className="text-xs text-muted-foreground mt-2">
                        {new Date(activity.timestamp).toLocaleString('zh-TW')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8">暫無活動記錄</p>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
