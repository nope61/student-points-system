import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { APP_TITLE, getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { Loader2, Plus, Minus, Trophy, Home, CheckSquare, Square, Eye, History } from "lucide-react";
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

export default function Students() {
  const { user, loading: authLoading, isAuthenticated } = useAuth();
  const { data: students, isLoading } = trpc.students.list.useQuery();
  const utils = trpc.useUtils();
  
  const [selectedStudent, setSelectedStudent] = useState<number | null>(null);
  const [selectedStudents, setSelectedStudents] = useState<number[]>([]);
  const [points, setPoints] = useState("");
  const [reason, setReason] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [batchDialogOpen, setBatchDialogOpen] = useState(false);
  const [operationType, setOperationType] = useState<"add" | "subtract">("add");
  const [batchOperationType, setBatchOperationType] = useState<"add" | "subtract">("add");

  const addPoints = trpc.points.add.useMutation({
    onSuccess: (data) => {
      toast.success(`成功加分！新積分: ${data.newPoints}`);
      utils.students.list.invalidate();
      setDialogOpen(false);
      setPoints("");
      setReason("");
    },
    onError: (error) => {
      toast.error(`加分失敗: ${error.message}`);
    },
  });

  const batchUpdate = trpc.points.batchUpdate.useMutation({
    onSuccess: (data: any) => {
      toast.success(`批量操作完成！成功: ${data.succeeded}，失敗: ${data.failed}`);
      utils.students.list.invalidate();
      setBatchDialogOpen(false);
      setPoints("");
      setReason("");
      setSelectedStudents([]);
    },
    onError: (error: any) => {
      toast.error(`批量操作失敗: ${error.message}`);
    },
  });

  const subtractPoints = trpc.points.subtract.useMutation({
    onSuccess: (data) => {
      toast.success(`成功減分！新積分: ${data.newPoints}`);
      utils.students.list.invalidate();
      setDialogOpen(false);
      setPoints("");
      setReason("");
    },
    onError: (error) => {
      toast.error(`減分失敗: ${error.message}`);
    },
  });

  const toggleStudentSelection = (studentId: number) => {
    setSelectedStudents(prev => 
      prev.includes(studentId) 
        ? prev.filter(id => id !== studentId)
        : [...prev, studentId]
    );
  };

  const toggleSelectAll = () => {
    if (students) {
      if (selectedStudents.length === students.length) {
        setSelectedStudents([]);
      } else {
        setSelectedStudents(students.map(s => s.id));
      }
    }
  };

  const handleBatchOperation = (type: "add" | "subtract") => {
    if (selectedStudents.length === 0) {
      toast.error("請先選擇學生");
      return;
    }
    setBatchOperationType(type);
    setBatchDialogOpen(true);
  };

  const handleBatchSubmit = () => {
    if (!points) {
      toast.error("請輸入積分");
      return;
    }

    const pointsValue = parseInt(points);
    if (isNaN(pointsValue) || pointsValue <= 0) {
      toast.error("請輸入有效的積分數量");
      return;
    }

    batchUpdate.mutate({
      studentIds: selectedStudents,
      points: batchOperationType === "add" ? pointsValue : -pointsValue,
      reason,
    });
  };

  const handleOpenDialog = (studentId: number, type: "add" | "subtract") => {
    setSelectedStudent(studentId);
    setOperationType(type);
    setDialogOpen(true);
  };

  const handleSubmit = () => {
    if (!selectedStudent || !points) {
      toast.error("請輸入積分");
      return;
    }

    const pointsNum = parseInt(points);
    if (isNaN(pointsNum) || pointsNum <= 0) {
      toast.error("請輸入有效的積分數量");
      return;
    }

    if (operationType === "add") {
      addPoints.mutate({
        studentId: selectedStudent,
        points: pointsNum,
        reason: reason || undefined,
      });
    } else {
      subtractPoints.mutate({
        studentId: selectedStudent,
        points: pointsNum,
        reason: reason || undefined,
      });
    }
  };

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <Card className="w-96">
          <CardHeader>
            <CardTitle>需要登入</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-4 text-muted-foreground">請先登入以管理學生積分</p>
            <Button asChild className="w-full">
              <a href={getLoginUrl()}>登入</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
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
          <Link href="/modification-history">
            <Button variant="outline" className="gap-2">
              <History className="w-4 h-4" />
              修改歷史
            </Button>
          </Link>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">歡迎，{user?.name}</span>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-3xl font-bold text-indigo-900">學生積分管理</h2>
          <Link href="/lottery">
            <Button variant="outline" className="gap-2">
              <Trophy className="w-4 h-4" />
              抽獎系統
            </Button>
          </Link>
        </div>

        {selectedStudents.length > 0 && (
          <Card className="mb-6 border-2 border-indigo-300 bg-indigo-50">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <span className="text-lg font-semibold text-indigo-900">
                    已選擇 {selectedStudents.length} 位學生
                  </span>
                  <Button variant="outline" size="sm" onClick={() => setSelectedStudents([])}>
                    取消選擇
                  </Button>
                </div>
                <div className="flex gap-2">
                  <Button 
                    onClick={() => handleBatchOperation("add")}
                    className="gap-2 bg-green-500 hover:bg-green-600"
                  >
                    <Plus className="w-4 h-4" />
                    批量加分
                  </Button>
                  <Button 
                    onClick={() => handleBatchOperation("subtract")}
                    variant="destructive"
                    className="gap-2"
                  >
                    <Minus className="w-4 h-4" />
                    批量減分
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="mb-4 flex items-center gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={toggleSelectAll}
            className="gap-2"
          >
            {selectedStudents.length === students?.length ? (
              <CheckSquare className="w-4 h-4" />
            ) : (
              <Square className="w-4 h-4" />
            )}
            {selectedStudents.length === students?.length ? "取消全選" : "全選"}
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {students?.map((student) => (
            <Card 
              key={student.id} 
              className={`hover:shadow-lg transition-all cursor-pointer ${
                selectedStudents.includes(student.id) 
                  ? 'border-2 border-indigo-500 bg-indigo-50' 
                  : ''
              }`}
              onClick={() => toggleStudentSelection(student.id)}
            >
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span>{student.name}</span>
                    <Link href={`/student/${student.id}`}>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={(e) => e.stopPropagation()}
                        className="gap-1"
                      >
                        <Eye className="w-3 h-3" />
                        查看
                      </Button>
                    </Link>
                  </div>
                  <span className="text-sm font-normal text-muted-foreground">
                    {student.studentNumber}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="text-center py-4 bg-gradient-to-r from-indigo-50 to-blue-50 rounded-lg">
                    <p className="text-sm text-muted-foreground mb-1">當前積分</p>
                    <p className="text-4xl font-bold text-indigo-600">
                      {student.currentPoints}
                    </p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="bg-green-50 p-2 rounded">
                      <p className="text-muted-foreground">累計獲得</p>
                      <p className="font-semibold text-green-700">{student.totalEarned}</p>
                    </div>
                    <div className="bg-orange-50 p-2 rounded">
                      <p className="text-muted-foreground">累計使用</p>
                      <p className="font-semibold text-orange-700">{student.totalSpent}</p>
                    </div>
                  </div>

                     <div className="flex gap-2">
                    <Button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenDialog(student.id, "add");
                      }}
                      className="flex-1 gap-2"
                      variant="default"
                    >
                      <Plus className="w-4 h-4" />
                      加分
                    </Button>
                    <Button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenDialog(student.id, "subtract");
                      }}
                      className="flex-1 gap-2"
                      variant="destructive"
                    >
                      <Minus className="w-4 h-4" />
                      減分
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </main>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {operationType === "add" ? "加分" : "減分"}
            </DialogTitle>
            <DialogDescription>
              為學生{" "}
              {students?.find((s) => s.id === selectedStudent)?.name}{" "}
              {operationType === "add" ? "增加" : "扣除"}積分
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="points">積分數量</Label>
              <Input
                id="points"
                type="number"
                min="1"
                value={points}
                onChange={(e) => setPoints(e.target.value)}
                placeholder="請輸入積分"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="reason">原因（可選）</Label>
              <Input
                id="reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="請輸入原因"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              取消
            </Button>
            <Button 
              onClick={handleSubmit}
              disabled={addPoints.isPending || subtractPoints.isPending}
            >
              {(addPoints.isPending || subtractPoints.isPending) && (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              )}
              確認
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={batchDialogOpen} onOpenChange={setBatchDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {batchOperationType === "add" ? "批量加分" : "批量減分"}
            </DialogTitle>
            <DialogDescription>
              為 {selectedStudents.length} 位學生
              {batchOperationType === "add" ? "增加" : "扣除"}積分
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="batchPoints">積分數量</Label>
              <Input
                id="batchPoints"
                type="number"
                min="1"
                value={points}
                onChange={(e) => setPoints(e.target.value)}
                placeholder="請輸入積分"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="batchReason">原因（可選）</Label>
              <Input
                id="batchReason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="請輸入原因"
              />
            </div>
            <div className="text-sm text-muted-foreground">
              <p className="font-semibold mb-2">已選擇的學生：</p>
              <div className="max-h-32 overflow-y-auto space-y-1">
                {selectedStudents.map(id => {
                  const student = students?.find(s => s.id === id);
                  return (
                    <div key={id} className="text-xs">
                      {student?.name} ({student?.studentNumber})
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setBatchDialogOpen(false)}>
              取消
            </Button>
            <Button 
              onClick={handleBatchSubmit}
              disabled={batchUpdate.isPending}
            >
              {batchUpdate.isPending && (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              )}
              確認
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
