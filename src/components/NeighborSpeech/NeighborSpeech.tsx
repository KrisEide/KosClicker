import {
  firstNeighborConversation,
  repeatNeighborConversations,
} from "../../data/neighborConversations";
import "./NeighborSpeech.css";

const MAX_SPEECH_DURATION_SECONDS = 12;

type NeighborSpeechProps = {
  visitNumber: number;
  durationSeconds: number;
  timeRemaining: number;
};

export function NeighborSpeech({
  visitNumber,
  durationSeconds,
  timeRemaining,
}: NeighborSpeechProps) {
  const elapsedSeconds = durationSeconds - timeRemaining;
  const followUpStart = Math.floor(durationSeconds / 2);
  const speechDuration = Math.min(MAX_SPEECH_DURATION_SECONDS, followUpStart - 1);
  const isFollowUp = elapsedSeconds >= followUpStart;
  const lineElapsed = elapsedSeconds - (isFollowUp ? followUpStart : 0);

  if (timeRemaining <= 0 || lineElapsed >= speechDuration) return null;

  const conversation =
    visitNumber === 1
      ? firstNeighborConversation
      : repeatNeighborConversations[
          (visitNumber - 2) % repeatNeighborConversations.length
        ];

  return (
    <p
      className="neighbor-speech"
      style={{ animationDuration: `${speechDuration}s` }}
    >
      {isFollowUp ? conversation.followUp : conversation.opening}
    </p>
  );
}
