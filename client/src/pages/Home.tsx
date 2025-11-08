import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { APP_LOGO, APP_TITLE, getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { Users, Trophy, TrendingUp, LogOut, Shield } from "lucide-react";
import { Link } from "wouter";

export default function Home() {
  const { user, isAuthenticated, logout } = useAuth();
  const { data: students } = trpc.students.list.useQuery();

  const totalPoints = students?.reduce((sum, s) => sum + s.currentPoints, 0) || 0;
  const totalEarned = students?.reduce((sum, s) => sum + s.totalEarned, 0) || 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
      <header className="bg-white/80 backdrop-blur-sm shadow-sm border-b sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {APP_LOGO && (
              <img src={APP_LOGO} alt="Logo" className="w-10 h-10 rounded-lg" />
            )}
            <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              {APP_TITLE}
            </h1>
          </div>
          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <span className="text-sm text-muted-foreground">歡迎，{user?.name}</span>
                <Button variant="outline" size="sm" onClick={() => logout()}>
                  <LogOut className="w-4 h-4 mr-2" />
                  登出
                </Button>
              </>
            ) : (
              <Button asChild>
                <a href={getLoginUrl()}>登入</a>
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-5xl font-bold mb-4 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              學生積分管理系統
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              透過積分激勵學生表現，讓學習更有動力。老師可以輕鬆管理學生積分，學生可以用積分參與抽獎活動。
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

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
            <Card className="hover:shadow-2xl transition-all duration-300 border-2 hover:border-green-300">
              <CardHeader className="bg-gradient-to-r from-green-500 to-teal-500 text-white rounded-t-lg">
                <CardTitle className="text-2xl flex items-center gap-3">
                  <Users className="w-8 h-8" />
                  學生登入
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <p className="text-muted-foreground mb-6">
                  學生可以登入查看自己的積分、修改名字並自主參與抽獎活動。
                </p>
                <Link href="/student-login">
                  <Button className="w-full h-12 text-lg bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600">
                    學生登入
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="hover:shadow-2xl transition-all duration-300 border-2 hover:border-indigo-300">
              <CardHeader className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-t-lg">
                <CardTitle className="text-2xl flex items-center gap-3">
                  <Users className="w-8 h-8" />
                  學生管理
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <p className="text-muted-foreground mb-6">
                  查看所有學生的積分狀況，為表現優秀的學生加分，對需要改進的學生進行扣分。
                </p>
                <Link href="/students">
                  <Button className="w-full h-12 text-lg bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600">
                    進入管理
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="hover:shadow-2xl transition-all duration-300 border-2 hover:border-purple-300">
              <CardHeader className="bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-t-lg">
                <CardTitle className="text-2xl flex items-center gap-3">
                  <Trophy className="w-8 h-8" />
                  積分抽獎
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <p className="text-muted-foreground mb-6">
                  學生可以使用累積的積分參與抽獎活動，有機會獲得不同等級的獎品，增加學習動力。
                </p>
                <Link href="/lottery">
                  <Button className="w-full h-12 text-lg bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600">
                    前往抽獎
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="hover:shadow-2xl transition-all duration-300 border-2 hover:border-orange-300">
              <CardHeader className="bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-t-lg">
                <CardTitle className="text-2xl flex items-center gap-3">
                  <Shield className="w-8 h-8" />
                  管理員審核
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <p className="text-muted-foreground mb-6">
                  管理員可以審核學生的獎品兌換申請，批准或拒絕兌換請求，並標記已發放的獎品。
                </p>
                <Link href="/admin/rewards">
                  <Button className="w-full h-12 text-lg bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600">
                    進入審核
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>

          {!isAuthenticated && (
            <div className="mt-12 text-center">
              <Card className="max-w-md mx-auto border-2 border-indigo-200">
                <CardHeader>
                  <CardTitle>開始使用</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="mb-4 text-muted-foreground">
                    請先登入以使用完整功能
                  </p>
                  <Button asChild className="w-full h-12 text-lg">
                    <a href={getLoginUrl()}>立即登入</a>
                  </Button>
                </CardContent>
              </Card>
            </div>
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
