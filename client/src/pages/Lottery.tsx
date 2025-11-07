import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { APP_TITLE, getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { Loader2, Home, Sparkles, History } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Link } from "wouter";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function Lottery() {
  const { user, loading: authLoading, isAuthenticated } = useAuth();
  const { data: students, isLoading: studentsLoading } = trpc.students.list.useQuery();
  const { data: lotteryHistory } = trpc.lottery.history.useQuery({ limit: 20 });
  const utils = trpc.useUtils();
  
  const [selectedStudent, setSelectedStudent] = useState<string>("");
  const [pointsSpent, setPointsSpent] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [resultDialogOpen, setResultDialogOpen] = useState(false);
  const [prizeResult, setPrizeResult] = useState("");

  const drawLottery = trpc.lottery.draw.useMutation({
    onSuccess: (data) => {
      setPrizeResult(data.prize);
      setResultDialogOpen(true);
      utils.students.list.invalidate();
      utils.lottery.history.invalidate();
      setDialogOpen(false);
      setSelectedStudent("");
      setPointsSpent("");
    },
    onError: (error) => {
      toast.error(`抽獎失敗: ${error.message}`);
    },
  });

  const handleOpenDialog = () => {
    if (!selectedStudent) {
      toast.error("請選擇學生");
      return;
    }
    setDialogOpen(true);
  };

  const handleDraw = () => {
    if (!selectedStudent || !pointsSpent) {
      toast.error("請填寫完整資料");
      return;
    }

    const points = parseInt(pointsSpent);
    if (isNaN(points) || points <= 0) {
      toast.error("請輸入有效的積分數量");
      return;
    }

    const student = students?.find(s => s.id.toString() === selectedStudent);
    if (student && student.currentPoints < points) {
      toast.error("積分不足");
      return;
    }

    drawLottery.mutate({
      studentId: parseInt(selectedStudent),
      pointsSpent: points,
    });
  };

  if (authLoading || studentsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-pink-100">
        <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-pink-100">
        <Card className="w-96">
          <CardHeader>
            <CardTitle>需要登入</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-4 text-muted-foreground">請先登入以使用抽獎功能</p>
            <Button asChild className="w-full">
              <a href={getLoginUrl()}>登入</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const selectedStudentData = students?.find(s => s.id.toString() === selectedStudent);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100">
      <header className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="icon">
                <Home className="w-5 h-5" />
              </Button>
            </Link>
            <h1 className="text-2xl font-bold text-purple-900">{APP_TITLE}</h1>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/students">
              <Button variant="outline">返回學生管理</Button>
            </Link>
            <span className="text-sm text-muted-foreground">歡迎，{user?.name}</span>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-8">
          <Card className="border-2 border-purple-200 shadow-xl">
            <CardHeader className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
              <CardTitle className="text-3xl flex items-center gap-3">
                <Sparkles className="w-8 h-8" />
                積分抽獎
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="student">選擇學生</Label>
                  <Select value={selectedStudent} onValueChange={setSelectedStudent}>
                    <SelectTrigger>
                      <SelectValue placeholder="請選擇學生" />
                    </SelectTrigger>
                    <SelectContent>
                      {students?.map((student) => (
                        <SelectItem key={student.id} value={student.id.toString()}>
                          {student.name} ({student.studentNumber}) - {student.currentPoints}分
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {selectedStudentData && (
                  <div className="p-4 bg-purple-50 rounded-lg">
                    <p className="text-sm text-muted-foreground mb-2">當前積分</p>
                    <p className="text-3xl font-bold text-purple-600">
                      {selectedStudentData.currentPoints} 分
                    </p>
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="points">消耗積分</Label>
                  <Input
                    id="points"
                    type="number"
                    min="1"
                    value={pointsSpent}
                    onChange={(e) => setPointsSpent(e.target.value)}
                    placeholder="請輸入消耗積分"
                  />
                </div>

                <Button
                  onClick={handleOpenDialog}
                  className="w-full h-14 text-lg gap-2 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                  disabled={!selectedStudent}
                >
                  <Sparkles className="w-5 h-5" />
                  開始抽獎
                </Button>

                <div className="pt-4 border-t">
                  <h3 className="text-sm font-semibold text-muted-foreground mb-2">獎項說明</h3>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="p-2 bg-yellow-50 rounded">🥇 一等獎 (5%)</div>
                    <div className="p-2 bg-gray-100 rounded">🥈 二等獎 (15%)</div>
                    <div className="p-2 bg-orange-50 rounded">🥉 三等獎 (30%)</div>
                    <div className="p-2 bg-blue-50 rounded">🎁 參與獎 (50%)</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <History className="w-5 h-5" />
                抽獎記錄
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {lotteryHistory && lotteryHistory.length > 0 ? (
                  lotteryHistory.map((record) => {
                    const student = students?.find(s => s.id === record.studentId);
                    return (
                      <div
                        key={record.id}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                      >
                        <div>
                          <p className="font-semibold">{student?.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(record.createdAt).toLocaleString('zh-TW')}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-purple-600">{record.prize}</p>
                          <p className="text-sm text-muted-foreground">
                            消耗 {record.pointsSpent} 分
                          </p>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-center text-muted-foreground py-8">暫無抽獎記錄</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>確認抽獎</DialogTitle>
            <DialogDescription>
              確定要為 {selectedStudentData?.name} 消耗 {pointsSpent} 積分進行抽獎嗎？
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleDraw} disabled={drawLottery.isPending}>
              {drawLottery.isPending && (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              )}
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
            <p className="text-muted-foreground">
              {selectedStudentData?.name} 獲得了 {prizeResult}！
            </p>
          </div>
          <DialogFooter>
            <Button onClick={() => setResultDialogOpen(false)} className="w-full">
              確定
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
