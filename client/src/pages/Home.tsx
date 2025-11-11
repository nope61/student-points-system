import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { APP_LOGO, APP_TITLE, getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { Users, Trophy, TrendingUp, LogOut, Shield, Settings, Award } from "lucide-react";
import AnnouncementList from "@/components/AnnouncementList";
import { Link, useLocation } from "wouter";
import { useEffect } from "react";

export default function Home() {
  const { user, isAuthenticated, logout } = useAuth();
  const { data: students } = trpc.students.list.useQuery(undefined, { enabled: isAuthenticated });
  const [, setLocation] = useLocation();

  const totalPoints = students?.reduce((sum, s) => sum + s.currentPoints, 0) || 0;
  const totalEarned = students?.reduce((sum, s) => sum + s.totalEarned, 0) || 0;

  // 如果已登入且是管理員，自動跳轉到學生管理頁面
  useEffect(() => {
    if (isAuthenticated && user?.role === 'admin') {
      setLocation("/students");
    }
  }, [isAuthenticated, user, setLocation]);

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
            {isAuthenticated ? (
              <>
                <span className="hidden sm:inline text-sm text-muted-foreground">歡迎，{user?.name}</span>
                <Button variant="outline" size="sm" onClick={() => logout()}>
                  <LogOut className="w-4 h-4 mr-2" />
                  登出
                </Button>
              </>
            ) : (
              <Button asChild>
                <a href={getLoginUrl()}>管理員登入</a>
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Shield className="w-12 h-12 text-indigo-600" />
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                學生積分管理系統
              </h2>
            </div>
            <p className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto px-4">
              專業的學生積分管理平台，整合榮耀徽章Gacha系統、成就追蹤和獎品兌換功能。
            </p>
          </div>

          {isAuthenticated && students && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
              <Card className="border-2 border-indigo-200 bg-gradient-to-br from-indigo-50 to-indigo-100">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-indigo-700 flex items-center gap-2">
                    <Users className="w-4 h-4" />
                    學生總數
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-4xl font-bold text-indigo-900">{students.length}</p>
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
          )}

          {/* Announcements Section */}
          <div className="mb-12">
            <AnnouncementList limit={5} />
          </div>

          {!isAuthenticated && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12 max-w-5xl mx-auto">
                <Card className="border-2 border-indigo-200 bg-gradient-to-br from-indigo-50 to-indigo-100">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium text-indigo-700 flex items-center gap-2">
                      <Users className="w-5 h-5" />
                      學生管理
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">批量加減分、查看積分記錄、管理學生資料</p>
                  </CardContent>
                </Card>

                <Card className="border-2 border-purple-200 bg-gradient-to-br from-purple-50 to-purple-100">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium text-purple-700 flex items-center gap-2">
                      <Award className="w-5 h-5" />
                      徽章系統
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">56個榮耀徽章×4品級，Gacha抽獎、合成系統</p>
                  </CardContent>
                </Card>

                <Card className="border-2 border-pink-200 bg-gradient-to-br from-pink-50 to-pink-100">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium text-pink-700 flex items-center gap-2">
                      <Settings className="w-5 h-5" />
                      系統設定
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">徽章圖片管理、系統重置、成就與獎品設定</p>
                  </CardContent>
                </Card>
              </div>

              <div className="mt-12 text-center">
                <Card className="max-w-md mx-auto border-2 border-indigo-200 shadow-xl">
                  <CardHeader className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-t-lg">
                    <CardTitle className="text-2xl flex items-center justify-center gap-3">
                      <Shield className="w-8 h-8" />
                      管理員登入
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <p className="mb-6 text-muted-foreground">
                      請使用管理員帳號登入以存取完整的系統管理功能
                    </p>
                    <Button asChild className="w-full h-12 text-lg bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600">
                      <a href={getLoginUrl()}>立即登入</a>
                    </Button>
                    <div className="mt-4 pt-4 border-t">
                      <p className="text-sm text-muted-foreground mb-2">學生入口</p>
                      <Link href="/student-login">
                        <Button variant="outline" className="w-full">
                          學生登入
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </>
          )}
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
