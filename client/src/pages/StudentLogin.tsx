import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { APP_TITLE } from "@/const";
import { trpc } from "@/lib/trpc";
import { Loader2, Home, LogIn } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Link, useLocation } from "wouter";

export default function StudentLogin() {
  const [, setLocation] = useLocation();
  const [studentNumber, setStudentNumber] = useState("");
  const [password, setPassword] = useState("");

  const login = trpc.studentAuth.login.useMutation({
    onSuccess: (data) => {
      toast.success("登入成功！");
      // 跳轉到學生專屬頁面
      setLocation(`/student/${data.student.id}`);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentNumber || !password) {
      toast.error("請填寫完整資料");
      return;
    }
    login.mutate({ studentNumber, password });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-teal-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <Link href="/">
            <Button variant="ghost" size="sm" className="mb-4">
              <Home className="w-4 h-4 mr-2" />
              返回首頁
            </Button>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-bold text-green-900 mb-2">{APP_TITLE}</h1>
          <p className="text-muted-foreground">學生登入</p>
        </div>

        <Card className="border-2 border-green-200 shadow-xl">
          <CardHeader className="bg-gradient-to-r from-green-500 to-teal-500 text-white">
            <CardTitle className="text-xl sm:text-2xl flex items-center gap-2">
              <LogIn className="w-6 h-6" />
              學生登入
            </CardTitle>
            <CardDescription className="text-green-50">
              使用學號和密碼登入系統
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="studentNumber">學號</Label>
                <Input
                  id="studentNumber"
                  placeholder="請輸入學號 (例如: S001)"
                  value={studentNumber}
                  onChange={(e) => setStudentNumber(e.target.value)}
                  disabled={login.isPending}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">密碼</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="請輸入密碼"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={login.isPending}
                />
              </div>

              <div className="pt-2">
                <Button
                  type="submit"
                  className="w-full h-12 text-lg bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600"
                  disabled={login.isPending}
                >
                  {login.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  登入
                </Button>
              </div>

              <div className="pt-4 border-t text-center text-sm text-muted-foreground">
                <p>預設密碼為：123456</p>
                <p className="mt-1">登入後可在個人設定中修改</p>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
