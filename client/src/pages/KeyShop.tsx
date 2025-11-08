import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { Key, Home, Coins, ShoppingCart, Info } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import KeyQualityInfo from "@/components/KeyQualityInfo";
import { Link, useLocation } from "wouter";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function KeyShop() {
  const [, navigate] = useLocation();
  const [studentId, setStudentId] = useState<number | null>(null);
  const [selectedKeyType, setSelectedKeyType] = useState<"BRONZE" | "SILVER" | "GOLD" | null>(null);
  const [quantity, setQuantity] = useState("1");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [infoDialogOpen, setInfoDialogOpen] = useState(false);

  const { data: student, refetch: refetchStudent } = trpc.students.getById.useQuery(
    { id: studentId! },
    { enabled: !!studentId }
  );

  const { data: keys, refetch: refetchKeys } = trpc.gacha.getStudentKeys.useQuery(
    { studentId: studentId! },
    { enabled: !!studentId }
  );

  const purchaseKey = trpc.gacha.purchaseKey.useMutation({
    onSuccess: (data) => {
      // 顯示購買結果，包含變異鑰匙詳情
      const qualityNames: Record<string, string> = {
        STANDARD: "標準",
        GOLD: "金色",
        ASTRAL: "星塵",
        RAINBOW: "彩虹",
      };
      
      let message = `購買成功！剩餘積分: ${data.newPoints}\n`;
      
      if (data.keyQualities && data.keyQualities.length > 0) {
        const qualityCounts: Record<string, number> = {};
        data.keyQualities.forEach((quality: string) => {
          qualityCounts[quality] = (qualityCounts[quality] || 0) + 1;
        });
        
        message += "\n獲得鑰匙:\n";
        Object.entries(qualityCounts).forEach(([quality, count]) => {
          const qualityName = qualityNames[quality] || quality;
          if (quality === "STANDARD") {
            message += `· ${qualityName} x${count}\n`;
          } else {
            message += `· ✨${qualityName}✨ x${count} (幸運突變!)\n`;
          }
        });
      }
      
      toast.success(message, { duration: 5000 });
      refetchStudent();
      refetchKeys();
      setDialogOpen(false);
      setQuantity("1");
    },
    onError: (error) => {
      toast.error(`購買失敗: ${error.message}`);
    },
  });

  useEffect(() => {
    // Get student ID from session storage
    const sessionData = sessionStorage.getItem("student_session");
    if (sessionData) {
      const { studentId: id } = JSON.parse(sessionData);
      setStudentId(id);
    } else {
      toast.error("請先登入");
      navigate("/student-login");
    }
  }, [navigate]);

  const keyInfo = {
    BRONZE: {
      name: "銅鑰匙",
      price: 100,
      color: "from-amber-700 to-amber-900",
      icon: "🔑",
      description: "開啟銅之試煉，獲得基礎徽章",
    },
    SILVER: {
      name: "銀鑰匙",
      price: 500,
      color: "from-gray-400 to-gray-600",
      icon: "🗝️",
      description: "開啟銀之榮光，獲得稀有徽章",
    },
    GOLD: {
      name: "金鑰匙",
      price: 2000,
      color: "from-yellow-400 to-yellow-600",
      icon: "🔐",
      description: "開啟金之傳奇，保證稀有或以上",
    },
  };

  const handlePurchase = () => {
    if (!selectedKeyType || !studentId) return;
    
    const qty = parseInt(quantity);
    if (isNaN(qty) || qty < 1) {
      toast.error("請輸入有效數量");
      return;
    }

    purchaseKey.mutate({
      studentId,
      keyType: selectedKeyType,
      quantity: qty,
    });
  };

  const getKeyQuantity = (keyType: "BRONZE" | "SILVER" | "GOLD") => {
    if (!keys) return 0;
    const key = keys.find((k) => k.keyType === keyType && k.keyQuality === "STANDARD");
    return key?.quantity || 0;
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

  if (!student) {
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
            <h1 className="text-2xl font-bold text-purple-900">鑰匙商店</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-yellow-100 px-4 py-2 rounded-full">
              <Coins className="w-5 h-5 text-yellow-600" />
              <span className="font-bold text-yellow-900">{student.currentPoints}</span>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8 text-center">
          <h2 className="text-3xl font-bold text-purple-900 mb-2">購買鑰匙</h2>
          <p className="text-gray-600">使用積分購買鑰匙，開啟榮耀徽章抽獎</p>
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

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {(Object.keys(keyInfo) as Array<"BRONZE" | "SILVER" | "GOLD">).map((keyType) => {
            const info = keyInfo[keyType];
            const owned = getKeyQuantity(keyType);
            
            return (
              <Card key={keyType} className="hover:shadow-lg transition-shadow">
                <CardHeader className={`bg-gradient-to-br ${info.color} text-white`}>
                  <div className="text-center">
                    <div className="text-6xl mb-2">{info.icon}</div>
                    <CardTitle className="text-2xl">{info.name}</CardTitle>
                    <CardDescription className="text-white/90 mt-2">
                      {info.description}
                    </CardDescription>
                  </div>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">價格:</span>
                      <div className="flex items-center gap-1">
                        <Coins className="w-4 h-4 text-yellow-600" />
                        <span className="font-bold text-lg">{info.price}</span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <span className="text-gray-600 text-sm">持有鑰匙:</span>
                      {(() => {
                        const quantities = getKeyQualityQuantities(keyType);
                        const qualityInfo = [
                          { key: "STANDARD", name: "標準", color: "text-gray-700", bg: "bg-gray-100" },
                          { key: "GOLD", name: "金色", color: "text-yellow-700", bg: "bg-gradient-to-r from-yellow-100 to-yellow-200" },
                          { key: "ASTRAL", name: "星塵", color: "text-purple-700", bg: "bg-gradient-to-r from-purple-100 to-pink-100 animate-pulse" },
                          { key: "RAINBOW", name: "彩虹", color: "text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-yellow-500 via-green-500 via-blue-500 to-purple-500", bg: "bg-gradient-to-r from-red-100 via-yellow-100 via-green-100 via-blue-100 to-purple-100" },
                        ];
                        return (
                          <div className="grid grid-cols-2 gap-2">
                            {qualityInfo.map((q) => {
                              const qty = quantities[q.key as keyof typeof quantities];
                              if (qty === 0 && q.key !== "STANDARD") return null;
                              return (
                                <div key={q.key} className={`${q.bg} px-2 py-1 rounded text-center border`}>
                                  <div className={`text-xs ${q.color} font-medium`}>{q.name}</div>
                                  <div className="text-sm font-bold">{qty}</div>
                                </div>
                              );
                            })}
                          </div>
                        );
                      })()}
                    </div>
                    <Button
                      className="w-full"
                      onClick={() => {
                        setSelectedKeyType(keyType);
                        setDialogOpen(true);
                      }}
                      disabled={student.currentPoints < info.price}
                    >
                      <ShoppingCart className="w-4 h-4 mr-2" />
                      購買
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="text-center">
          <Link href={`/gacha/${studentId}`}>
            <Button size="lg" className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700">
              前往抽獎
            </Button>
          </Link>
        </div>
      </main>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>購買 {selectedKeyType && keyInfo[selectedKeyType].name}</DialogTitle>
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
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
              />
            </div>
            {selectedKeyType && (
              <div className="bg-gray-100 p-4 rounded-lg space-y-2">
                <div className="flex justify-between">
                  <span>單價:</span>
                  <span className="font-bold">{keyInfo[selectedKeyType].price} 積分</span>
                </div>
                <div className="flex justify-between">
                  <span>數量:</span>
                  <span className="font-bold">{quantity}</span>
                </div>
                <div className="flex justify-between text-lg border-t pt-2">
                  <span>總計:</span>
                  <span className="font-bold text-purple-600">
                    {keyInfo[selectedKeyType].price * parseInt(quantity || "0")} 積分
                  </span>
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handlePurchase} disabled={purchaseKey.isPending}>
              {purchaseKey.isPending ? "處理中..." : "確認購買"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      <KeyQualityInfo open={infoDialogOpen} onOpenChange={setInfoDialogOpen} />
    </div>
  );
}
