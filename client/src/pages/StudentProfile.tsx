import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { APP_TITLE } from "@/const";
import { trpc } from "@/lib/trpc";
import { Loader2, Home, ArrowLeft, TrendingUp, Award, History } from "lucide-react";
import { Link, useParams } from "wouter";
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
        </div>
      </main>
    </div>
  );
}
