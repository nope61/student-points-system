import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { APP_TITLE } from "@/const";
import { trpc } from "@/lib/trpc";
import { Loader2, Home, LogOut, Trophy, TrendingUp, TrendingDown, Calendar, User, Sparkles, Edit, LineChart as LineChartIcon } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from "recharts";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Link, useLocation } from "wouter";
import { Badge } from "@/components/ui/badge";
import { AchievementUnlockModal } from "@/components/AchievementUnlockModal";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function StudentDashboard() {
  const [, setLocation] = useLocation();
  const { data: student, isLoading } = trpc.studentAuth.me.useQuery();
  const { data: pointHistory } = trpc.points.history.useQuery(
    { studentId: student?.id, limit: 50 },
    { enabled: !!student?.id }
  );
  const { data: lotteryHistory } = trpc.lottery.history.useQuery(
    { studentId: student?.id, limit: 50 },
    { enabled: !!student?.id }
  );
  const utils = trpc.useUtils();

  const [editNameOpen, setEditNameOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [lotteryDialogOpen, setLotteryDialogOpen] = useState(false);
  const [pointsSpent, setPointsSpent] = useState("");
  const [resultDialogOpen, setResultDialogOpen] = useState(false);
  const [prizeResult, setPrizeResult] = useState("");

  useEffect(() => {
    if (!isLoading && !student) {
      setLocation("/student-login");
    }
  }, [student, isLoading, setLocation]);

  useEffect(() => {
    if (student) {
      setNewName(student.name);
    }
  }, [student]);

  const logout = trpc.studentAuth.logout.useMutation({
    onSuccess: () => {
      toast.success("已登出");
      setLocation("/");
    },
  });

  const updateName = trpc.students.updateName.useMutation({
    onSuccess: () => {
      toast.success("名字已更新");
      utils.studentAuth.me.invalidate();
      setEditNameOpen(false);
    },
    onError: (error: any) => {
      toast.error(`更新失敗: ${error.message}`);
    },
  });

  const [newAchievements, setNewAchievements] = useState<any[]>([]);
  const [showAchievementModal, setShowAchievementModal] = useState(false);

  const drawLottery = trpc.lottery.drawForStudent.useMutation({
    onSuccess: (data: any) => {
      setPrizeResult(data.prize);
      setResultDialogOpen(true);
      utils.studentAuth.me.invalidate();
      utils.lottery.history.invalidate();
      setLotteryDialogOpen(false);
      setPointsSpent("");
      
      // Show achievement unlock modal if any new achievements
      if (data.newAchievements && data.newAchievements.length > 0) {
        setNewAchievements(data.newAchievements);
        setShowAchievementModal(true);
      }
    },
    onError: (error: any) => {
      toast.error(`抽獎失敗: ${error.message}`);
    },
  });

  const handleUpdateName = () => {
    if (!newName.trim()) {
      toast.error("名字不能為空");
      return;
    }
    if (student) {
      updateName.mutate({ id: student.id, name: newName });
    }
  };

  const handleDrawLottery = () => {
    if (!pointsSpent) {
      toast.error("請輸入消耗積分");
      return;
    }

    const points = parseInt(pointsSpent);
    if (isNaN(points) || points <= 0) {
      toast.error("請輸入有效的積分數量");
      return;
    }

    if (student && student.currentPoints < points) {
      toast.error("積分不足");
      return;
    }

    if (student) {
      drawLottery.mutate({
        studentId: student.id,
        pointsSpent: points,
      });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-teal-100">
        <Loader2 className="w-8 h-8 animate-spin text-green-600" />
      </div>
    );
  }

  if (!student) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-teal-100">
      <header className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="icon">
                <Home className="w-5 h-5" />
              </Button>
            </Link>
            <h1 className="text-2xl font-bold text-green-900">{APP_TITLE}</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">
              {student.name} ({student.studentNumber})
            </span>
            <Button variant="outline" size="sm" onClick={() => logout.mutate()}>
              <LogOut className="w-4 h-4 mr-2" />
              登出
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-5xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-3xl font-bold text-green-900">我的積分</h2>
            <Button
              variant="outline"
              onClick={() => setEditNameOpen(true)}
              className="gap-2"
            >
              <Edit className="w-4 h-4" />
              修改名字
            </Button>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <LineChartIcon className="w-5 h-5" />
                積分變動趨勢
              </CardTitle>
            </CardHeader>
            <CardContent>
              {pointHistory && pointHistory.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart
                    data={[...pointHistory].reverse().map((record, index, arr) => {
                      // Calculate cumulative points at each record
                      let cumulativePoints = student.currentPoints;
                      for (let i = arr.length - 1; i > index; i--) {
                        cumulativePoints -= arr[i].points;
                      }
                      return {
                        date: new Date(record.createdAt).toLocaleDateString('zh-TW', { month: 'short', day: 'numeric' }),
                        points: cumulativePoints,
                        change: record.points,
                      };
                    })}
                    margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="colorPoints" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis 
                      dataKey="date" 
                      stroke="#6b7280"
                      style={{ fontSize: '12px' }}
                    />
                    <YAxis 
                      stroke="#6b7280"
                      style={{ fontSize: '12px' }}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'white', 
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px',
                        padding: '8px'
                      }}
                      formatter={(value: any, name: string) => {
                        if (name === 'points') return [value, '積分'];
                        if (name === 'change') return [value > 0 ? `+${value}` : value, '變動'];
                        return [value, name];
                      }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="points" 
                      stroke="#10b981" 
                      strokeWidth={2}
                      fillOpacity={1} 
                      fill="url(#colorPoints)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                  暫無數據可顯示
                </div>
              )}
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="border-2 border-green-200 bg-gradient-to-br from-green-50 to-green-100">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-green-700 flex items-center gap-2">
                  <Trophy className="w-4 h-4" />
                  當前積分
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-4xl font-bold text-green-900">{student.currentPoints}</p>
              </CardContent>
            </Card>

            <Card className="border-2 border-teal-200 bg-gradient-to-br from-teal-50 to-teal-100">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-teal-700 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" />
                  累計獲得
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-4xl font-bold text-teal-900">{student.totalEarned}</p>
              </CardContent>
            </Card>

            <Card className="border-2 border-orange-200 bg-gradient-to-br from-orange-50 to-orange-100">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-orange-700 flex items-center gap-2">
                  <TrendingDown className="w-4 h-4" />
                  累計使用
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-4xl font-bold text-orange-900">{student.totalSpent}</p>
              </CardContent>
            </Card>
          </div>

          <Card className="border-2 border-purple-200">
            <CardHeader className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
              <CardTitle className="text-2xl flex items-center gap-3">
                <Sparkles className="w-6 h-6" />
                參與抽獎
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <p className="text-muted-foreground mb-4">
                使用您的積分參與抽獎，有機會獲得不同等級的獎品！
              </p>
              <Button
                onClick={() => setLotteryDialogOpen(true)}
                className="w-full h-12 text-lg gap-2 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                disabled={student.currentPoints === 0}
              >
                <Sparkles className="w-5 h-5" />
                立即抽獎
              </Button>
              {student.currentPoints === 0 && (
                <p className="text-sm text-muted-foreground text-center mt-2">
                  積分不足，無法參與抽獎
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                積分變動記錄
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {pointHistory && pointHistory.length > 0 ? (
                  pointHistory.map((record) => (
                    <div
                      key={record.id}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          {record.points > 0 ? (
                            <Badge className="bg-green-500">+{record.points}</Badge>
                          ) : (
                            <Badge variant="destructive">{record.points}</Badge>
                          )}
                          <span className="text-sm text-muted-foreground">
                            {record.reason || (record.points > 0 ? "加分" : "減分")}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          {new Date(record.createdAt).toLocaleString('zh-TW')}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-muted-foreground py-8">暫無積分記錄</p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="w-5 h-5" />
                我的抽獎記錄
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {lotteryHistory && lotteryHistory.length > 0 ? (
                  lotteryHistory.map((record) => (
                    <div
                      key={record.id}
                      className="flex items-center justify-between p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg hover:shadow-md transition-shadow"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-1">
                          <span className="text-2xl">🎁</span>
                          <span className="font-semibold text-purple-700 text-lg">
                            {record.prize}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>消耗 {record.pointsSpent} 積分</span>
                          <span>{new Date(record.createdAt).toLocaleString('zh-TW')}</span>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-muted-foreground py-8">暫無抽獎記錄</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      <Dialog open={editNameOpen} onOpenChange={setEditNameOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>修改名字</DialogTitle>
            <DialogDescription>請輸入新的名字</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="newName">新名字</Label>
              <Input
                id="newName"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="請輸入新名字"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditNameOpen(false)}>
              取消
            </Button>
            <Button onClick={handleUpdateName} disabled={updateName.isPending}>
              {updateName.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              確認
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={lotteryDialogOpen} onOpenChange={setLotteryDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>參與抽獎</DialogTitle>
            <DialogDescription>
              請輸入要消耗的積分數量（當前積分: {student.currentPoints}）
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="points">消耗積分</Label>
              <Input
                id="points"
                type="number"
                min="1"
                max={student.currentPoints}
                value={pointsSpent}
                onChange={(e) => setPointsSpent(e.target.value)}
                placeholder="請輸入積分"
              />
            </div>
            <div className="text-sm text-muted-foreground">
              <p className="font-semibold mb-2">獎項說明：</p>
              <div className="grid grid-cols-2 gap-2">
                <div className="p-2 bg-yellow-50 rounded">🥇 一等獎 (5%)</div>
                <div className="p-2 bg-gray-100 rounded">🥈 二等獎 (15%)</div>
                <div className="p-2 bg-orange-50 rounded">🥉 三等獎 (30%)</div>
                <div className="p-2 bg-blue-50 rounded">🎁 參與獎 (50%)</div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setLotteryDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleDrawLottery} disabled={drawLottery.isPending}>
              {drawLottery.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              確認抽獎
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={resultDialogOpen} onOpenChange={setResultDialogOpen}>
        <DialogContent className="text-center">
          <DialogHeader>
            <DialogTitle className="text-2xl">🎉 恭喜獲得</DialogTitle>
          </DialogHeader>
          <div className="py-8">
            <p className="text-5xl font-bold text-purple-600 mb-4">{prizeResult}</p>
            <p className="text-muted-foreground">恭喜您獲得了 {prizeResult}！</p>
          </div>
          <DialogFooter>
            <Button onClick={() => setResultDialogOpen(false)} className="w-full">
              確定
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Achievement Unlock Modal */}
      {showAchievementModal && (
        <AchievementUnlockModal
          achievements={newAchievements}
          onClose={() => {
            setShowAchievementModal(false);
            setNewAchievements([]);
          }}
        />
      )}
    </div>
  );
}
