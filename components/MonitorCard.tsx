import { Badge, Button, Card, Group, Paper, Progress, Text, Title } from "@mantine/core";
import { IconFileText, IconRefresh, IconTrash } from "@tabler/icons-react";
import { useRouter } from "next/router";
import { useState } from "react";
import { formatDate, formatTime } from "@/lib/client";
import { MAX_MS, type Monitor } from "@/lib/types";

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

  // uptime = how many checks were not DOWN
  const working = monitor.checks.filter((check) => check.status !== "DOWN");
  const uptime = Math.round((working.length / monitor.checks.length) * 100);

  async function openReport() {
    setOpening(true);
    await router.push(`/report/${last.id}`);
    setOpening(false);
  }

  return (
    <Card withBorder>
      <Title order={4} lineClamp={1}>{monitor.name}</Title>
      <Badge color={color} my="xs">{last.status}</Badge>
      <Text size="sm" h={65} lineClamp={3}>{last.report.summary || MESSAGES[last.status]}</Text>

      <Text fw={700} mt="sm">Score: {last.score}/100</Text>
      <Progress value={last.score} color={color} mb="sm" />

      <Paper bg="grape.0" p="xs" mb="sm">
        <Text size="sm" c={uptime >= 90 ? "green.9" : "red.9"}>Uptime: <b>{uptime}%</b></Text>
        {last.status === "DOWN" && <Text size="sm" c="red.9">Speed: <b>not measured</b></Text>}
        {last.status !== "DOWN" && <Text size="sm" c={last.totalMs <= MAX_MS ? "green.9" : "red.9"}>Speed: <b>{formatTime(last.totalMs)}</b></Text>}
        <Text size="sm">Total checks: <b>{monitor.checks.length}</b></Text>
        <Text size="sm">Last checked: <b>{formatDate(last.createdAt)}</b></Text>
      </Paper>

      <Button loading={opening} disabled={disabled} leftSection={<IconFileText size={16} />} onClick={openReport}>AI report</Button>
      <Group grow mt="xs">
        <Button variant="default" size="xs" loading={loading} leftSection={<IconRefresh size={14} />} onClick={onCheck}>Check again</Button>
        <Button variant="outline" color="red" size="xs" leftSection={<IconTrash size={14} />} onClick={onDelete}>Delete</Button>
      </Group>
    </Card>
  );
}
