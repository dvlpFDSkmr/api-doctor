import { Sparkline } from "@mantine/charts";
import { Badge, Button, Card, Group, Progress, Text, Title } from "@mantine/core";
import { IconFileText, IconRefresh, IconTrash } from "@tabler/icons-react";
import { useRouter } from "next/router";
import { useState } from "react";
import type { Monitor } from "@/lib/types";

export const COLORS = { UP: "green", SLOW: "orange", DOWN: "red" };

// shown until the AI has written a report
const MESSAGES = { UP: "The website works and is fast.", SLOW: "The website works, but it is slow.", DOWN: "The website does not work right now." };

interface Props {
  monitor: Monitor;
  loading: boolean;
  writing: boolean;
  onCheck: () => void;
  onDelete: () => void;
}

export default function MonitorCard({ monitor, loading, writing, onCheck, onDelete }: Props) {
  const router = useRouter();
  const [opening, setOpening] = useState(false);
  const last = monitor.checks[0]; // newest check
  const color = COLORS[last.status];
  const isWriting = writing && !last.report.summary; // the AI is not ready yet

  // old to new, for the chart
  const times = monitor.checks.map((check) => check.totalMs).reverse();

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
      <Text size="sm">Uptime: {uptime}%</Text>
      <Text size="sm">Time: {last.totalMs} ms</Text>
      <Sparkline data={times} h={40} color="grape" my="sm" />

      <Button loading={opening || isWriting} leftSection={<IconFileText size={16} />} onClick={openReport}>AI report</Button>
      <Group grow mt="xs">
        <Button variant="default" size="xs" loading={loading} leftSection={<IconRefresh size={14} />} onClick={onCheck}>Check again</Button>
        <Button variant="outline" color="red" size="xs" leftSection={<IconTrash size={14} />} onClick={onDelete}>Delete</Button>
      </Group>
    </Card>
  );
}
