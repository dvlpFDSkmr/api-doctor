import { Alert, Button, Container, Divider, Group, Paper, SimpleGrid, Text, TextInput, Title } from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { IconLogout, IconSearch, IconSparkles, IconWorld } from "@tabler/icons-react";
import type { GetServerSideProps } from "next";
import { useRouter } from "next/router";
import { useState, type FormEvent } from "react";
import MonitorTable from "@/components/MonitorTable";
import { getUserFromCookies } from "@/lib/auth";
import { send } from "@/lib/client";
import { prisma } from "@/lib/prisma";
import type { Monitor } from "@/lib/types";

// runs on the server before the page opens
export const getServerSideProps: GetServerSideProps = async ({ req }) => {
  const user = await getUserFromCookies(req);
  if (!user) return { redirect: { destination: "/login", permanent: false } };

  const monitors = await prisma.monitor.findMany({
    where: { userId: user.id, checks: { some: {} } },
    include: { checks: { orderBy: { id: "desc" }, take: 20 } },
    orderBy: { id: "desc" },
  });
  return { props: { name: user.name, monitors: JSON.parse(JSON.stringify(monitors)) } };
};

interface Props {
  name: string;
  monitors: Monitor[];
}

export default function HomePage({ name, monitors }: Props) {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [advice, setAdvice] = useState("Ask the AI which website you should fix first.");
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [checkingId, setCheckingId] = useState(0); // which website is being checked

  function showError(error: unknown) {
    notifications.show({ color: "red", message: (error as Error).message });
  }

  async function handleDiagnose(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    try {
      await send("POST", "/api/monitors", { url });
      setUrl("");
      await router.replace("/"); // reload the data
    } catch (error) {
      showError(error);
    }
    setLoading(false);
  }

  async function handleAskAi() {
    setAiLoading(true);
    try {
      const data = await send("POST", "/api/summary");
      setAdvice(data.summary);
    } catch (error) {
      showError(error);
    }
    setAiLoading(false);
  }

  async function handleCheckAgain(monitor: Monitor) {
    setCheckingId(monitor.id);
    try {
      await send("POST", "/api/monitors", { url: monitor.url });
      await router.replace("/");
    } catch (error) {
      showError(error);
    }
    setCheckingId(0);
  }

  async function handleDelete(monitor: Monitor) {
    try {
      await send("DELETE", `/api/monitors/${monitor.id}`);
      await router.replace("/");
    } catch (error) {
      showError(error);
    }
  }

  async function handleLogout() {
    await send("POST", "/api/auth/logout");
    router.push("/login");
  }

  // count the stats
  let down = 0;
  let totalScore = 0;
  let totalTime = 0;
  for (const monitor of monitors) {
    const lastCheck = monitor.checks[0];
    if (lastCheck.status === "DOWN") down++;
    totalScore += lastCheck.score;
    totalTime += lastCheck.totalMs;
  }
  const averageScore = Math.round(totalScore / monitors.length);
  const averageTime = Math.round(totalTime / monitors.length);

  return (
    <Container size="xl" py="lg">
      <Group justify="space-between">
        <Title order={2}>API Doctor</Title>
        <Group>
          <Text>Hello, {name}</Text>
          <Button variant="outline" size="xs" leftSection={<IconLogout size={16} />} onClick={handleLogout}>Logout</Button>
        </Group>
      </Group>
      <Divider my="md" />

      <form onSubmit={handleDiagnose}>
        <Group align="end">
          <TextInput
            flex={1}
            label="Website"
            placeholder="example.com"
            leftSection={<IconWorld size={16} />}
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            required
          />
          <Button type="submit" loading={loading} leftSection={<IconSearch size={16} />}>Diagnose</Button>
        </Group>
      </form>

      {monitors.length === 0 && <Text mt="xl">No websites yet. Add your first website.</Text>}

      {monitors.length > 0 && (
        <>
          <Alert my="lg" title="AI advice" icon={<IconSparkles />}>
            <Text size="sm" mb="sm">{advice}</Text>
            <Button size="xs" loading={aiLoading} leftSection={<IconSparkles size={16} />} onClick={handleAskAi}>Ask AI</Button>
          </Alert>

          <Title order={3} mb="xs">My websites</Title>
          <SimpleGrid cols={4} mb="lg">
            <Paper p="md" ta="center" bg="blue.1">
              <Text>Total websites</Text>
              <Text fz={32} fw={700}>{monitors.length}</Text>
            </Paper>
            <Paper p="md" ta="center" bg="red.1">
              <Text>Down</Text>
              <Text fz={32} fw={700}>{down}</Text>
            </Paper>
            <Paper p="md" ta="center" bg="green.1">
              <Text>Average score</Text>
              <Text fz={32} fw={700}>{averageScore}/100</Text>
            </Paper>
            <Paper p="md" ta="center" bg="yellow.1">
              <Text>Average time</Text>
              <Text fz={32} fw={700}>{averageTime} ms</Text>
            </Paper>
          </SimpleGrid>

          <MonitorTable monitors={monitors} checkingId={checkingId} onCheck={handleCheckAgain} onDelete={handleDelete} />
        </>
      )}
    </Container>
  );
}