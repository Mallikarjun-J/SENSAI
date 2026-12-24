"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Room, RoomEvent, Track, ParticipantKind } from "livekit-client";
import { motion } from "framer-motion";
import { createVoiceFeedback } from "@/actions/interview";
import { Mic, MicOff, PhoneOff, Phone, Loader2, Video, VideoOff } from "lucide-react";

const CallStatus = {
  INACTIVE:   "INACTIVE",
  CONNECTING: "CONNECTING",
  ACTIVE:     "ACTIVE",
  FINISHED:   "FINISHED",
};

const WAVE_BARS = [
  { rest: 6,  active: 14, delay: 0.0  },
  { rest: 10, active: 26, delay: 0.1  },
  { rest: 7,  active: 18, delay: 0.2  },
  { rest: 9,  active: 22, delay: 0.06 },
  { rest: 5,  active: 10, delay: 0.24 },
  { rest: 6,  active: 14, delay: 0.14 },
  { rest: 5,  active: 11, delay: 0.28 },
  { rest: 7,  active: 16, delay: 0.08 },
];

function VoiceOrb({ connecting, compact = false, speaking = false }) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center shrink-0",
        compact ? "gap-2.5" : "gap-5"
      )}
      aria-hidden="true"
    >
      {/* Solid white circular mic badge */}
      <div className="relative flex items-center justify-center">
        {(speaking || connecting) && (
          <motion.span
            animate={{ scale: [1, 1.32, 1], opacity: [0.28, 0, 0.28] }}
            transition={{
              repeat: Infinity,
              duration: speaking ? 1.4 : 1.8,
              ease: "easeInOut",
            }}
            className="absolute inset-0 rounded-full bg-white/40 pointer-events-none"
          />
        )}
        <motion.div
          animate={
            speaking
              ? { scale: [1, 1.05, 1] }
              : { scale: [1, 1.015, 1] }
          }
          transition={{
            repeat: Infinity,
            duration: speaking ? 1.1 : 3.6,
            ease: "easeInOut",
          }}
          className={cn(
            "relative flex items-center justify-center rounded-full bg-white text-[#0A0A0A] shadow-[0_10px_36px_rgba(255,255,255,0.12)]",
            compact ? "size-12" : "size-20 sm:size-24"
          )}
        >
          <Mic
            className={compact ? "h-5 w-5" : "h-9 w-9 sm:h-10 sm:w-10"}
            strokeWidth={1.75}
          />
        </motion.div>
      </div>

      {/* White capsule waveform beneath the circle */}
      <div
        className={cn(
          "flex items-center justify-center",
          compact ? "h-4 gap-1" : "h-7 gap-1.5"
        )}
      >
        {WAVE_BARS.map((bar, i) => {
          const minH = compact ? Math.max(3, Math.round(bar.rest * 0.5)) : bar.rest;
          const maxH = compact
            ? Math.max(4, Math.round((speaking ? bar.active : bar.rest + 3) * 0.55))
            : connecting
            ? Math.round(bar.active * 0.72)
            : speaking
            ? bar.active
            : bar.rest + 3;
          return (
            <motion.span
              key={i}
              animate={{ height: [minH, maxH, minH] }}
              transition={{
                repeat: Infinity,
                duration: speaking ? 0.6 : connecting ? 0.9 : 2.2,
                delay: bar.delay,
                ease: "easeInOut",
              }}
              className={cn(
                "rounded-full bg-white",
                compact ? "w-[3px]" : "w-1 sm:w-[5px]",
                speaking ? "opacity-100" : connecting ? "opacity-85" : "opacity-65"
              )}
              style={{ height: minH }}
            />
          );
        })}
      </div>
    </div>
  );
}

const MAX_PROCESSED_SEGMENTS = 500;
const MAX_TRANSCRIPT_CHARS = 4000;
const MAX_TRANSCRIPT_STREAM_BYTES = 16384;
const MAX_DATA_PACKET_BYTES = 8192;
const TRANSCRIPTION_TOPIC = "lk.transcription";

