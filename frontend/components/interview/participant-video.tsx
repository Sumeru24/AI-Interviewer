'use client';

import { useEffect, useRef, useState } from 'react';
import { Room, RoomEvent, Track, TrackPublication } from 'livekit-client';
import { Card, CardContent } from '@/components/ui/card';
import { Mic, MicOff, VideoOff } from 'lucide-react';

interface ParticipantVideoProps {
  room: Room | null;
  userName?: string;
  isMicMuted?: boolean;
}

export function ParticipantVideo({ room, userName = 'You', isMicMuted = false }: ParticipantVideoProps) {
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const [hasVideo, setHasVideo] = useState(false);

  useEffect(() => {
    const videoElement = localVideoRef.current;

    // Only run when room is connected and video element exists
    if (!room || room.state !== 'connected' || !videoElement) return;

    // Idempotent attachment function - handles both event-based and reconciliation cases
    const attachIfExists = () => {
      for (const pub of room.localParticipant.videoTrackPublications.values()) {
        if (
          pub.source === Track.Source.Camera &&
          pub.track
        ) {
          try {
            console.log('🎥 Attaching local camera track');
            pub.track.attach(videoElement);
            setHasVideo(true);
            console.log('✅ Video track attached successfully');
            return true;
          } catch (error) {
            console.error('❌ Failed to attach video track:', error);
            setHasVideo(false);
            return false;
          }
        }
      }
      return false;
    };

    // Event handler for when tracks are published after listener is registered
    const handleLocalTrackPublished = (publication: TrackPublication) => {
      if (
        publication?.source === Track.Source.Camera &&
        publication.track
      ) {
        console.log('🎥 Local camera track published event received');
        attachIfExists();
      }
    };

    // Handle track being unpublished (camera disabled)
    const handleLocalTrackUnpublished = (publication: TrackPublication) => {
      if (publication?.source === Track.Source.Camera) {
        console.log('🎥 Local video track unpublished');
        setHasVideo(false);
        videoElement.srcObject = null;
      }
    };

    // Register event listeners
    room.on(RoomEvent.LocalTrackPublished, handleLocalTrackPublished);
    room.on(RoomEvent.LocalTrackUnpublished, handleLocalTrackUnpublished);

    // 🔑 CRITICAL: Reconcile immediately - handles case where track was published
    // before component mounted or before listener was registered
    attachIfExists();

    return () => {
      room.off(RoomEvent.LocalTrackPublished, handleLocalTrackPublished);
      room.off(RoomEvent.LocalTrackUnpublished, handleLocalTrackUnpublished);
      // Cleanup: detach track on unmount
      videoElement.srcObject = null;
    };
  }, [room, room?.state]); // Re-run when room or room state changes

  return (
    <Card className="h-full w-full">
      <CardContent className="relative h-full overflow-hidden rounded-lg bg-slate-950 p-0">
        {/* Always render video element - track attachment happens regardless */}
        <video
          ref={localVideoRef}
          autoPlay
          playsInline
          muted
          className="h-full w-full object-cover"
        />
        {/* Show overlay when no video track is available */}
        {!hasVideo && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-gradient-to-br from-slate-800 to-slate-950">
            <div className="text-center text-slate-300">
              <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-white/10">
                <VideoOff className="h-5 w-5" />
              </span>
              <p className="mt-2 text-xs">Camera is off</p>
            </div>
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 z-10 flex items-center justify-between bg-gradient-to-t from-black/75 to-transparent px-3 pb-3 pt-8 text-white">
          <span className="truncate text-xs font-medium">{userName}</span>
          <span
            className={`flex h-7 w-7 items-center justify-center rounded-full ${isMicMuted ? 'bg-red-500/90' : 'bg-black/40'}`}
            title={isMicMuted ? 'Microphone muted' : 'Microphone on'}
            aria-label={isMicMuted ? 'Microphone muted' : 'Microphone on'}
          >
            {isMicMuted ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

