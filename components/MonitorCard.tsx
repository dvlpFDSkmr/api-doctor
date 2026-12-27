import { Badge, Button, Card, Group, Paper, Progress, Text, Title } from "@mantine/core";
import { useRouter } from "next/router";
import { useState } from "react";
import { formatDate, formatTime } from "@/lib/client";
import type { Monitor } from "@/lib/types";

export const COLORS = { UP: "green", SLOW: "orange", DOWN: "red" };

// shown until the AI report was opened once
const MESSAGES = { UP: "The website opens and is fast.", SLOW: "The website opens, but it is slow.", DOWN: "The website does not open right now." };

interface Props {
  monitor: Monitor;
  loading: boolean;
  disabled: boolean;
  onCheck: () => void;
  onDelete: () => void;
}

export default function MonitorCard({ monitor, loading, disabled, onCheck, onDelete }: Props) {
  const router = useRouter();
  const [opening, setOpening] = useState(false);
  const last = monitor.checks[0]; // newest check
  const color = COLORS[last.status];
  const speed = last.status === "DOWN" ? "not measured" : formatTime(last.totalMs);

  // uptime = how many checks were not DOWN
  const working = monitor.checks.filter((check) => check.status !== "DOWN");
  const uptime = Math.round((working.length / monitor.checks.length) * 100);

  async function openReport() {
    setOpening(true);
    await router.push(`/report/${last.id}`);
    setOpening(false);
  }

  return (
    <Card withBorder bg="grape.0">
      <Title order={4} lineClamp={1}>{monitor.name}</Title>
      <Badge radius="sm" color={color} my="xs">{last.status}</Badge>
      <Text size="sm" h={65} lineClamp={3}>{last.report.summary || MESSAGES[last.status]}</Text>

      <Text fw={700}>Score: {last.score}/100</Text>
      <Progress value={last.score} color={color} />

      <Paper bg="white" p="xs" my="sm">
        <Text size="sm" c={uptime >= 90 ? "green" : "red"}>Uptime: {uptime}%</Text>
        <Text size="sm" c={last.status === "UP" ? "green" : "red"}>Speed: {speed}</Text>
        <Text size="sm">Total checks: {monitor.checks.length}</Text>
        <Text size="sm">Last checked: {formatDate(last.createdAt)}</Text>
      </Paper>

      <Button onClick={openReport} loading={opening} disabled={disabled}>AI report</Button>
      <Group grow mt="xs">
        <Button size="xs" variant="default" onClick={onCheck} loading={loading}>Check again</Button>
        <Button size="xs" variant="outline" color="red" onClick={onDelete}>Delete</Button>
      </Group>
    </Card>
  );
}
