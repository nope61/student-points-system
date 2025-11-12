import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, Image as ImageIcon, Upload } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Link, useLocation } from "wouter";

export default function BadgeImageManagement() {
  const { user, loading } = useAuth();
  const [, navigate] = useLocation();
  const [uploadingBadgeId, setUploadingBadgeId] = useState<number | null>(null);

  const { data: badges, isLoading, refetch } = trpc.admin.getAllBadgesWithImages.useQuery(undefined, {
    enabled: user?.role === 'admin',
  });

  const uploadMutation = trpc.admin.uploadBadgeImage.useMutation({
    onSuccess: () => {
      toast.success("徽章圖片已更新");
      setUploadingBadgeId(null);
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "上傳失敗");
      setUploadingBadgeId(null);
    },
  });

  const handleFileUpload = async (badgeId: number, file: File) => {
    if (!file.type.startsWith('image/')) {
      toast.error("請選擇圖片文件");
      return;
    }

    setUploadingBadgeId(badgeId);

    // Convert file to base64 or upload to storage
    // For now, we'll use a placeholder URL
    // In production, you should upload to S3 using storagePut
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      uploadMutation.mutate({
        badgeId,
        imageUrl: base64String,
      });
    };
    reader.readAsDataURL(file);
  };

  if (loading || isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">載入中...</p>
        </div>
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-100 flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle className="text-red-600">權限不足</CardTitle>
            <CardDescription>只有管理員可以訪問此頁面</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => navigate("/")} className="w-full">
              返回首頁
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const rarityColors: Record<string, string> = {
    COMMON: "from-gray-400 to-gray-600",
    UNCOMMON: "from-green-400 to-green-600",
    RARE: "from-blue-400 to-blue-600",
    EPIC: "from-purple-400 to-purple-600",
    LEGENDARY: "from-yellow-400 to-yellow-600",
    MYTHICAL: "from-pink-400 to-pink-600",
    ONE_ABOVE_ALL: "from-red-500 to-orange-500",
  };

  const rarityNames: Record<string, string> = {
    COMMON: "普通",
    UNCOMMON: "非凡",
    RARE: "稀有",
    EPIC: "史詩",
    LEGENDARY: "傳說",
    MYTHICAL: "神話",
    ONE_ABOVE_ALL: "至高無上",
  };

  // Group badges by series
  const badgesBySeries = badges?.reduce((acc, badge) => {
    const series = badge.series || '未分類';
    if (!acc[series]) {
      acc[series] = [];
    }
    acc[series].push(badge);
    return acc;
  }, {} as Record<string, Array<NonNullable<typeof badges>[number]>>);

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-100">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => window.history.back()}>
                  返回上一頁
                </Button>
                <Button variant="outline" size="sm" onClick={() => window.location.href = '/admin'}>
                  返回首頁
                </Button>
              </div>
              <div className="flex items-center gap-2">
                <ImageIcon className="w-6 h-6 text-purple-600" />
                <h1 className="text-2xl font-bold text-gray-800">徽章圖片管理</h1>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto space-y-8">
          {badgesBySeries && Object.entries(badgesBySeries).map(([series, seriesBadges]) => (
            <Card key={series}>
              <CardHeader>
                <CardTitle>{series}</CardTitle>
                <CardDescription>
                  共 {seriesBadges.length} 個徽章
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {seriesBadges.map((badge) => (
                    <div
                      key={badge.id}
                      className="border rounded-lg p-4 space-y-3 hover:shadow-md transition-shadow"
                    >
                      {/* Badge Preview */}
                      <div className="flex items-center gap-3">
                        <div className={`w-16 h-16 rounded-lg bg-gradient-to-br ${rarityColors[badge.rarity]} flex items-center justify-center text-white font-bold text-xs overflow-hidden`}>
                          {badge.imageUrl ? (
                            <img
                              src={badge.imageUrl}
                              alt={badge.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            "無圖片"
                          )}
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-800">{badge.name}</h3>
                          <p className="text-sm text-gray-600">{rarityNames[badge.rarity]}</p>
                        </div>
                      </div>

                      {/* Upload Button */}
                      <div className="relative">
                        <Input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              handleFileUpload(badge.id, file);
                            }
                          }}
                          disabled={uploadingBadgeId === badge.id}
                          className="hidden"
                          id={`upload-${badge.id}`}
                        />
                        <label htmlFor={`upload-${badge.id}`}>
                          <Button
                            variant="outline"
                            className="w-full"
                            disabled={uploadingBadgeId === badge.id}
                            asChild
                          >
                            <span>
                              <Upload className="w-4 h-4 mr-2" />
                              {uploadingBadgeId === badge.id ? "上傳中..." : "上傳圖片"}
                            </span>
                          </Button>
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
