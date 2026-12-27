import {
  Alert,
  Button,
  Card,
  Container,
  Divider,
  Group,
  SimpleGrid,
  Stack,
  Text,
  TextInput,
  Title,
} from "@mantine/core";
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
function Stat({ label, value, color }: { label: string; value: string | number; color: string }) {
  return (
    <Card withBorder bg={color} ta="center">
      <Text size="sm">{label}</Text>
      <Title order={2}>{value}</Title>
    </Card>
  );
}

export default function HomePage({ name, monitors }: Props) {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [advice, setAdvice] = useState("Ask the AI which website you should fix first.");
  const [checking, setChecking] = useState(""); // the address that is being checked
  const [aiLoading, setAiLoading] = useState(false);
  const [error, setError] = useState("");

  function showError(problem: unknown) {
    setError((problem as Error).message);
    window.scrollTo(0, 0); // the error is at the top of the page
  }

  // used by "Diagnose" and by "Check again"
  async function checkWebsite(address: string) {
    setError("");
    setChecking(address);
    try {
      await send("POST", "/api/monitors", { url: address });
      setUrl("");
      await router.replace("/"); // runs getServerSideProps again
    } catch (problem) {
      showError(problem);
    }
    setChecking("");
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    checkWebsite(url);
  }

  async function handleDelete(id: number) {
    setError("");
    try {
      await send("DELETE", `/api/monitors/${id}`);
      await router.replace("/");
    } catch (problem) {
      showError(problem);
    }
  }

  async function handleAskAi() {
    setError("");
    setAiLoading(true);
    try {
      const data = await send("POST", "/api/summary");
      setAdvice(data.summary);
    } catch (problem) {
      showError(problem);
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
      <Stack>
        <Group justify="space-between">
          <Title order={2} c="grape">
            API Doctor
          </Title>
          <Group>
            <Text>Hello, {name}</Text>
            <Button size="xs" variant="outline" onClick={handleLogout}>
              Logout
            </Button>
          </Group>
        </Group>
        <Divider />

        <form onSubmit={handleSubmit}>
          <Group align="end">
            <TextInput
              label="Website"
              placeholder="example.com"
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              required
              flex={1}
            />
            <Button type="submit" loading={url !== "" && checking === url}>
              Diagnose
            </Button>
          </Group>
        </form>
        {error && <Text c="red">{error}</Text>}

        {monitors.length === 0 && <Text>No websites yet. Add your first website.</Text>}

        {monitors.length > 0 && (
          <>
            <Alert title="AI advice">
              <Text size="sm" mb="sm">
                {advice}
              </Text>
              <Button size="xs" onClick={handleAskAi} loading={aiLoading}>
                Ask AI
              </Button>
            </Alert>

            <SimpleGrid cols={4}>
              <Stat label="Total websites" value={monitors.length} color="blue.1" />
              <Stat label="Down" value={down} color="red.1" />
              <Stat label="Average score" value={`${Math.round(totalScore / monitors.length)}/100`} color="green.1" />
              <Stat
                label="Average speed"
                value={working > 0 ? formatTime(totalTime / working) : "-"}
                color="yellow.1"
              />
            </SimpleGrid>

            <Title order={3}>My websites</Title>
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
      </Stack>
    </Container>
  );
}
