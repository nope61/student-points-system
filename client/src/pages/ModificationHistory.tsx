import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { APP_TITLE } from "@/const";
import { trpc } from "@/lib/trpc";
import { Loader2, Home, ArrowLeft, History, User, Key } from "lucide-react";
import { Link } from "wouter";

export default function ModificationHistory() {
  const { data: history, isLoading } = trpc.students.getModificationHistory.useQuery();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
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
            <h1 className="text-2xl font-bold text-blue-900">{APP_TITLE}</h1>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Card className="border-2 border-blue-300">
          <CardHeader className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white">
            <CardTitle className="text-2xl flex items-center gap-2">
              <History className="w-6 h-6" />
              學生修改歷史記錄
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            {history && history.length > 0 ? (
              <div className="space-y-3">
                {history.map((record: any) => (
                  <div
                    key={record.id}
                    className={`p-4 rounded-lg border-2 ${
                      record.modificationType === "name"
                        ? "bg-green-50 border-green-200"
                        : "bg-orange-50 border-orange-200"
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          {record.modificationType === "name" ? (
                            <User className="w-5 h-5 text-green-600" />
                          ) : (
                            <Key className="w-5 h-5 text-orange-600" />
                          )}
                          <span className="font-semibold text-lg">
                            {record.modificationType === "name" ? "修改名字" : "修改密碼"}
                          </span>
                        </div>
                        <div className="space-y-1 text-sm">
                          <p>
                            <span className="font-medium">學生：</span>
                            {record.studentName} ({record.studentNumber})
                          </p>
                          <p>
                            <span className="font-medium">原值：</span>
                            <span className="text-red-600">{record.oldValue}</span>
                          </p>
                          <p>
                            <span className="font-medium">新值：</span>
                            <span className="text-green-600">{record.newValue}</span>
                          </p>
                          <p className="text-muted-foreground">
                            {new Date(record.createdAt).toLocaleString('zh-TW')}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <History className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <p className="text-xl text-muted-foreground">暫無修改記錄</p>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
