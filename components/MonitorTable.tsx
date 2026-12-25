import { Sparkline } from "@mantine/charts";
import { ActionIcon, Badge, Button, Group, Table, Text } from "@mantine/core";
import { IconFileText, IconRefresh, IconTrash } from "@tabler/icons-react";
import Link from "next/link";
import type { Monitor } from "@/lib/types";

export const COLORS = { UP: "green", SLOW: "orange", DOWN: "red" };

interface Props {
  monitors: Monitor[];
  checkingId: number;
  onCheck: (monitor: Monitor) => void;
  onDelete: (monitor: Monitor) => void;
}

// How many of the last checks were not DOWN, in percent
function getUptime(monitor: Monitor) {
  const working = monitor.checks.filter((check) => check.status !== "DOWN");
  return Math.round((working.length / monitor.checks.length) * 100);
}

export default function MonitorTable({ monitors, checkingId, onCheck, onDelete }: Props) {
  return (
    <Table withTableBorder>
      <Table.Thead>
        <Table.Tr>
          <Table.Th>Website</Table.Th>
          <Table.Th>Status</Table.Th>
          <Table.Th>Score</Table.Th>
          <Table.Th>Uptime</Table.Th>
          <Table.Th>Time</Table.Th>
          <Table.Th>Actions</Table.Th>
        </Table.Tr>
      </Table.Thead>
      <Table.Tbody>
        {monitors.map((monitor) => {
          const last = monitor.checks[0]; // newest check
          const times = monitor.checks.map((check) => check.totalMs).reverse();

          return (
            <Table.Tr key={monitor.id}>
              <Table.Td>
                <Text fw={600}>{monitor.name}</Text>
                <Text size="sm" c="dimmed">
                  {last.report.summary}
                </Text>
              </Table.Td>
              <Table.Td>
                <Badge color={COLORS[last.status]}>{last.status}</Badge>
              </Table.Td>
              <Table.Td>{last.score}/100</Table.Td>
              <Table.Td>{getUptime(monitor)}%</Table.Td>
              <Table.Td>
                {last.totalMs} ms
                <Sparkline data={times} w={80} h={25} />
              </Table.Td>
              <Table.Td>
                <Group gap="xs" wrap="nowrap">
                  <Button
                    size="xs"
                    component={Link}
                    href={`/report/${last.id}`}
                    leftSection={<IconFileText size={16} />}>
                    AI report
                  </Button>
                  <ActionIcon
                    variant="outline"
                    title="Check again"
                    loading={checkingId === monitor.id}
                    onClick={() => onCheck(monitor)}>
                    <IconRefresh size={16} />
                  </ActionIcon>
                  <ActionIcon variant="outline" color="red" title="Delete" onClick={() => onDelete(monitor)}>
                    <IconTrash size={16} />
                  </ActionIcon>
                </Group>
              </Table.Td>
            </Table.Tr>
          );
        })}
      </Table.Tbody>
    </Table>
  );
}
