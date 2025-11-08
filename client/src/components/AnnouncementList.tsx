import { trpc } from "@/lib/trpc";
import AnnouncementCard from "./AnnouncementCard";
import { Megaphone } from "lucide-react";

interface AnnouncementListProps {
  limit?: number;
  className?: string;
}

export default function AnnouncementList({ limit = 10, className = "" }: AnnouncementListProps) {
  const { data: announcements, isLoading } = trpc.gacha.getRecentAnnouncements.useQuery({ limit });

  if (isLoading) {
    return (
      <div className={`space-y-3 ${className}`}>
        <div className="flex items-center gap-2 text-purple-600 mb-4">
          <Megaphone className="w-5 h-5" />
          <h3 className="text-lg font-bold">全服公告</h3>
        </div>
        <div className="text-center text-gray-500 py-8">載入中...</div>
      </div>
    );
  }

  if (!announcements || announcements.length === 0) {
    return (
      <div className={`space-y-3 ${className}`}>
        <div className="flex items-center gap-2 text-purple-600 mb-4">
          <Megaphone className="w-5 h-5" />
          <h3 className="text-lg font-bold">全服公告</h3>
        </div>
        <div className="text-center text-gray-500 py-8 bg-gray-50 rounded-lg">
          <p>暫無公告</p>
          <p className="text-sm mt-2">抽到金色品級或傳說以上徽章時會顯示在這裡</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`space-y-3 ${className}`}>
      <div className="flex items-center gap-2 text-purple-600 mb-4">
        <Megaphone className="w-5 h-5" />
        <h3 className="text-lg font-bold">全服公告</h3>
        <span className="text-sm text-gray-500">({announcements.length})</span>
      </div>
      <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
        {announcements.map((announcement) => (
          <AnnouncementCard key={announcement.id} announcement={announcement} />
        ))}
      </div>
    </div>
  );
}
