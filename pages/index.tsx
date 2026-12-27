import { Alert, Button, Container, Divider, Group, Paper, SimpleGrid, Text, TextInput, Title } from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { IconLogout, IconSearch, IconSparkles, IconWorld } from "@tabler/icons-react";
import type { GetServerSideProps } from "next";
import { useRouter } from "next/router";
import { useState, type FormEvent } from "react";
import MonitorCard from "@/components/MonitorCard";
import { getUserFromCookies } from "@/lib/auth";
import { formatTime, send } from "@/lib/client";
import { prisma } from "@/lib/prisma";
import type { Monitor } from "@/lib/types";

// SSR: runs on the server before the page opens
export const getServerSideProps: GetServerSideProps = async ({ req }) => {
  const user = await getUserFromCookies(req);
  if (!user) return { redirect: { destination: "/login", permanent: false } };

  // my websites, each with all its checks (newest first)
  const monitors = await prisma.monitor.findMany({
    where: { userId: user.id, checks: { some: {} } }, // with at least one check
    include: { checks: { orderBy: { id: "desc" } } },
    orderBy: { id: "desc" },
  });

  // props can not hold dates, so we turn them into text
  const plain = JSON.parse(JSON.stringify(monitors));
  return { props: { name: user.name, monitors: plain } };
};

interface Props {
  name: string;
  monitors: Monitor[];
}

// one box with a big number
function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <Paper withBorder p="md" ta="center">
      <Text size="sm">{label}</Text>
      <Text fz={28} fw={700}>{value}</Text>
    </Paper>
  );
}

export default function HomePage({ name, monitors }: Props) {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [advice, setAdvice] = useState("Ask the AI which website you should fix first.");
  const [checking, setChecking] = useState(""); // the address that is being checked
  const [aiLoading, setAiLoading] = useState(false);

  function showError(error: unknown) {
    notifications.show({ color: "red", message: (error as Error).message });
  }

  // used by "Diagnose" and by "Check again"
  async function checkWebsite(address: string) {
    setChecking(address);
    try {
      await send("POST", "/api/monitors", { url: address });
      setUrl("");
      await router.replace("/"); // runs getServerSideProps again
    } catch (error) {
      showError(error);
    }
    setChecking("");
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    checkWebsite(url);
  }

  async function handleDelete(id: number) {
    try {
      await send("DELETE", `/api/monitors/${id}`);
      await router.replace("/");
    } catch (error) {
      showError(error);
    }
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
    totalScore += lastCheck.score;
    if (lastCheck.status === "DOWN") down++;
    else totalTime += lastCheck.totalMs; // a website that is down has no speed
  }
  const working = monitors.length - down;

  return (
    <Container size="lg" py="lg">
      <Group justify="space-between">
        <Title order={2} c="grape">API Doctor</Title>
        <Group>
          <Text>Hello, {name}</Text>
          <Button variant="outline" size="xs" leftSection={<IconLogout size={16} />} onClick={handleLogout}>Logout</Button>
        </Group>
      </Group>
      <Divider my="md" />

      <form onSubmit={handleSubmit}>
        <Group align="end">
          <TextInput flex={1} label="Website" placeholder="example.com" leftSection={<IconWorld size={16} />} value={url} onChange={(event) => setUrl(event.target.value)} required />
          <Button type="submit" loading={url !== "" && checking === url} leftSection={<IconSearch size={16} />}>Diagnose</Button>
        </Group>
      </form>

      {monitors.length === 0 && <Text mt="xl">No websites yet. Add your first website.</Text>}

      {monitors.length > 0 && (
        <>
          <Alert my="lg" title="AI advice" icon={<IconSparkles />}>
            <Text size="sm" mb="sm">{advice}</Text>
            <Button size="xs" loading={aiLoading} leftSection={<IconSparkles size={16} />} onClick={handleAskAi}>Ask AI</Button>
          </Alert>

          <SimpleGrid cols={4}>
            <Stat label="Total websites" value={monitors.length} />
            <Stat label="Down" value={down} />
            <Stat label="Average score" value={`${Math.round(totalScore / monitors.length)}/100`} />
            <Stat label="Average speed" value={working > 0 ? formatTime(totalTime / working) : "-"} />
          </SimpleGrid>

          <Title order={3} my="md">My websites</Title>
          <SimpleGrid cols={3}>
            {monitors.map((monitor) => (
              <MonitorCard
                key={monitor.id}
                monitor={monitor}
                loading={checking === monitor.url}
                disabled={checking !== ""}
                onCheck={() => checkWebsite(monitor.url)}
                onDelete={() => handleDelete(monitor.id)}
              />
            ))}
          </SimpleGrid>
        </>
      )}
    </Container>
  );
}
