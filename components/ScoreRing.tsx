import { RingProgress, Text } from "@mantine/core";

const colorOf = (score: number) => (score >= 80 ? "green" : score >= 50 ? "orange" : "red");

export default function ScoreRing({ score, size = 90 }: { score: number; size?: number }) {
  return (
    <RingProgress
      size={size}
      thickness={size / 11}
      roundCaps
      sections={[{ value: score, color: colorOf(score) }]}
      label={
        <Text ta="center" fw={700} fz={size / 4}>
          {score}
        </Text>
      }
    />
  );
}
