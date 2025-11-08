import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Info } from "lucide-react";

interface KeyQualityInfoProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function KeyQualityInfo({ open, onOpenChange }: KeyQualityInfoProps) {
  const qualityInfo = [
    {
      name: "標準鑰匙",
      probability: "97.85%",
      color: "bg-gray-100 border-gray-300",
      textColor: "text-gray-700",
      effects: [
        "按照正常機率獲得徽章",
        "無特殊效果",
      ],
      tips: "適合日常抽獎，數量充足時可大量使用",
    },
    {
      name: "金色鑰匙",
      probability: "2%",
      color: "bg-gradient-to-r from-yellow-100 to-yellow-200 border-yellow-400",
      textColor: "text-yellow-700",
      effects: [
        "稀有度提升一級",
        "普通→非凡，非凡→稀有，稀有→史詩，以此類推",
        "已經是最高稀有度則不變",
      ],
      tips: "建議在使用銀鑰或金鑰時使用，提升獲得高稀有度徽章的機會",
    },
    {
      name: "星塵鑰匙",
      probability: "0.1%",
      color: "bg-gradient-to-r from-purple-100 to-pink-100 border-purple-400",
      textColor: "text-purple-700",
      effects: [
        "保證史詩以上稀有度",
        "必定獲得金色或星塵品級徽章",
        "極其稀有，非常珍貴",
      ],
      tips: "極其珍貴！建議搭配金鑰使用，以獲得最高稀有度的金色/星塵徽章",
    },
    {
      name: "彩虹鑰匙",
      probability: "0.05%",
      color: "bg-gradient-to-r from-red-100 via-yellow-100 via-green-100 via-blue-100 to-purple-100 border-purple-500",
      textColor: "text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-yellow-500 via-green-500 via-blue-500 to-purple-500",
      effects: [
        "保證傳說以上稀有度",
        "必定獲得彩虹品級徽章",
        "終極稀有，萬中無一",
      ],
      tips: "終極珍品！建議搭配金鑰使用，追求神話或至高無上稀有度的彩虹徽章",
    },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">鑰匙品級系統說明</DialogTitle>
          <DialogDescription>
            購買鑰匙時有低機率獲得變異鑰匙，不同品級擁有不同的特殊效果
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* 獲得機率總覽 */}
          <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
            <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
              <Info className="w-5 h-5 text-purple-600" />
              獲得機率總覽
            </h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              {qualityInfo.map((quality) => (
                <div key={quality.name} className="flex justify-between">
                  <span className={quality.textColor}>{quality.name}:</span>
                  <span className="font-bold">{quality.probability}</span>
                </div>
              ))}
            </div>
            <p className="text-xs text-gray-600 mt-3">
              * 每次購買鑰匙時，系統會為每個鑰匙進行品級檢定
            </p>
          </div>

          {/* 各品級詳細說明 */}
          {qualityInfo.map((quality, index) => (
            <div key={quality.name} className={`p-4 rounded-lg border-2 ${quality.color}`}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h4 className={`font-bold text-xl ${quality.textColor}`}>
                    {quality.name}
                  </h4>
                  <p className="text-sm text-gray-600 mt-1">
                    獲得機率：<span className="font-bold">{quality.probability}</span>
                  </p>
                </div>
                <div className={`px-3 py-1 rounded-full text-xs font-bold ${
                  index === 0 ? "bg-gray-200 text-gray-700" :
                  index === 1 ? "bg-yellow-200 text-yellow-800" :
                  index === 2 ? "bg-purple-200 text-purple-800" :
                  "bg-gradient-to-r from-red-200 to-purple-200 text-purple-900"
                }`}>
                  {index === 0 ? "常見" : index === 1 ? "稀有" : index === 2 ? "極稀有" : "終極稀有"}
                </div>
              </div>

              <div className="space-y-2 mb-3">
                <p className="text-sm font-semibold text-gray-700">特殊效果：</p>
                <ul className="space-y-1">
                  {quality.effects.map((effect, i) => (
                    <li key={i} className="text-sm text-gray-600 pl-4">
                      • {effect}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-white/50 p-3 rounded border border-gray-200">
                <p className="text-xs font-semibold text-gray-700 mb-1">💡 使用建議：</p>
                <p className="text-xs text-gray-600">{quality.tips}</p>
              </div>
            </div>
          ))}

          {/* 策略建議 */}
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <h3 className="font-bold text-lg mb-3 text-blue-900">🎯 策略建議</h3>
            <ul className="space-y-2 text-sm text-gray-700">
              <li>• <span className="font-semibold">標準鑰匙</span>：日常抽獎的主力，適合大量使用</li>
              <li>• <span className="font-semibold">金色鑰匙</span>：搭配銀鑰或金鑰使用，提升稀有度</li>
              <li>• <span className="font-semibold">星塵鑰匙</span>：極其珍貴，建議搭配金鑰使用以獲得最高價值</li>
              <li>• <span className="font-semibold">彩虹鑰匙</span>：終極珍品，務必搭配金鑰使用，追求神話級彩虹徽章</li>
            </ul>
          </div>
        </div>

        <div className="flex justify-end">
          <Button onClick={() => onOpenChange(false)}>
            了解
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
