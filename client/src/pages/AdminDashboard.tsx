import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { APP_LOGO, APP_TITLE } from "@/const";
import { trpc } from "@/lib/trpc";
import { Users, Trophy, TrendingUp, LogOut, Settings, Image, Award, Gift, Sparkles, Target } from "lucide-react";
import { Link, useLocation } from "wouter";
import { toast } from "sonner";
import { useEffect } from "react";

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const [, setLocation] = useLocation();
  const { data: students } = trpc.students.list.useQuery();

  // Redirect if not authenticated
  useEffect(() => {
    if (!user) {
      setLocation("/");
    }
  }, [user, setLocation]);

  if (!user) {
    return null;
  }

  const totalPoints = students?.reduce((sum, s) => sum + s.currentPoints, 0) || 0;
  const totalEarned = students?.reduce((sum, s) => sum + s.totalEarned, 0) || 0;
  const studentCount = students?.length || 0;

  const quickActions = [
    {
      title: "學生管理",
      description: "批量加減分、查看積分記錄、管理學生資料",
      icon: Users,
      href: "/students",
      color: "from-indigo-500 to-purple-500",
      borderColor: "border-indigo-200",
      bgColor: "from-indigo-50 to-indigo-100",
    },
    {
      title: "成就管理",
      description: "新增、編輯、刪除成就，設定成就條件和獎勵",
      icon: Target,
      href: "/admin/achievements",
      color: "from-purple-500 to-pink-500",
      borderColor: "border-purple-200",
      bgColor: "from-purple-50 to-purple-100",
    },
    {
      title: "獎品管理",
      description: "新增、編輯、刪除獎品，設定兌換成本",
      icon: Gift,
      href: "/admin/rewards",
      color: "from-pink-500 to-rose-500",
      borderColor: "border-pink-200",
      bgColor: "from-pink-50 to-pink-100",
    },
    {
      title: "徽章圖片管理",
      description: "上傳和管理榮耀徽章圖片資源",
      icon: Image,
      href: "/admin/badge-images",
      color: "from-rose-500 to-red-500",
      borderColor: "border-rose-200",
      bgColor: "from-rose-50 to-rose-100",
    },
    {
      title: "系統設定",
      description: "全服公告、系統重置、資料庫管理",
      icon: Settings,
      href: "/admin/settings",
      color: "from-red-500 to-orange-500",
      borderColor: "border-red-200",
      bgColor: "from-red-50 to-red-100",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
      <header className="bg-white/80 backdrop-blur-sm shadow-sm border-b sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-3">
            {APP_LOGO && (
              <img src={APP_LOGO} alt="Logo" className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg" />
            )}
            <h1 className="text-lg sm:text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              {APP_TITLE}
            </h1>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <span className="hidden sm:inline text-sm text-muted-foreground">
              管理員：{user.name}
            </span>
            <Button variant="outline" size="sm" onClick={() => logout()}>
              <LogOut className="w-4 h-4 mr-2" />
              登出
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <h2 className="text-3xl sm:text-4xl font-bold mb-2 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              管理員控制台
            </h2>
            <p className="text-muted-foreground">歡迎回來，{user.name}！管理學生積分和榮耀徽章系統。</p>
          </div>

          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <Card className="border-2 border-indigo-200 bg-gradient-to-br from-indigo-50 to-indigo-100">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-indigo-700 flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  學生總數
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-4xl font-bold text-indigo-900">{studentCount}</p>
              </CardContent>
            </Card>

            <Card className="border-2 border-purple-200 bg-gradient-to-br from-purple-50 to-purple-100">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-purple-700 flex items-center gap-2">
                  <Trophy className="w-4 h-4" />
                  總積分
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-4xl font-bold text-purple-900">{totalPoints}</p>
              </CardContent>
            </Card>

            <Card className="border-2 border-pink-200 bg-gradient-to-br from-pink-50 to-pink-100">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-pink-700 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" />
                  累計發放
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-4xl font-bold text-pink-900">{totalEarned}</p>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <div className="mb-12">
            <h3 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-indigo-600" />
              快捷操作
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {quickActions.map((action) => (
                <Link key={action.href} href={action.href}>
                  <Card className={`hover:shadow-2xl transition-all duration-300 border-2 ${action.borderColor} cursor-pointer h-full`}>
                    <CardHeader className={`bg-gradient-to-r ${action.color} text-white rounded-t-lg`}>
                      <CardTitle className="text-xl flex items-center gap-2">
                        <action.icon className="w-6 h-6" />
                        {action.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className={`pt-6 bg-gradient-to-br ${action.bgColor}`}>
                      <p className="text-sm text-muted-foreground">{action.description}</p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>

          {/* System Features Overview */}
          <div>
            <h3 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <Award className="w-6 h-6 text-purple-600" />
              系統功能
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="border-2 border-green-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-green-700">
                    <Award className="w-5 h-5" />
                    榮耀徽章Gacha系統
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• 56個榮耀徽章 × 4品級（普通、稀有、史詩、傳說）</li>
                    <li>• Gacha抽獎系統（金鑰🔑、銀鑰🗝️）</li>
                    <li>• 徽章合成系統（3個低級→1個高級）</li>
                    <li>• 鑰匙合成系統（3個銀鑰→1個金鑰）</li>
                  </ul>
                </CardContent>
              </Card>

              <Card className="border-2 border-amber-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-amber-700">
                    <Gift className="w-5 h-5" />
                    成就與獎品系統
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• 39個成就系統（積分、徽章、Gacha相關）</li>
                    <li>• 獎品兌換系統（金符💰、彩石💎）</li>
                    <li>• 排行榜系統（積分、徽章收藏）</li>
                    <li>• 全服公告系統</li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>

      <footer className="bg-white/80 backdrop-blur-sm border-t mt-20">
        <div className="container mx-auto px-4 py-6 text-center text-sm text-muted-foreground">
          <p>© 2025 {APP_TITLE}. 讓學習更有動力。</p>
        </div>
      </footer>
    </div>
  );
}
