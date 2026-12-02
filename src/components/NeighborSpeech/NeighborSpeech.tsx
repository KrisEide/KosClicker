import type { ReactNode } from "react";
import {
  firstNeighborConversation,
  repeatNeighborConversations,
} from "../../data/neighborConversations";
import "./NeighborSpeech.css";

type NeighborSpeechProps = {
  visitNumber: number;
  durationSeconds: number;
  timeRemaining: number;
};

export function NeighborSpeechBubble({
  children,
  isEnding,
}: {
  children: ReactNode;
  isEnding: boolean;
}) {
  return (
    <p className={`neighbor-speech${isEnding ? " neighbor-speech--ending" : ""}`}>
      {children}
    </p>
  );
}

export function NeighborSpeech({
  visitNumber,
  durationSeconds,
  timeRemaining,
}: NeighborSpeechProps) {
  if (timeRemaining <= 0) return null;

  const elapsedSeconds = durationSeconds - timeRemaining;
  const followUpStart = Math.floor(durationSeconds / 2);
  const isFollowUp = elapsedSeconds >= followUpStart;
  const lineTimeRemaining = isFollowUp
    ? timeRemaining
    : followUpStart - elapsedSeconds;

  const conversation =
    visitNumber === 1
      ? firstNeighborConversation
      : repeatNeighborConversations[
          (visitNumber - 2) % repeatNeighborConversations.length
        ];

  return (
    <NeighborSpeechBubble
      key={isFollowUp ? "follow-up" : "opening"}
      isEnding={lineTimeRemaining <= 1}
    >
      {isFollowUp ? conversation.followUp : conversation.opening}
    </NeighborSpeechBubble>
  );
}
