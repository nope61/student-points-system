import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Key, Home, Sparkles, ShoppingBag } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Link, useLocation, useParams } from "wouter";

type Rarity = "COMMON" | "UNCOMMON" | "RARE" | "EPIC" | "LEGENDARY" | "MYTHICAL" | "ONE_ABOVE_ALL";

const rarityColors: Record<Rarity, string> = {
  COMMON: "from-gray-400 to-gray-600",
  UNCOMMON: "from-green-400 to-green-600",
  RARE: "from-blue-400 to-blue-600",
  EPIC: "from-purple-400 to-purple-600",
  LEGENDARY: "from-yellow-400 to-yellow-600",
  MYTHICAL: "from-pink-400 to-pink-600",
  ONE_ABOVE_ALL: "from-red-500 to-orange-500",
};

const rarityNames: Record<Rarity, string> = {
  COMMON: "普通",
  UNCOMMON: "非凡",
  RARE: "稀有",
  EPIC: "史詩",
  LEGENDARY: "傳說",
  MYTHICAL: "神話",
  ONE_ABOVE_ALL: "至高無上",
};

export default function GachaPage() {
  const params = useParams();
  const [, navigate] = useLocation();
  const studentId = params.studentId ? parseInt(params.studentId) : null;
  const [selectedKeyType, setSelectedKeyType] = useState<"BRONZE" | "SILVER" | "GOLD" | null>(null);
  const [pulling, setPulling] = useState(false);
  const [result, setResult] = useState<{ badge: any; rarity: Rarity } | null>(null);

  const { data: student } = trpc.students.getById.useQuery(
    { id: studentId! },
    { enabled: !!studentId }
  );

  const { data: keys, refetch: refetchKeys } = trpc.gacha.getStudentKeys.useQuery(
    { studentId: studentId! },
    { enabled: !!studentId }
  );

  const pullGacha = trpc.gacha.pullGacha.useMutation({
    onSuccess: (data) => {
      // Show animation
      setPulling(true);
      setTimeout(() => {
        setResult(data);
        setPulling(false);
        toast.success(`獲得 ${rarityNames[data.rarity]} 徽章: ${data.badge.name}！`);
        refetchKeys();
      }, 2000);
    },
    onError: (error) => {
      toast.error(`抽獎失敗: ${error.message}`);
      setPulling(false);
    },
  });

  useEffect(() => {
    if (!studentId) {
      const sessionData = sessionStorage.getItem("student_session");
      if (sessionData) {
        const { studentId: id } = JSON.parse(sessionData);
        navigate(`/gacha/${id}`);
      } else {
        toast.error("請先登入");
        navigate("/student-login");
      }
    }
  }, [studentId, navigate]);

  const handlePull = (keyType: "BRONZE" | "SILVER" | "GOLD") => {
    if (!studentId) return;
    
    const key = keys?.find((k) => k.keyType === keyType);
    if (!key || key.quantity < 1) {
      toast.error("鑰匙不足");
      return;
    }

    setSelectedKeyType(keyType);
    setResult(null);
    pullGacha.mutate({ studentId, keyType });
  };

  const keyInfo = {
    BRONZE: {
      name: "銅之試煉",
      icon: "🔑",
      color: "from-amber-700 to-amber-900",
    },
    SILVER: {
      name: "銀之榮光",
      icon: "🗝️",
      color: "from-gray-400 to-gray-600",
    },
    GOLD: {
      name: "金之傳奇",
      icon: "🔐",
      color: "from-yellow-400 to-yellow-600",
    },
  };

  const getKeyQuantity = (keyType: "BRONZE" | "SILVER" | "GOLD") => {
    if (!keys) return 0;
    const key = keys.find((k) => k.keyType === keyType);
    return key?.quantity || 0;
  };

  if (!student || !studentId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">載入中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100">
      <header className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href={`/student/${studentId}`}>
              <Button variant="ghost" size="icon">
                <Home className="w-5 h-5" />
              </Button>
            </Link>
            <h1 className="text-2xl font-bold text-purple-900">榮耀徽章抽獎</h1>
          </div>
          <div className="flex items-center gap-2">
            <Link href={`/key-shop/${studentId}`}>
              <Button variant="outline" size="sm">
                <ShoppingBag className="w-4 h-4 mr-2" />
                購買鑰匙
              </Button>
            </Link>
            <Link href={`/badge-collection/${studentId}`}>
              <Button variant="outline" size="sm">
                <Sparkles className="w-4 h-4 mr-2" />
                徽章收藏
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {pulling && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-8 text-center">
              <div className="animate-spin text-6xl mb-4">
                {selectedKeyType && keyInfo[selectedKeyType].icon}
              </div>
              <p className="text-xl font-bold text-purple-900">開啟中...</p>
            </div>
          </div>
        )}

        {result && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setResult(null)}>
            <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4">
              <div className={`bg-gradient-to-br ${rarityColors[result.rarity]} text-white rounded-lg p-6 mb-4`}>
                <div className="text-center">
                  <div className="text-6xl mb-4">🏆</div>
                  <h3 className="text-2xl font-bold mb-2">{result.badge.name}</h3>
                  <p className="text-sm opacity-90 mb-2">{result.badge.description}</p>
                  <div className="inline-block bg-white/20 px-4 py-1 rounded-full">
                    <span className="font-bold">{rarityNames[result.rarity]}</span>
                  </div>
                </div>
              </div>
              <Button className="w-full" onClick={() => setResult(null)}>
                確定
              </Button>
            </div>
          </div>
        )}

        <div className="mb-8 text-center">
          <h2 className="text-3xl font-bold text-purple-900 mb-2">選擇抽獎池</h2>
          <p className="text-gray-600">使用鑰匙開啟對應的抽獎池</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {(Object.keys(keyInfo) as Array<"BRONZE" | "SILVER" | "GOLD">).map((keyType) => {
            const info = keyInfo[keyType];
            const quantity = getKeyQuantity(keyType);
            
            return (
              <Card key={keyType} className="hover:shadow-lg transition-shadow">
                <CardHeader className={`bg-gradient-to-br ${info.color} text-white`}>
                  <div className="text-center">
                    <div className="text-6xl mb-2">{info.icon}</div>
                    <CardTitle className="text-2xl">{info.name}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">持有鑰匙:</span>
                      <div className="flex items-center gap-1">
                        <Key className="w-4 h-4 text-purple-600" />
                        <span className="font-bold text-lg">{quantity}</span>
                      </div>
                    </div>
                    
                    <div className="bg-gray-100 p-3 rounded-lg text-sm">
                      <p className="font-semibold mb-2">機率說明:</p>
                      {keyType === "BRONZE" && (
                        <ul className="space-y-1 text-xs">
                          <li>• 普通: 65%</li>
                          <li>• 非凡: 25%</li>
                          <li>• 稀有: 8%</li>
                          <li>• 史詩以上: 2%</li>
                        </ul>
                      )}
                      {keyType === "SILVER" && (
                        <ul className="space-y-1 text-xs">
                          <li>• 普通: 30%</li>
                          <li>• 非凡: 40%</li>
                          <li>• 稀有: 20%</li>
                          <li>• 史詩以上: 10%</li>
                        </ul>
                      )}
                      {keyType === "GOLD" && (
                        <ul className="space-y-1 text-xs">
                          <li>• 保底稀有或以上</li>
                          <li>• 非凡: 50%</li>
                          <li>• 稀有: 30%</li>
                          <li>• 史詩以上: 20%</li>
                        </ul>
                      )}
                    </div>

                    <Button
                      className="w-full"
                      onClick={() => handlePull(keyType)}
                      disabled={quantity < 1 || pulling}
                    >
                      <Sparkles className="w-4 h-4 mr-2" />
                      {quantity < 1 ? "鑰匙不足" : "開始抽獎"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="mt-8 text-center">
          <Link href={`/key-shop/${studentId}`}>
            <Button size="lg" variant="outline">
              前往購買鑰匙
            </Button>
          </Link>
        </div>
      </main>
    </div>
  );
}
