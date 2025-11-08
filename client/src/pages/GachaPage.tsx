import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Key, Home, Sparkles, Trophy, Coins, ShoppingCart, Info } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import KeyQualityInfo from "@/components/KeyQualityInfo";
import { Link, useLocation, useParams } from "wouter";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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

const keyPrices = {
  BRONZE: 100,
  SILVER: 500,
  GOLD: 2000,
};

export default function GachaPage() {
  const params = useParams();
  const [, navigate] = useLocation();
  const studentId = params.studentId ? parseInt(params.studentId) : null;
  const [selectedKeyType, setSelectedKeyType] = useState<"BRONZE" | "SILVER" | "GOLD" | null>(null);
  const [selectedKeyQuality, setSelectedKeyQuality] = useState<"STANDARD" | "GOLD" | "ASTRAL" | "RAINBOW">("STANDARD");
  const [qualityDialogOpen, setQualityDialogOpen] = useState(false);
  const [infoDialogOpen, setInfoDialogOpen] = useState(false);
  const [pulling, setPulling] = useState(false);
  const [result, setResult] = useState<{ badge: any; rarity: Rarity; quality?: "STANDARD" | "GOLD" | "RAINBOW" | "ASTRAL" } | null>(null);
  const [buyDialogOpen, setBuyDialogOpen] = useState(false);
  const [buyKeyType, setBuyKeyType] = useState<"BRONZE" | "SILVER" | "GOLD" | null>(null);
  const [buyQuantity, setBuyQuantity] = useState("1");

  const { data: student, refetch: refetchStudent } = trpc.students.getById.useQuery(
    { id: studentId! },
    { enabled: !!studentId }
  );

  const { data: keys, refetch: refetchKeys } = trpc.gacha.getStudentKeys.useQuery(
    { studentId: studentId! },
    { enabled: !!studentId }
  );

  const pullGacha = trpc.gacha.pullGacha.useMutation({
    onSuccess: (data) => {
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

  const purchaseKey = trpc.gacha.purchaseKey.useMutation({
    onSuccess: (data) => {
      toast.success(`購買成功！剩餘積分: ${data.newPoints}`);
      refetchStudent();
      refetchKeys();
      setBuyDialogOpen(false);
      setBuyQuantity("1");
    },
    onError: (error) => {
      toast.error(`購買失敗: ${error.message}`);
    },
  });

  useEffect(() => {
    if (!studentId) {
      // 嘗試從session中獲取學生ID
      const sessionData = sessionStorage.getItem("student_session");
      if (sessionData) {
        const { studentId: id } = JSON.parse(sessionData);
        navigate(`/gacha/${id}`);
      }
      // 管理員可以直接訪問，不強制跳轉
    }
  }, [studentId, navigate]);

  const handlePull = (keyType: "BRONZE" | "SILVER" | "GOLD") => {
    if (!studentId) return;
    
    setSelectedKeyType(keyType);
    setQualityDialogOpen(true);
  };
  
  const confirmPull = () => {
    if (!studentId || !selectedKeyType) return;
    
    const key = keys?.find((k) => k.keyType === selectedKeyType && k.keyQuality === selectedKeyQuality);
    if (!key || key.quantity < 1) {
      toast.error("該品級的鑰匙不足");
      return;
    }

    setQualityDialogOpen(false);
    setResult(null);
    pullGacha.mutate({ studentId, keyType: selectedKeyType, keyQuality: selectedKeyQuality });
  };

  const handleBuyKey = (keyType: "BRONZE" | "SILVER" | "GOLD") => {
    setBuyKeyType(keyType);
    setBuyDialogOpen(true);
  };

  const confirmPurchase = () => {
    if (!buyKeyType || !studentId) return;
    
    const qty = parseInt(buyQuantity);
    if (isNaN(qty) || qty < 1) {
      toast.error("請輸入有效數量");
      return;
    }

    purchaseKey.mutate({
      studentId,
      keyType: buyKeyType,
      quantity: qty,
    });
  };

  const keyInfo = {
    BRONZE: {
      name: "銅之試煉",
      icon: "🔑",
      color: "from-amber-700 to-amber-900",
      price: keyPrices.BRONZE,
    },
    SILVER: {
      name: "銀之榮光",
      icon: "🗝️",
      color: "from-gray-400 to-gray-600",
      price: keyPrices.SILVER,
    },
    GOLD: {
      name: "金之傳奇",
      icon: "🔐",
      color: "from-yellow-400 to-yellow-600",
      price: keyPrices.GOLD,
    },
  };

  const getKeyQuantity = (keyType: "BRONZE" | "SILVER" | "GOLD") => {
    if (!keys) return 0;
    const totalQuantity = keys
      .filter((k) => k.keyType === keyType)
      .reduce((sum, k) => sum + k.quantity, 0);
    return totalQuantity;
  };
  
  const getKeyQualityQuantities = (keyType: "BRONZE" | "SILVER" | "GOLD") => {
    if (!keys) return { STANDARD: 0, GOLD: 0, ASTRAL: 0, RAINBOW: 0 };
    const quantities: Record<string, number> = {
      STANDARD: 0,
      GOLD: 0,
      ASTRAL: 0,
      RAINBOW: 0,
    };
    keys.filter((k) => k.keyType === keyType).forEach((k) => {
      quantities[k.keyQuality] = k.quantity;
    });
    return quantities;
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
            <h1 className="text-lg sm:text-2xl font-bold text-purple-900">榮耀徽章抽獎</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-yellow-100 px-3 sm:px-4 py-2 rounded-full">
              <Coins className="w-5 h-5 text-yellow-600" />
              <span className="font-bold text-yellow-900">{student.currentPoints}</span>
            </div>
            <Link href={`/badge-collection/${studentId}`}>
              <Button variant="outline" size="sm" className="hidden sm:flex">
                <Trophy className="w-4 h-4 mr-2" />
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
          <div 
            className="fixed inset-0 bg-black/70 flex items-center justify-center z-50" 
            onClick={() => setResult(null)}
            style={{
              animation: 'fadeIn 0.3s ease-in'
            }}
          >
            <style>{`
              @keyframes fadeIn {
                from { opacity: 0; }
                to { opacity: 1; }
              }
              @keyframes flipCard {
                0% { transform: rotateY(0deg) scale(0.8); }
                50% { transform: rotateY(180deg) scale(1.1); }
                100% { transform: rotateY(360deg) scale(1); }
              }
              @keyframes sparkle {
                0%, 100% { opacity: 0; transform: scale(0); }
                50% { opacity: 1; transform: scale(1.5); }
              }
              @keyframes glow {
                0%, 100% { box-shadow: 0 0 20px currentColor; }
                50% { box-shadow: 0 0 40px currentColor, 0 0 60px currentColor; }
              }
            `}</style>
            <div 
              className="bg-white rounded-lg p-8 max-w-md w-full mx-4 relative"
              style={{
                animation: 'flipCard 0.8s ease-out'
              }}
            >
              {/* 稀有徽章的特殊效果 */}
              {["EPIC", "LEGENDARY", "MYTHICAL", "ONE_ABOVE_ALL"].includes(result.rarity) && (
                <>
                  {/* 閣光效果 */}
                  <div 
                    className="absolute inset-0 rounded-lg pointer-events-none"
                    style={{
                      animation: 'glow 2s ease-in-out infinite',
                      color: result.rarity === "LEGENDARY" ? '#fbbf24' : 
                             result.rarity === "MYTHICAL" ? '#ec4899' :
                             result.rarity === "ONE_ABOVE_ALL" ? '#ef4444' : '#a855f7'
                    }}
                  />
                  {/* 星星粒子效果 */}
                  {[...Array(12)].map((_, i) => (
                    <div
                      key={i}
                      className="absolute w-2 h-2 rounded-full pointer-events-none"
                      style={{
                        background: result.rarity === "LEGENDARY" ? '#fbbf24' : 
                                   result.rarity === "MYTHICAL" ? '#ec4899' :
                                   result.rarity === "ONE_ABOVE_ALL" ? '#ef4444' : '#a855f7',
                        left: `${50 + 40 * Math.cos((i * 30 * Math.PI) / 180)}%`,
                        top: `${50 + 40 * Math.sin((i * 30 * Math.PI) / 180)}%`,
                        animation: `sparkle 1.5s ease-in-out infinite ${i * 0.1}s`
                      }}
                    />
                  ))}
                </>
              )}
              
              <div className={`bg-gradient-to-br ${rarityColors[result.rarity]} text-white rounded-lg p-6 mb-4 relative overflow-hidden`}>
                <div className="text-center relative z-10">
                  <div className="text-6xl mb-4 animate-bounce">🏆</div>
                  <h3 className="text-2xl font-bold mb-2">{result.badge.name}</h3>
                  <p className="text-sm opacity-90 mb-2">{result.badge.description}</p>
                  <div className="flex items-center justify-center gap-2 flex-wrap">
                    <div className="inline-block bg-white/20 px-4 py-1 rounded-full">
                      <span className="font-bold">{rarityNames[result.rarity]}</span>
                    </div>
                    {result.quality && result.quality !== "STANDARD" && (
                      <div className={`inline-block px-4 py-1 rounded-full ${
                        result.quality === "GOLD" ? "bg-yellow-400 text-yellow-900" :
                        result.quality === "ASTRAL" ? "bg-purple-500 text-white animate-pulse" :
                        "bg-gradient-to-r from-red-500 to-purple-500 text-white"
                      }`}>
                        <span className="font-bold">
                          {result.quality === "GOLD" ? "✨ 金色" :
                           result.quality === "ASTRAL" ? "🌟 星塵" :
                           "🌈 彩虹"}
                        </span>
                      </div>
                    )}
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
          <p className="text-gray-600">使用積分購買鑰匙，或使用已有的鑰匙開啟抽獎</p>
          <Button
            variant="outline"
            size="sm"
            className="mt-3"
            onClick={() => setInfoDialogOpen(true)}
          >
            <Info className="w-4 h-4 mr-2" />
            鑰匙品級說明
          </Button>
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
                      <span className="text-gray-600">鑰匙價格:</span>
                      <div className="flex items-center gap-1">
                        <Coins className="w-4 h-4 text-yellow-600" />
                        <span className="font-bold text-lg">{info.price}</span>
                      </div>
                    </div>
                    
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
                          <li>• 非凡: 50%</li>
                          <li>• 稀有: 30%</li>
                          <li>• 史詩: 15%</li>
                          <li>• 傳說: 4%</li>
                          <li>• 神話: 0.8%</li>
                          <li>• 至高無上: 0.2%</li>
                        </ul>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <Button
                        className="flex-1"
                        variant="outline"
                        onClick={() => handleBuyKey(keyType)}
                        disabled={student.currentPoints < info.price}
                      >
                        <ShoppingCart className="w-4 h-4 mr-2" />
                        購買
                      </Button>
                      <Button
                        className="flex-1"
                        onClick={() => handlePull(keyType)}
                        disabled={quantity < 1 || pulling}
                      >
                        <Sparkles className="w-4 h-4 mr-2" />
                        {quantity < 1 ? "無鑰匙" : "抽獎"}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </main>

      {/* 購買鑰匙對話框 */}
      <Dialog open={buyDialogOpen} onOpenChange={setBuyDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>購買 {buyKeyType && keyInfo[buyKeyType].name} 鑰匙</DialogTitle>
            <DialogDescription>
              請輸入購買數量
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="quantity">數量</Label>
              <Input
                id="quantity"
                type="number"
                min="1"
                value={buyQuantity}
                onChange={(e) => setBuyQuantity(e.target.value)}
              />
            </div>
            {buyKeyType && (
              <div className="bg-gray-100 p-4 rounded-lg space-y-2">
                <div className="flex justify-between">
                  <span>單價:</span>
                  <span className="font-bold">{keyInfo[buyKeyType].price} 積分</span>
                </div>
                <div className="flex justify-between">
                  <span>數量:</span>
                  <span className="font-bold">{buyQuantity}</span>
                </div>
                <div className="flex justify-between text-lg border-t pt-2">
                  <span>總計:</span>
                  <span className="font-bold text-purple-600">
                    {keyInfo[buyKeyType].price * parseInt(buyQuantity || "0")} 積分
                  </span>
                </div>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>當前積分:</span>
                  <span>{student.currentPoints}</span>
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBuyDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={confirmPurchase} disabled={purchaseKey.isPending}>
              {purchaseKey.isPending ? "處理中..." : "確認購買"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 鑰匙品級選擇對話框 */}
      <Dialog open={qualityDialogOpen} onOpenChange={setQualityDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>選擇鑰匙品級</DialogTitle>
            <DialogDescription>
              不同品級的鑰匙擁有不同的特殊效果
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {selectedKeyType && (() => {
              const quantities = getKeyQualityQuantities(selectedKeyType);
              const qualityOptions = [
                {
                  key: "STANDARD" as const,
                  name: "標準鑰匙",
                  description: "基礎抽獎，按照正常機率獲得徽章",
                  effect: "無特殊效果",
                  color: "bg-gray-100 border-gray-300",
                  textColor: "text-gray-700",
                },
                {
                  key: "GOLD" as const,
                  name: "金色鑰匙",
                  description: "稀有度提升一級",
                  effect: "普通→非凡，非凡→稀有，稀有→史詩，以此類推",
                  color: "bg-gradient-to-r from-yellow-100 to-yellow-200 border-yellow-400",
                  textColor: "text-yellow-700",
                },
                {
                  key: "ASTRAL" as const,
                  name: "星塵鑰匙",
                  description: "保證史詩以上稀有度 + 必定金色或星塵品級徽章",
                  effect: "最低史詩稀有度，徽章品級為金色或星塵",
                  color: "bg-gradient-to-r from-purple-100 to-pink-100 border-purple-400 animate-pulse",
                  textColor: "text-purple-700",
                },
                {
                  key: "RAINBOW" as const,
                  name: "彩虹鑰匙",
                  description: "保證傳說以上稀有度 + 必定彩虹品級徽章",
                  effect: "最低傳說稀有度，徽章品級為彩虹",
                  color: "bg-gradient-to-r from-red-100 via-yellow-100 via-green-100 via-blue-100 to-purple-100 border-purple-500",
                  textColor: "text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-yellow-500 via-green-500 via-blue-500 to-purple-500",
                },
              ];

              return qualityOptions.map((option) => {
                const quantity = quantities[option.key];
                const isDisabled = quantity < 1;
                const isSelected = selectedKeyQuality === option.key;

                return (
                  <button
                    key={option.key}
                    onClick={() => setSelectedKeyQuality(option.key)}
                    disabled={isDisabled}
                    className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                      isSelected ? "ring-2 ring-purple-500 ring-offset-2" : ""
                    } ${
                      isDisabled ? "opacity-50 cursor-not-allowed" : "hover:shadow-md cursor-pointer"
                    } ${option.color}`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <h4 className={`font-bold text-lg ${option.textColor}`}>{option.name}</h4>
                        <p className="text-sm text-gray-600 mt-1">{option.description}</p>
                        <p className="text-xs text-gray-500 mt-1">特殊效果：{option.effect}</p>
                      </div>
                      <div className="ml-4 text-right">
                        <div className="text-sm text-gray-600">持有</div>
                        <div className={`text-2xl font-bold ${
                          quantity > 0 ? "text-purple-600" : "text-gray-400"
                        }`}>
                          {quantity}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              });
            })()}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setQualityDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={confirmPull}>
              確認抽獎
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      <KeyQualityInfo open={infoDialogOpen} onOpenChange={setInfoDialogOpen} />
    </div>
  );
}
