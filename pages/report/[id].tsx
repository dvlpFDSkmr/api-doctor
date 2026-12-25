import { BarChart } from "@mantine/charts";
import { Badge, Button, Container, Group, List, Paper, SimpleGrid, Text, Title } from "@mantine/core";
import { IconArrowLeft, IconDownload } from "@tabler/icons-react";
import type { GetServerSideProps } from "next";
import Link from "next/link";
import { COLORS } from "@/components/MonitorCard";
import ScoreRing from "@/components/ScoreRing";
import { getUserFromCookies } from "@/lib/auth";
import { formatDate } from "@/lib/client";
import { prisma } from "@/lib/prisma";
import type { Check, Monitor } from "@/lib/types";

export const getServerSideProps: GetServerSideProps = async ({ req, params }) => {
  const user = await getUserFromCookies(req);
  if (!user) return { redirect: { destination: "/login", permanent: false } };

  const check = await prisma.check.findFirst({
    where: { id: Number(params?.id) || 0, monitor: { userId: user.id } }, // only my own report
    include: { monitor: { include: { checks: { orderBy: { id: "desc" }, take: 20 } } } },
  });
  if (!check) return { notFound: true };
  return { props: { check: JSON.parse(JSON.stringify(check)) } };
};

export default function ReportPage({ check }: { check: Check & { monitor: Monitor } }) {
  const { monitor, report } = check;
  const bars = monitor.checks.map((old) => ({ time: formatDate(old.createdAt), Milliseconds: old.totalMs })).reverse();

  // Name, value, and: is it good?
  const facts: [string, string, boolean][] = [
    ["Status code", String(check.statusCode ?? "No answer"), check.status !== "DOWN"],
    ["Time", `${check.totalMs} ms`, check.totalMs <= 1000],
    ["Size", `${check.sizeKb} KB`, check.sizeKb <= 2000],
    ["HTTPS", check.https ? "Yes" : "No", check.https],
    ["Compression", check.compressed ? "On" : "Off", check.compressed],
    ["Security headers", check.safeHeaders ? "Yes" : "Missing", check.safeHeaders],
  ];

  return (
    <Container size={820} bg="white" p="xl" my="lg">
      <Group className="no-print" justify="space-between" mb="lg">
        <Button variant="default" component={Link} href="/" leftSection={<IconArrowLeft size={18} />}>
          Back
        </Button>
        <Button onClick={() => window.print()} leftSection={<IconDownload size={18} />}>
          Save as PDF
        </Button>
      </Group>

      <Group>
        <Title order={2}>{monitor.name}</Title>
        <Badge size="lg" variant="light" color={COLORS[check.status]}>
          {check.status}
        </Badge>
      </Group>
      <Text c="dimmed">
        {monitor.url}, checked {formatDate(check.createdAt)}
      </Text>

      <Paper withBorder p="md" my="lg" bg="indigo.0">
        <Group wrap="nowrap">
          <ScoreRing score={check.score} size={120} />
          <Text fz="lg" fw={700}>
            {report.summary}
          </Text>
        </Group>
      </Paper>
      <Text>{report.details}</Text>

      <Title order={3} mt="lg" mb="xs">
        Probable causes
      </Title>
      <List>
        {report.causes.map((cause) => (
          <List.Item key={cause}>{cause}</List.Item>
        ))}
      </List>

      <Title order={3} mt="lg" mb="xs">
        What to fix first
      </Title>
      <List type="ordered" spacing="xs">
        {report.fixes.map(({ title, how }) => (
          <List.Item key={title}>
            <b>{title}.</b> {how}
          </List.Item>
        ))}
      </List>

      <Title order={3} mt="lg" mb="xs">
        What we measured
      </Title>
      <SimpleGrid cols={3} spacing="sm">
        {facts.map(([label, value, isGood]) => (
          <Paper key={label} withBorder p="sm">
            <Text size="sm" c="dimmed">
              {label}
            </Text>
            <Text fw={700} c={isGood ? "green.9" : "red.8"}>
              {value}
            </Text>
          </Paper>
        ))}
      </SimpleGrid>

      <div className="no-print">
        <Title order={3} mt="lg" mb="xs">
          Time of the last {bars.length} checks
        </Title>
        <BarChart
          h={150}
          data={bars}
          dataKey="time"
          withXAxis={false}
          series={[{ name: "Milliseconds", color: "indigo.5" }]}
        />
      </div>

      <Text size="sm" c="dimmed" mt="lg">
        {report.byAi
          ? "The texts were written by an AI. The numbers and the score come from a real check."
          : "The AI was not available, so this is standard advice."}
      </Text>
    </Container>
  );
}
