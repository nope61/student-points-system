import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { APP_TITLE } from "@/const";
import { trpc } from "@/lib/trpc";
import { Loader2, Home, TrendingUp, TrendingDown, Trophy, Calendar } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "wouter";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

export default function StudentView() {
  const [, setLocation] = useLocation();
  const [selectedStudentId, setSelectedStudentId] = useState<string>("");
  
  const { data: students, isLoading: studentsLoading } = trpc.students.list.useQuery();
  const { data: student } = trpc.students.getById.useQuery(
    { id: parseInt(selectedStudentId) },
    { enabled: !!selectedStudentId }
  );
  const { data: pointHistory } = trpc.points.history.useQuery(
    { studentId: parseInt(selectedStudentId), limit: 50 },
    { enabled: !!selectedStudentId }
  );
  const { data: lotteryHistory } = trpc.lottery.history.useQuery(
    { studentId: parseInt(selectedStudentId), limit: 50 },
    { enabled: !!selectedStudentId }
  );

  if (studentsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-teal-100">
        <Loader2 className="w-8 h-8 animate-spin text-green-600" />
      </div>
    );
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
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-5xl mx-auto space-y-6">
          <Card className="border-2 border-green-200">
            <CardHeader className="bg-gradient-to-r from-green-500 to-teal-500 text-white">
              <CardTitle className="text-2xl">學生積分查詢</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-2">
                <label className="text-sm font-medium">選擇學生</label>
                <Select value={selectedStudentId} onValueChange={setSelectedStudentId}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="請選擇要查看的學生" />
                  </SelectTrigger>
                  <SelectContent>
                    {students?.map((s) => (
                      <SelectItem key={s.id} value={s.id.toString()}>
                        {s.name} ({s.studentNumber})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {student && (
            <>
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
                    抽獎記錄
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
            </>
          )}

          {!selectedStudentId && (
            <Card className="border-2 border-dashed border-gray-300">
              <CardContent className="py-12">
                <p className="text-center text-muted-foreground text-lg">
                  請在上方選擇學生以查看詳細資料
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