const Agent = ({
  userName,
  userImageUrl,
  interviewId,
  feedbackId,
  type,
}) => {
  const router = useRouter();
  const roomRef                 = useRef(null);
  const remoteAudioContainerRef = useRef(null);
  const processedSegmentIdsRef  = useRef(new Set());
  const attachedTrackSidsRef    = useRef(new Set());
  const videoRef                = useRef(null);   // <video> for webcam
  const cameraStreamRef         = useRef(null);   // MediaStream for cleanup
  const roomNameRef             = useRef(null);   // Active LiveKit room name for deletion
  const submittedRef            = useRef(false);  // Guard against double feedback submission / redirect
  const callGenRef              = useRef(0);      // Cancels stale async call startups
  const cameraGenRef            = useRef(0);      // Cancels stale async camera requests
  const cleaningUpRef           = useRef(false);  // Prevents re-entrant room cleanup
  const startingRef             = useRef(false);  // Synchronous guard for handleCall
  const muteInFlightRef         = useRef(false);  // Prevents overlapping toggleMute calls
  const cameraInFlightRef       = useRef(false);  // Prevents overlapping toggleCamera calls

  const [isSpeaking,         setIsSpeaking]         = useState(false);
  const [callStatus,         setCallStatus]         = useState(CallStatus.INACTIVE);
  const [messages,           setMessages]           = useState([]);
  const [isMuted,            setIsMuted]            = useState(false);
  const [cameraOn,           setCameraOn]           = useState(false);
  const [liveText,           setLiveText]           = useState("");
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [reportStep,         setReportStep]         = useState(0);
  const [reportError,        setReportError]        = useState("");

  /* ── Camera helpers: strictly opt-in via camera toggle ────────────────── */
  const stopCamera = () => {
    cameraGenRef.current += 1;
    cameraStreamRef.current?.getTracks().forEach((t) => t.stop());
    cameraStreamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraOn(false);
  };

  const startCamera = async () => {
    if (cameraStreamRef.current) {
      setCameraOn(true);
      return;
    }
    const gen = ++cameraGenRef.current;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      if (cameraGenRef.current !== gen) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      cameraStreamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
      setCameraOn(true);
    } catch {
      if (cameraGenRef.current === gen) setCameraOn(false);
    }
  };

  const toggleCamera = async () => {
    if (cameraInFlightRef.current) return;
    cameraInFlightRef.current = true;
    try {
      if (cameraOn) {
        stopCamera();
      } else {
        await startCamera();
      }
    } catch {
      if (!cameraStreamRef.current) setCameraOn(false);
    } finally {
      cameraInFlightRef.current = false;
    }
  };

  useEffect(() => {
    return () => {
      callGenRef.current += 1;
      cameraGenRef.current += 1;
      cameraStreamRef.current?.getTracks().forEach((t) => t.stop());
      cameraStreamRef.current = null;
    };
  }, []);

  /* ── Auto-advance report steps ──────────────────────────────────────────── */
  useEffect(() => {
    if (!isGeneratingReport) return;
    const STEPS = [0, 1, 2, 3];
    const timers = STEPS.map((step) =>
      setTimeout(() => setReportStep(step), step * 5000)
    );
    return () => timers.forEach(clearTimeout);
  }, [isGeneratingReport]);

  /* ── Attach stream when videoRef mounts after cameraOn=true ─────────── */
  useEffect(() => {
    if (cameraOn && videoRef.current && cameraStreamRef.current) {
      videoRef.current.srcObject = cameraStreamRef.current;
    }
  }, [cameraOn]);

  /* ── Transcript helpers ─────────────────────────────────────────────── */
  const trackSegmentId = (id) => {
    const seen = processedSegmentIdsRef.current;
    if (seen.has(id)) return false;
    if (seen.size >= MAX_PROCESSED_SEGMENTS) {
      const oldest = seen.values().next().value;
      if (oldest !== undefined) seen.delete(oldest);
    }
    seen.add(id);
    return true;
  };

  const appendTranscriptMessage = (role, content) => {
    const cleaned = String(content ?? "").trim().slice(0, MAX_TRANSCRIPT_CHARS);
    if (!cleaned) return;
    setMessages((prev) => {
      if (prev.length >= 200) return prev;
      const recent = prev.slice(-3);
      if (recent.some((item) => item.role === role && item.content === cleaned)) return prev;
      return [...prev, { role, content: cleaned }];
    });
  };

  const isAgentParticipant = (participant) =>
    Boolean(participant && participant.kind === ParticipantKind.AGENT);

  const inferRoleFromParticipant = (room, participant) => {
    if (!participant) return null;
    if (participant.identity === room.localParticipant.identity) return "user";
    if (isAgentParticipant(participant)) return "assistant";
    return null;
  };

  const requestEndRoom = (name) => {
    if (!name) return;
    try {
      fetch("/api/livekit/end-room", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roomName: name }),
        keepalive: true, // Guarantees execution even during tab close or page navigation
      }).catch(() => {});
    } catch {}
  };

  const teardownRoomInstance = (targetRoom) => {
    if (!targetRoom) return;
    try {
      if (typeof targetRoom.unregisterTextStreamHandler === "function") {
        try {
          targetRoom.unregisterTextStreamHandler(TRANSCRIPTION_TOPIC);
        } catch {}
      }
      targetRoom.localParticipant?.trackPublications?.forEach((pub) => {
        try {
          pub.track?.stop();
        } catch {}
      });
      targetRoom.removeAllListeners();
      targetRoom.disconnect();
    } catch (err) {
      console.error("Error disconnecting room:", err?.name ?? "unknown");
    }
  };

  const attachRemoteAudioTrack = (track, pub) => {
    if (!track || track.kind !== Track.Kind.Audio) return;
    if (!remoteAudioContainerRef.current) return;
    const sid = track.sid ?? pub?.trackSid;
    if (sid && attachedTrackSidsRef.current.has(sid)) return;
    if (sid) attachedTrackSidsRef.current.add(sid);
    const el = track.attach();
    el.setAttribute("playsinline", "true");
    el.autoplay = true;
    el.muted = false;
    el.volume = 1.0;
    remoteAudioContainerRef.current.appendChild(el);
    el.play().catch(() => {});
  };

  /* ── LiveKit room listeners ─────────────────────────────────────────── */
  const registerRoomListeners = (room) => {
    room.on(RoomEvent.Connected, () => {
      setCallStatus(CallStatus.ACTIVE);
    });

    room.on(RoomEvent.Disconnected, () => {
      callGenRef.current += 1;
      stopCamera();
      cleanupRoom();
      setCallStatus((current) =>
        current === CallStatus.FINISHED ? current : CallStatus.FINISHED
      );
      setIsSpeaking(false);
      if (remoteAudioContainerRef.current) remoteAudioContainerRef.current.innerHTML = "";
    });

    room.on(RoomEvent.ParticipantConnected, (_participant) => {
    });

    room.on(RoomEvent.ParticipantDisconnected, (_participant) => {
    });

    room.on(RoomEvent.TrackSubscribed, (track, pub, participant) => {
      if (track.kind !== Track.Kind.Audio) return;
      if (!isAgentParticipant(participant)) return;
      attachRemoteAudioTrack(track, pub);
    });

    room.on(RoomEvent.TrackUnsubscribed, (track, pub) => {
      if (track.kind !== Track.Kind.Audio) return;
      const sid = track.sid ?? pub?.trackSid;
      if (sid) attachedTrackSidsRef.current.delete(sid);
      track.detach().forEach((el) => el.remove());
    });

    const syncLocalMicMute = (pub, participant) => {
      if (!participant || participant.identity !== room.localParticipant?.identity) return;
      if (pub?.source && pub.source !== Track.Source.Microphone) return;
      setIsMuted(!room.localParticipant.isMicrophoneEnabled);
    };
    room.on(RoomEvent.TrackMuted, syncLocalMicMute);
    room.on(RoomEvent.TrackUnmuted, syncLocalMicMute);

    if (typeof room.registerTextStreamHandler === "function") {
      try {
        room.registerTextStreamHandler(TRANSCRIPTION_TOPIC, async (reader, participantInfo) => {
          try {
            if (roomRef.current !== room) return;
            const senderIdentity = participantInfo?.identity;
            if (!senderIdentity) return;
            const senderParticipant =
              senderIdentity === room.localParticipant?.identity
                ? room.localParticipant
                : room.getParticipantByIdentity?.(senderIdentity) ??
                  room.remoteParticipants?.get?.(senderIdentity);
            let role = inferRoleFromParticipant(room, senderParticipant);
            if (!role) return;

            const attrs = reader?.info?.attributes ?? {};
            const transcribedTrackId = attrs["lk.transcribed_track_id"];
            if (
              role === "assistant" &&
              typeof transcribedTrackId === "string" &&
              transcribedTrackId &&
              room.localParticipant?.trackPublications
            ) {
              for (const pub of room.localParticipant.trackPublications.values()) {
                if (pub.trackSid === transcribedTrackId) {
                  role = "user";
                  break;
                }
              }
            }

            if (
              typeof reader?.info?.size === "number" &&
              reader.info.size > MAX_TRANSCRIPT_STREAM_BYTES
            ) {
              return;
            }

            const encoder = new TextEncoder();
            let totalBytes = 0;
            let text = "";
            for await (const chunk of reader) {
              if (roomRef.current !== room) return;
              if (typeof chunk !== "string") continue;
              totalBytes += encoder.encode(chunk).byteLength;
              if (totalBytes > MAX_TRANSCRIPT_STREAM_BYTES) {
                break;
              }
              if (text.length < MAX_TRANSCRIPT_CHARS) {
                text = (text + chunk).slice(0, MAX_TRANSCRIPT_CHARS);
                if (role === "assistant") setLiveText(text);
              }
            }

            if (roomRef.current !== room) return;
            const finalAttr = attrs["lk.transcription_final"];
            const isFinal = finalAttr === "true" || finalAttr === undefined;
            const segId =
              typeof attrs["lk.segment_id"] === "string"
                ? attrs["lk.segment_id"]
                : typeof reader?.info?.id === "string"
                  ? reader.info.id
                  : null;

            if (role === "assistant") {
              if (!isFinal) {
                setLiveText(text);
              } else {
                if (segId && !trackSegmentId(segId)) return;
                setLiveText("");
                appendTranscriptMessage(role, text);
              }
            } else {
              if (!isFinal) return;
              if (segId && !trackSegmentId(segId)) return;
              appendTranscriptMessage(role, text);
            }
          } catch {
            // ignore aborted or malformed transcription stream
          }
        });
      } catch {
        // ignore if handler already registered
      }
    }

    room.on(RoomEvent.TrackPublished, (_pub, _participant) => {
    });

    room.on(RoomEvent.TranscriptionReceived, (segments, participant) => {
      const role = inferRoleFromParticipant(room, participant);
      if (!role) return;
      for (const segment of segments) {
        const text = String(segment?.text ?? "").slice(0, MAX_TRANSCRIPT_CHARS);
        if (role === "assistant") {
          if (!segment.final) {
            setLiveText(text);
          } else {
            if (typeof segment.id === "string" && !trackSegmentId(segment.id)) continue;
            setLiveText("");
            appendTranscriptMessage(role, text);
          }
        } else {
          if (!segment.final) continue;
          if (typeof segment.id === "string" && !trackSegmentId(segment.id)) continue;
          appendTranscriptMessage(role, text);
        }
      }
    });

    room.on(RoomEvent.ActiveSpeakersChanged, (speakers) => {
      setIsSpeaking(speakers.some((s) => isAgentParticipant(s)));
    });

    room.on(RoomEvent.DataReceived, (payload, participant) => {
      // Only trust packets emitted by the LiveKit agent participant
      if (!isAgentParticipant(participant)) return;
      if (!payload || payload.byteLength > MAX_DATA_PACKET_BYTES) return;
      try {
        const text = new TextDecoder().decode(payload);
        const parsed = JSON.parse(text);
        if (
          parsed?.type === "transcript" &&
          parsed.final !== false &&
          typeof parsed.content === "string" &&
          (parsed.role === "assistant" || parsed.role === "user")
        ) {
          const segId = parsed.id ?? parsed.segmentId;
          if (typeof segId === "string" && !trackSegmentId(`data:${segId}`)) return;
          appendTranscriptMessage(parsed.role, parsed.content);
        }
        if (parsed?.event === "session-ended") {
          callGenRef.current += 1;
          setCallStatus(CallStatus.FINISHED);
          stopCamera();
          cleanupRoom();
        }
      } catch {
        // ignore non-JSON
      }
    });

    room.on(RoomEvent.ConnectionStateChanged, (state) => {
      if (state === "disconnected") {
        setCallStatus((current) =>
          current === CallStatus.FINISHED ? current : CallStatus.FINISHED
        );
      }
    });
  };

  /* ── Room cleanup ───────────────────────────────────────────────────── */
  const cleanupRoom = () => {
    if (cleaningUpRef.current) return;
    cleaningUpRef.current = true;
    try {
      // 1. Tell server to immediately destroy the LiveKit room so the AI agent stops instantly
      const roomToClose = roomNameRef.current;
      if (roomToClose) {
        roomNameRef.current = null;
        requestEndRoom(roomToClose);
      }

      // 2. Cancel any pending camera start and release hardware camera
      cameraGenRef.current += 1;
      if (cameraStreamRef.current) {
        try {
          cameraStreamRef.current.getTracks().forEach((t) => t.stop());
        } catch {}
        cameraStreamRef.current = null;
      }
      if (videoRef.current) videoRef.current.srcObject = null;

      // 3. Stop local audio tracks and disconnect LiveKit session (null ref first to avoid re-entry)
      const activeRoom = roomRef.current;
      roomRef.current = null;
      teardownRoomInstance(activeRoom);

      attachedTrackSidsRef.current.clear();
      setIsSpeaking(false);
      setCameraOn(false);
      if (remoteAudioContainerRef.current) remoteAudioContainerRef.current.innerHTML = "";
    } finally {
      cleaningUpRef.current = false;
    }
  };

  useEffect(() => {
    const handleLeave = () => {
      cleanupRoom();
    };

    window.addEventListener("beforeunload", handleLeave);
    window.addEventListener("pagehide", handleLeave);
    window.addEventListener("popstate", handleLeave);

    return () => {
      window.removeEventListener("beforeunload", handleLeave);
      window.removeEventListener("pagehide", handleLeave);
      window.removeEventListener("popstate", handleLeave);
      cleanupRoom();
    };
  }, []);

  /* ── Feedback + navigation ──────────────────────────────────────────── */
  const handleGenerateFeedback = async (msgs) => {
    try {
      const result = await createVoiceFeedback({
        interviewId,
        transcript: msgs,
        feedbackId,
      });
      if (result?.success && result?.feedbackId) {
        router.push(`/interview/voice/${interviewId}/feedback`);
      } else {
        setReportError(result?.error || "We could not generate your feedback report.");
      }
    } catch {
      setReportError("We could not generate your feedback report. Please try again.");
    }
  };

  useEffect(() => {
    if (callStatus === CallStatus.FINISHED && !submittedRef.current) {
      submittedRef.current = true;
      if (type === "generate") {
        router.push("/interview/voice");
      } else {
        setReportError("");
        setIsGeneratingReport(true);
        handleGenerateFeedback(messages);
      }
    }
  }, [messages, callStatus, feedbackId, interviewId, router, type]);

  /* ── Call handlers ──────────────────────────────────────────────────── */
  const handleCall = async () => {
    if (startingRef.current || roomRef.current) return;
    startingRef.current = true;
    const callGen = ++callGenRef.current;
    let localRoom = null;
    let createdRoomName = null;
    try {
      setCallStatus(CallStatus.CONNECTING);
      setReportError("");
      setIsMuted(false);
      setLiveText("");
      processedSegmentIdsRef.current.clear();
      attachedTrackSidsRef.current.clear();
      submittedRef.current = false;
      setMessages([]);

      const tokenRequestBody =
        type === "interview"
          ? { type: "interview", interviewId }
          : { type: "generate" };

      const response = await fetch("/api/livekit/token", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify(tokenRequestBody),
      });

      const payload = await response.json();
      if (!response.ok || !payload?.success || !payload?.data) {
        if (callGenRef.current !== callGen) return;
        throw new Error(payload?.error ?? "Failed to initialize LiveKit session");
      }

      createdRoomName = payload.data.roomName;
      if (callGenRef.current !== callGen) {
        requestEndRoom(createdRoomName);
        return;
      }

      roomNameRef.current = createdRoomName;

      const room = new Room({ adaptiveStream: false, dynacast: false });
      localRoom = room;
      registerRoomListeners(room);
      roomRef.current = room;

      await room.connect(payload.data.url, payload.data.token);
      if (callGenRef.current !== callGen) {
        if (roomRef.current === room) roomRef.current = null;
        if (roomNameRef.current === createdRoomName) {
          roomNameRef.current = null;
          requestEndRoom(createdRoomName);
        }
        teardownRoomInstance(room);
        return;
      }

      await room.localParticipant.setMicrophoneEnabled(true);
      if (callGenRef.current !== callGen) {
        if (roomRef.current === room) roomRef.current = null;
        if (roomNameRef.current === createdRoomName) {
          roomNameRef.current = null;
          requestEndRoom(createdRoomName);
        }
        teardownRoomInstance(room);
        return;
      }
      setIsMuted(!room.localParticipant.isMicrophoneEnabled);

      // Attach any audio tracks already in the room (agent may have joined before us)
      for (const participant of room.remoteParticipants.values()) {
        if (!isAgentParticipant(participant)) continue;
        for (const pub of participant.trackPublications.values()) {
          if (pub.track && pub.track.kind === Track.Kind.Audio) {
            attachRemoteAudioTrack(pub.track, pub);
          }
        }
      }
    } catch (error) {
      if (callGenRef.current !== callGen) {
        if (localRoom) {
          if (roomRef.current === localRoom) roomRef.current = null;
          teardownRoomInstance(localRoom);
        }
        if (createdRoomName && roomNameRef.current === createdRoomName) {
          roomNameRef.current = null;
          requestEndRoom(createdRoomName);
        }
        return;
      }
      console.error("Error starting LiveKit call", error?.name ?? "unknown");
      cleanupRoom();
      setCallStatus(CallStatus.INACTIVE);
    } finally {
      startingRef.current = false;
    }
  };

  const handleDisconnect = async () => {
    callGenRef.current += 1;
    setCallStatus(CallStatus.FINISHED);
    stopCamera();
    cleanupRoom();
  };

  const toggleMute = async () => {
    const room = roomRef.current;
    if (!room || muteInFlightRef.current) return;
    muteInFlightRef.current = true;
    try {
      const nextEnabled = !room.localParticipant.isMicrophoneEnabled;
      await room.localParticipant.setMicrophoneEnabled(nextEnabled);
      if (roomRef.current === room) {
        setIsMuted(!room.localParticipant.isMicrophoneEnabled);
      }
    } catch {
      if (roomRef.current === room) {
        setIsMuted(!room.localParticipant.isMicrophoneEnabled);
      }
    } finally {
      muteInFlightRef.current = false;
    }
  };

  /* ── Derived state ──────────────────────────────────────────────────── */
  const isActive     = callStatus === CallStatus.ACTIVE;
  const isConnecting = callStatus === CallStatus.CONNECTING;

  // Last completed AI sentence (for when liveText is empty between turns)
  const lastAIMessage = [...messages].reverse().find((m) => m.role === "assistant")?.content;
  // Left panel text: prefer streaming liveText, fall back to last completed AI message
  const displayText   = liveText || lastAIMessage;

  const aiStatus = isActive
    ? isSpeaking ? "Speaking…" : "Listening…"
    : isConnecting ? "Connecting…" : "Ready";

  /* ── Render ─────────────────────────────────────────────────────────────── */

  /* ── Report generation loading / error screen ──────────────────────────── */
  if (isGeneratingReport) {
    if (reportError) {
      return (
        <div className="flex items-center justify-center min-h-[420px] w-full px-4">
          <div className="w-full max-w-md rounded-xl border border-white/15 bg-white/[0.03] p-8 sm:p-10 text-center space-y-5 shadow-2xl">
            <h2 className="text-xl font-bold text-white">Report generation failed</h2>
            <p className="text-sm text-muted-foreground">{reportError}</p>
            <button
              type="button"
              onClick={() => router.push("/interview/voice")}
              className="inline-flex items-center justify-center px-6 py-2.5 text-sm font-medium text-black bg-white hover:bg-white/90 rounded-md transition-colors cursor-pointer"
            >
              Back to Voice Interviews
            </button>
          </div>
        </div>
      );
    }

    const steps = [
      "Transcribing your interview",
      "Evaluating your responses",
      "Writing category feedback",
      "Finalising your report",
    ];

    const currentStepLabel = steps[Math.min(reportStep, steps.length - 1)];

    return (
      <div className="flex items-center justify-center min-h-[500px] w-full px-4">
        <div className="w-full max-w-md rounded-xl border border-white/15 bg-white/[0.03] p-8 sm:p-12 text-center space-y-6 shadow-2xl">
          {/* Glowing white orb spinner */}
          <div className="relative w-28 h-28 mx-auto">
            <div className="absolute inset-0 bg-white/15 rounded-full animate-ping scale-150 opacity-30" />
            <div className="absolute inset-2 bg-white/10 rounded-full animate-pulse" />
            <div className="relative w-28 h-28 bg-white rounded-full flex items-center justify-center shadow-2xl shadow-white/15">
              <Loader2 className="w-10 h-10 text-black animate-spin" />
            </div>
          </div>

          {/* Heading & active step */}
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-white mb-2">
              Analyzing your interview
            </h2>
            <p className="text-sm text-muted-foreground min-h-[20px] transition-all duration-500">
              {currentStepLabel}…
            </p>
          </div>

          {/* Progress dots / pills */}
          <div className="flex items-center justify-center gap-1.5">
            {steps.map((_, i) => (
              <div
                key={i}
                className={cn(
                  "h-1 rounded-full transition-all duration-500",
                  i === reportStep ? "w-8 bg-white shadow-sm shadow-white/40" : "w-1.5 bg-white/15"
                )}
              />
            ))}
          </div>

          <p className="text-xs text-muted-foreground">
            Usually takes 15–30 seconds
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 w-full">

      {/* ── Two-panel grid ─────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

        {/* LEFT - AI panel: avatar before call, live transcript during call */}
        <div className={cn(
          "relative flex flex-col items-center justify-center gap-4 p-5 sm:p-10 min-h-[220px] sm:min-h-[420px] rounded-3xl border transition-all duration-500 overflow-hidden",
          "bg-white/[0.03]",
          isSpeaking
            ? "border-white/45 shadow-[0_0_40px_rgba(255,255,255,0.12)]"
            : "border-white/10"
        )}>
          {/* Ambient glow */}
          <div className={cn(
            "absolute inset-0 rounded-3xl transition-opacity duration-700 pointer-events-none",
            "bg-radial-gradient from-white/[0.06] to-transparent",
            isSpeaking ? "opacity-100" : "opacity-0"
          )} />

          {/* Speaking ring */}
          {isSpeaking && (
            <span className="absolute inline-flex size-[100px] sm:size-[168px] rounded-full border-2 border-white/30 animate-ping opacity-60 pointer-events-none" />
          )}

          {/* Content area */}
          {!isActive ? (
            /* Before call - minimalist monochrome voice orb */
            <VoiceOrb connecting={isConnecting} />
          ) : (
            /* During call - compact reactive orb + latest AI message */
            <div className="z-10 flex flex-col items-center gap-4 w-full px-2 text-center">
              <VoiceOrb compact speaking={isSpeaking} />
              {displayText ? (
                <p className="text-white text-sm sm:text-base leading-relaxed font-medium">
                  {displayText}
                </p>
              ) : (
                <p className="text-muted-foreground text-sm italic">
                  Waiting for first question…
                </p>
              )}
            </div>
          )}

          {/* Name + status */}
          <div className="text-center z-10">
            <h3 className="text-base sm:text-lg font-bold text-white">AI Interviewer</h3>
            <div className="flex items-center justify-center gap-1.5 mt-1.5">
              {isActive ? (
                <>
                  <span className={cn(
                    "w-1.5 h-1.5 rounded-full",
                    isSpeaking ? "bg-white animate-bounce" : "bg-green-400"
                  )} />
                  <span className="text-sm text-muted-foreground">{aiStatus}</span>
                </>
              ) : isConnecting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 text-white animate-spin" />
                  <span className="text-sm text-muted-foreground">Connecting…</span>
                </>
              ) : (
                <>
                  <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Ready</span>
                </>
              )}
            </div>
          </div>

          {/* Border pulse when speaking */}
          {isSpeaking && (
            <div className="absolute inset-0 rounded-3xl border-2 border-white/35 animate-pulse pointer-events-none" />
          )}
        </div>

        {/* RIGHT - User panel: live webcam or avatar fallback */}
        <div className="relative flex flex-col items-center justify-center gap-4 p-5 sm:p-10 min-h-[220px] sm:min-h-[420px] rounded-3xl border border-white/10 bg-white/[0.03] overflow-hidden">

          {cameraOn ? (
            /* ── Live webcam ── */
            <>
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                className="absolute inset-0 w-full h-full object-cover rounded-3xl"
              />
              {/* Name + mic status overlay at the bottom */}
              <div className="absolute bottom-0 left-0 right-0 px-5 py-4 bg-gradient-to-t from-black/70 to-transparent rounded-b-3xl flex items-center justify-between z-10">
                <h3 className="text-sm font-bold text-white">{userName}</h3>
                <div className="flex items-center gap-1.5">
                  {isMuted ? (
                    <>
                      <MicOff className="h-3.5 w-3.5 text-red-400" />
                      <span className="text-xs text-red-400">Muted</span>
                    </>
                  ) : (
                    <>
                      <span className={cn(
                        "w-1.5 h-1.5 rounded-full",
                        isActive ? "bg-green-400 animate-pulse" : "bg-muted-foreground"
                      )} />
                      <span className="text-xs text-muted-foreground">
                        {isActive ? "Mic on" : "Waiting"}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </>
          ) : (
            /* ── Fallback: avatar ── */
            <>
              {/* Subtle ambient */}
              <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-white/[0.03] to-transparent pointer-events-none" />

              <div className="relative size-24 sm:size-32 rounded-full ring-4 ring-white/10 overflow-hidden shadow-xl">
                {userImageUrl ? (
                  <Image
                    src={userImageUrl}
                    alt={userName}
                    fill
                    className="object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/30 to-primary/10 text-white text-4xl font-bold">
                    {userName?.charAt(0)?.toUpperCase() ?? "U"}
                  </div>
                )}
              </div>

              <div className="text-center z-10">
                <h3 className="text-base sm:text-lg font-bold text-white">{userName}</h3>
                <div className="flex items-center justify-center gap-1.5 mt-1.5">
                  {isMuted ? (
                    <>
                      <MicOff className="h-3.5 w-3.5 text-red-400" />
                      <span className="text-sm text-red-400">Muted</span>
                    </>
                  ) : (
                    <>
                      <span className={cn(
                        "w-1.5 h-1.5 rounded-full",
                        isActive ? "bg-green-400 animate-pulse" : "bg-muted-foreground"
                      )} />
                      <span className="text-sm text-muted-foreground">
                        {isActive ? "Mic on" : "Waiting"}
                      </span>
                    </>
                  )}
                </div>
                <div className="flex items-center justify-center gap-1 mt-1.5">
                  <VideoOff className="h-3 w-3 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">Camera off</span>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* ── Controls ───────────────────────────────────────────────────── */}
      <div className="flex items-center justify-center gap-4">
        {/* Mute - only when active */}
        {isActive && (
          <button
            onClick={toggleMute}
            className={cn(
              "h-12 w-12 rounded-md border flex items-center justify-center transition-all duration-200 cursor-pointer",
              isMuted
                ? "bg-red-500/15 border-red-500/40 text-red-400 hover:bg-red-500/25"
                : "bg-white/5 border-white/15 text-white hover:bg-white/10"
            )}
            title={isMuted ? "Unmute" : "Mute"}
          >
            {isMuted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
          </button>
        )}

        {/* Camera toggle */}
        <button
          type="button"
          onClick={toggleCamera}
          className={cn(
            "h-12 w-12 rounded-md border flex items-center justify-center transition-all duration-200 cursor-pointer",
            cameraOn
              ? "bg-white/5 border-white/15 text-white hover:bg-white/10"
              : "bg-white/[0.03] border-white/10 text-muted-foreground hover:text-white hover:bg-white/10"
          )}
          title={cameraOn ? "Turn camera off" : "Turn camera on"}
        >
          {cameraOn ? <Video className="h-5 w-5" /> : <VideoOff className="h-5 w-5" />}
        </button>

        {/* Start / End call */}
        {callStatus !== CallStatus.ACTIVE ? (
          <button
            onClick={handleCall}
            disabled={isConnecting}
            className="relative inline-flex items-center justify-center gap-2 px-10 py-3.5 font-bold text-sm text-black bg-white hover:bg-white/90 active:bg-white/80 rounded-md shadow-sm transition-all duration-200 min-w-40 disabled:opacity-60 cursor-pointer"
          >
            {isConnecting && (
              <span className="absolute animate-ping rounded-md inset-0 bg-white/40 opacity-30" />
            )}
            {isConnecting
              ? <><Loader2 className="h-4 w-4 animate-spin" /> Connecting…</>
              : <><Phone className="h-4 w-4" /> Start Call</>
            }
          </button>
        ) : (
          <button
            onClick={handleDisconnect}
            className="inline-flex items-center justify-center gap-2 px-10 py-3.5 font-bold text-sm text-white bg-red-600 hover:bg-red-700 active:bg-red-800 rounded-md shadow-lg shadow-red-500/20 transition-all duration-200 min-w-40 cursor-pointer"
          >
            <PhoneOff className="h-4 w-4" />
            End Call
          </button>
        )}
      </div>

      {/* Hidden audio output for AI voice - use sr-only not hidden, display:none can suppress audio */}
      <div
        ref={remoteAudioContainerRef}
        aria-hidden="true"
        style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", opacity: 0, pointerEvents: "none" }}
      />
    </div>
  );
};

export default Agent;
