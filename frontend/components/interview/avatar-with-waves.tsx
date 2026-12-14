'use client';

import { Card, CardContent } from '@/components/ui/card';
import { AudioVisualizer } from './audio-visualizer';
import { Room } from 'livekit-client';
import Image from 'next/image';

interface AvatarWithWavesProps {
  room: Room | null;
  avatarSrc?: string;
}

export function AvatarWithWaves({ room, avatarSrc = '/image.png' }: AvatarWithWavesProps) {
  const isConnected = room?.state === 'connected';

  return (
    <Card className="h-full w-full overflow-hidden border-slate-200 shadow-sm">
      <CardContent className="relative flex h-full flex-col overflow-hidden bg-slate-950 p-0">
        <div className="relative flex flex-1 items-center justify-center overflow-hidden bg-[#172219]">
          <Image
            src={avatarSrc}
            alt="AI interviewer"
            fill
            sizes="(max-width: 768px) 50vw, 25vw"
            className="relative z-10 object-cover"
          />
          {isConnected && (
            <div className="absolute inset-0 z-20 flex items-center justify-center bg-gradient-to-t from-black/50 via-black/10 to-black/20">
              <div className="w-full px-2">
                <AudioVisualizer room={room} />
              </div>
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 z-30 flex items-center justify-between bg-gradient-to-t from-black/80 to-transparent px-3 pb-3 pt-10 text-white">
            <div>
              <p className="text-xs font-semibold">AI interviewer</p>
              <p className="mt-0.5 text-[10px] text-white/70">Voice interview</p>
            </div>
            {room && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/30 px-2 py-1 text-[10px] text-white/90">
                <span className={`h-1.5 w-1.5 rounded-full ${isConnected ? 'animate-pulse bg-emerald-400' : 'bg-amber-400'}`} />
                {isConnected ? 'Connected' : 'Waiting'}
              </span>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

