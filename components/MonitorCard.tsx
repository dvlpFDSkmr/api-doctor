import { Sparkline } from "@mantine/charts";
import { ActionIcon, Badge, Button, Card, Group, Text } from "@mantine/core";
import { IconRefresh, IconReportMedical, IconTrash } from "@tabler/icons-react";
import Link from "next/link";
import type { Monitor } from "@/lib/types";
import ScoreRing from "./ScoreRing";

export const COLORS = { UP: "green", SLOW: "orange", DOWN: "red" };

interface Props {
  monitor: Monitor;
  busy: boolean;
  onCheck: () => void;
  onDelete: () => void;
}

export default function MonitorCard({ monitor, busy, onCheck, onDelete }: Props) {
  const { name, checks } = monitor;
  const last = checks[0]; // the newest one
  const times = checks.map((check) => check.totalMs).reverse(); // old to new
  const working = checks.filter((check) => check.status !== "DOWN");
  const uptime = Math.round((working.length / checks.length) * 100);

  return (
    <Card withBorder padding="lg">
      <Group wrap="nowrap" justify="space-between">
        <div style={{ minWidth: 0 }}>
          <Text fw={700} fz="lg" truncate>
            {name}
          </Text>
          <Badge color={COLORS[last.status]} variant="light">
            {last.status}
          </Badge>
        </div>
        <ScoreRing score={last.score} />
      </Group>

      <Text size="sm" lineClamp={2} my="sm" h={42}>
        {last.report.summary}
      </Text>
      <Sparkline data={times} h={45} color={COLORS[last.status]} curveType="monotone" />
      <Text size="sm" c="dimmed" mt={4} mb="md">
        Last visit: {last.totalMs} ms. Up in {uptime}% of the last {checks.length} checks.
      </Text>
      <Group gap="xs">
        <Button component={Link} href={`/report/${last.id}`} leftSection={<IconReportMedical size={18} />} flex={1}>
          AI report
        </Button>
        <Button variant="default" loading={busy} onClick={onCheck} leftSection={<IconRefresh size={18} />}>
          Check again
        </Button>
        <ActionIcon variant="light" color="red" size={36} onClick={onDelete} aria-label={`Delete ${name}`}>
          <IconTrash size={18} />
        </ActionIcon>
      </Group>
    </Card>
  );
}
