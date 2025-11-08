import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { APP_TITLE } from "@/const";
import { trpc } from "@/lib/trpc";
import { Loader2, Home, ArrowLeft, TrendingUp, Award, History, Edit, Key, Sparkles, Trophy, Book } from "lucide-react";
import AnnouncementList from "@/components/AnnouncementList";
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
  
  const { data: pointRecords, isLoading: recordsLoading } = trpc.points.history.useQuery(
    { studentId: studentId! },
    { enabled: !!studentId }
  );
  
  const { data: lotteryRecords, isLoading: lotteryLoading } = trpc.lottery.history.useQuery(
    { studentId: studentId! },
    { enabled: !!studentId }
  );
  
  const { data: gachaRecords, isLoading: gachaLoading } = trpc.gacha.getGachaHistory.useQuery(
    { studentId: studentId!, limit: 50 },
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

  const isLoading = studentLoading || recordsLoading || lotteryLoading;

  // 計算積分趨勢數據
  const chartData = pointRecords?.map((record: any, index: number) => {
    const previousRecords = pointRecords.slice(0, index);
    const cumulativePoints = previousRecords.reduce((sum: number, r: any) => sum + r.points, 0) + record.points;
    
    return {
      date: new Date(record.createdAt).toLocaleDateString('zh-TW', { month: 'short', day: 'numeric' }),
      points: cumulativePoints,
      change: record.points,
    };
  }).reverse() || [];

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
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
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
            <h1 className="text-lg sm:text-2xl font-bold text-purple-900">{APP_TITLE}</h1>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* 學生資料卡片 */}
        <Card className="mb-6 border-2 border-purple-300 bg-gradient-to-r from-purple-50 to-pink-50">
          <CardHeader>
            <CardTitle className="text-2xl sm:text-3xl text-purple-900 flex items-center gap-3">
              <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-purple-500 text-white flex items-center justify-center text-xl sm:text-2xl font-bold">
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

        {/* Gacha系統入口 */}
        <Card className="mb-6 bg-gradient-to-br from-purple-500 to-pink-500 text-white">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5" />
              榮耀徽章系統
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-white/90 mb-4 text-sm">
              使用積分購買鑰匙，開啟抽獎獲得榮耀徽章！
            </p>
            <div className="flex gap-2 flex-wrap">
              <Link href={`/gacha/${studentId}`}>
                <Button variant="secondary" size="sm" className="gap-1">
                  <Sparkles className="w-4 h-4" />
                  開始抽獎
                </Button>
              </Link>
              <Link href={`/badge-collection/${studentId}`}>
                <Button variant="secondary" size="sm" className="gap-1">
                  <Trophy className="w-4 h-4" />
                  徽章收藏
                </Button>
              </Link>
              <Link href={`/badge-encyclopedia/${studentId}`}>
                <Button variant="secondary" size="sm" className="gap-1">
                  <Book className="w-4 h-4" />
                  徽章圖鑑
                </Button>
              </Link>
              <Link href={`/student/${studentId}/leaderboard`}>
                <Button variant="secondary" size="sm" className="gap-1">
                  <Trophy className="w-4 h-4" />
                  排行榜
                </Button>
              </Link>
              <Link href={`/student/${studentId}/badge-crafting`}>
                <Button variant="secondary" size="sm" className="gap-1">
                  <Sparkles className="w-4 h-4" />
                  徽章合成
                </Button>
              </Link>
              <Link href={`/student/${studentId}/key-crafting`}>
                <Button variant="secondary" size="sm" className="gap-1">
                  <Key className="w-4 h-4" />
                  鑰匙合成
                </Button>
              </Link>
              <Link href={`/student/${studentId}/achievements`}>
                <Button variant="secondary" size="sm" className="gap-1">
                  <Award className="w-4 h-4" />
                  我的成就
                </Button>
              </Link>
              <Link href={`/student/${studentId}/rewards`}>
                <Button variant="secondary" size="sm" className="gap-1">
                  <Trophy className="w-4 h-4" />
                  獎品兌換
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* 公告列表 */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <AnnouncementList limit={10} />
          </CardContent>
        </Card>

        {/* 鑰匙使用統計 */}
        {gachaRecords && gachaRecords.length > 0 && (
          <Card className="mb-6 border-2 border-purple-300">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Key className="w-5 h-5" />
                鑰匙使用統計
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-lg p-4 shadow-sm">
                  <p className="text-sm text-muted-foreground mb-1">金色鑰匙</p>
                  <p className="text-2xl font-bold text-yellow-600">
                    {gachaRecords.filter((r: any) => r.keyQuality === "GOLD").length}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">使用次數</p>
                </div>
                <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-4 shadow-sm">
                  <p className="text-sm text-muted-foreground mb-1">星塵鑰匙</p>
                  <p className="text-2xl font-bold text-purple-600">
                    {gachaRecords.filter((r: any) => r.keyQuality === "ASTRAL").length}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">使用次數</p>
                </div>
                <div className="bg-gradient-to-br from-pink-50 to-pink-100 rounded-lg p-4 shadow-sm">
                  <p className="text-sm text-muted-foreground mb-1">彩虹鑰匙</p>
                  <p className="text-2xl font-bold text-pink-600">
                    {gachaRecords.filter((r: any) => r.keyQuality === "RAINBOW").length}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">使用次數</p>
                </div>
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4 shadow-sm">
                  <p className="text-sm text-muted-foreground mb-1">變異率</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {gachaRecords.length > 0
                      ? Math.round(
                          (gachaRecords.filter((r: any) => r.keyQuality && r.keyQuality !== "STANDARD").length /
                            gachaRecords.length) *
                            100
                        )
                      : 0}%
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">獲得變異鑰匙</p>
                </div>
              </div>
              <div className="mt-4 p-4 bg-gradient-to-r from-purple-100 to-pink-100 rounded-lg">
                <p className="text-sm font-medium text-purple-900 mb-2">最稀有徽章</p>
                {(() => {
                  const rarityOrder = ["ONE_ABOVE_ALL", "MYTHICAL", "LEGENDARY", "EPIC", "RARE", "UNCOMMON", "COMMON"];
                  const sortedRecords = [...gachaRecords].sort((a: any, b: any) => {
                    return rarityOrder.indexOf(a.rarity) - rarityOrder.indexOf(b.rarity);
                  });
                  const rarestRecord = sortedRecords[0];
                  const rarityNames: Record<string, string> = {
                    COMMON: "普通",
                    UNCOMMON: "非凡",
                    RARE: "稀有",
                    EPIC: "史詩",
                    LEGENDARY: "傳說",
                    MYTHICAL: "神話",
                    ONE_ABOVE_ALL: "至高無上",
                  };
                  return (
                    <p className="text-lg font-bold text-purple-900">
                      {rarestRecord?.badge?.name || "未知"} ({rarityNames[rarestRecord?.rarity] || rarestRecord?.rarity})
                    </p>
                  );
                })()}
              </div>
            </CardContent>
          </Card>
        )}

        {/* 積分趨勢圖表 */}
        {chartData.length > 0 && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                積分變動趨勢
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorPoints" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Area 
                    type="monotone" 
                    dataKey="points" 
                    stroke="#8b5cf6" 
                    fillOpacity={1} 
                    fill="url(#colorPoints)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 積分變動歷史 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <History className="w-5 h-5" />
                積分變動歷史
              </CardTitle>
            </CardHeader>
            <CardContent>
              {pointRecords && pointRecords.length > 0 ? (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {pointRecords.map((record: any) => (
                    <div
                      key={record.id}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                    >
                      <div className="flex-1">
                        <p className="font-medium">
                          {record.points > 0 ? (
                            <span className="text-green-600">+{record.points}</span>
                          ) : (
                            <span className="text-red-600">{record.points}</span>
                          )}
                        </p>
                        <p className="text-sm text-muted-foreground">{record.reason || "無原因"}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(record.createdAt).toLocaleString('zh-TW')}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-8">暫無積分記錄</p>
              )}
            </CardContent>
          </Card>

          {/* 抽獎記錄 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="w-5 h-5" />
                抽獎記錄
              </CardTitle>
            </CardHeader>
            <CardContent>
              {lotteryRecords && lotteryRecords.length > 0 ? (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {lotteryRecords.map((record: any) => (
                    <div
                      key={record.id}
                      className="flex items-center justify-between p-3 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg border border-yellow-200"
                    >
                      <div className="flex-1">
                        <p className="font-medium text-orange-700">{record.prize}</p>
                        <p className="text-sm text-muted-foreground">
                          消耗積分: {record.pointsSpent}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(record.createdAt).toLocaleString('zh-TW')}
                        </p>
                      </div>
                      <Award className="w-8 h-8 text-yellow-500" />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-8">暫無抽獎記錄</p>
              )}
            </CardContent>
          </Card>
          
          {/* 徽章抽獎記錄 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5" />
                徽章抽獎記錄
              </CardTitle>
            </CardHeader>
            <CardContent>
              {gachaRecords && gachaRecords.length > 0 ? (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {gachaRecords.map((record: any) => {
                    const rarityColors: Record<string, string> = {
                      COMMON: "from-gray-400 to-gray-600",
                      UNCOMMON: "from-green-400 to-green-600",
                      RARE: "from-blue-400 to-blue-600",
                      EPIC: "from-purple-400 to-purple-600",
                      LEGENDARY: "from-yellow-400 to-yellow-600",
                      MYTHICAL: "from-pink-400 to-pink-600",
                      ONE_ABOVE_ALL: "from-red-500 to-orange-500",
                    };
                    const rarityNames: Record<string, string> = {
                      COMMON: "普通",
                      UNCOMMON: "非凡",
                      RARE: "稀有",
                      EPIC: "史詩",
                      LEGENDARY: "傳說",
                      MYTHICAL: "神話",
                      ONE_ABOVE_ALL: "至高無上",
                    };
                    const keyTypeNames: Record<string, string> = {
                      BRONZE: "銅鑰匙",
                      SILVER: "銀鑰匙",
                      GOLD: "金鑰匙",
                    };
                    const keyQualityNames: Record<string, string> = {
                      STANDARD: "標準",
                      GOLD: "金色",
                      ASTRAL: "星塵",
                      RAINBOW: "彩虹",
                    };
                    const keyQuality = record.keyQuality || "STANDARD";
                    const isSpecialKey = keyQuality !== "STANDARD";
                    return (
                      <div
                        key={record.id}
                        className={`flex items-center justify-between p-3 bg-gradient-to-r ${rarityColors[record.rarity] || 'from-gray-400 to-gray-600'} rounded-lg text-white`}
                      >
                        <div className="flex-1">
                          <p className="font-medium">{rarityNames[record.rarity] || record.rarity}</p>
                          <p className="text-sm text-white/80">
                            使用: {keyTypeNames[record.keyType] || record.keyType}
                            {isSpecialKey && (
                              <span className="ml-2 px-2 py-0.5 bg-white/20 rounded text-xs font-bold">
                                ✨{keyQualityNames[keyQuality]}✨
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-white/70">
                            {new Date(record.createdAt).toLocaleString('zh-TW')}
                          </p>
                        </div>
                        <Sparkles className="w-8 h-8 text-white/90" />
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-8">暫無徽章抽獎記錄</p>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
