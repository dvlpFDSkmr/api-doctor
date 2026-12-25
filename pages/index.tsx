import { Button, Container, Group, Paper, SimpleGrid, Stack, Text, TextInput, Title } from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { IconSparkles, IconStethoscope } from "@tabler/icons-react";
import type { GetServerSideProps } from "next";
import { useRouter } from "next/router";
import { useState, type FormEvent } from "react";
import MonitorCard from "@/components/MonitorCard";
import { getUserFromCookies } from "@/lib/auth";
import { send } from "@/lib/client";
import { prisma } from "@/lib/prisma";
import type { Monitor } from "@/lib/types";

// Runs on the server, before the page is sent.
export const getServerSideProps: GetServerSideProps = async ({ req }) => {
  const user = await getUserFromCookies(req);
  if (!user) return { redirect: { destination: "/login", permanent: false } };

  const monitors = await prisma.monitor.findMany({
    where: { userId: user.id, checks: { some: {} } }, // with at least one check
    include: { checks: { orderBy: { id: "desc" }, take: 20 } },
    orderBy: { id: "desc" },
  });
  return { props: { name: user.name, monitors: JSON.parse(JSON.stringify(monitors)) } }; // dates become text
};

export default function HomePage({ name, monitors }: { name: string; monitors: Monitor[] }) {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(""); // which button is working right now
  const [advice, setAdvice] = useState("Which website needs me first?");

  // Every button does the same: work, show an error if there is one, load the page data again.
  async function run(button: string, work: () => Promise<void>) {
    setBusy(button);
    try {
      await work();
      await router.replace("/"); // runs getServerSideProps again
    } catch (error) {
      notifications.show({ color: "red", message: (error as Error).message });
    }
    setBusy("");
  }

  function handleDiagnose(event: FormEvent) {
    event.preventDefault();
    run("new", async () => {
      await send("POST", "/api/monitors", { url });
      setUrl("");
    });
  }

  function handleAskAi() {
    run("ai", async () => {
      const { summary } = await send("POST", "/api/summary");
      setAdvice(summary);
    });
  }

  const last = monitors.map((monitor) => monitor.checks[0]); // the newest check of each
  const average = (numbers: number[]) => Math.round(numbers.reduce((sum, n) => sum + n, 0) / numbers.length);
  const stats = [
    { label: "Websites", value: monitors.length },
    { label: "Down right now", value: last.filter((check) => check.status === "DOWN").length },
    { label: "Average score", value: average(last.map((check) => check.score)) },
    { label: "Average time", value: `${average(last.map((check) => check.totalMs))} ms` },
  ];

  async function handleLogout() {
    await send("POST", "/api/auth/logout");
    router.push("/login");
  }

  return (
    <Container size="lg" py="lg">
      <Stack>
        <Group>
          <IconStethoscope color="var(--mantine-color-indigo-6)" />
          <Title order={3} mr="auto">
            API Doctor
          </Title>
          <Text>{name}</Text>
          <Button variant="default" size="xs" onClick={handleLogout}>
            Log out
          </Button>
        </Group>

        <Paper withBorder p="xl">
          <Title order={2}>What should we look at?</Title>
          <Text c="dimmed" mb="md">
            We visit the website, give it a score, and an AI explains the result.
          </Text>
          <form onSubmit={handleDiagnose}>
            <Group>
              <TextInput
                size="md"
                flex={1}
                value={url}
                onChange={(event) => setUrl(event.target.value)}
                placeholder="your-website.com"
                aria-label="Website"
                required
              />
              <Button size="md" type="submit" loading={busy === "new"}>
                Diagnose
              </Button>
            </Group>
          </form>
        </Paper>

        {monitors.length === 0 && (
          <Text ta="center" c="dimmed" py={60}>
            No websites yet. Type your first one above.
          </Text>
        )}

        {monitors.length > 0 && (
          <>
            <SimpleGrid cols={4}>
              {stats.map(({ label, value }) => (
                <Paper key={label} withBorder p="md">
                  <Text size="sm" c="dimmed">
                    {label}
                  </Text>
                  <Text fz={26} fw={700}>
                    {value}
                  </Text>
                </Paper>
              ))}
            </SimpleGrid>

            <Paper withBorder p="md" bg="indigo.0">
              <Group wrap="nowrap">
                <IconSparkles color="var(--mantine-color-indigo-6)" style={{ flexShrink: 0 }} />
                <Text flex={1}>{advice}</Text>
                <Button variant="white" loading={busy === "ai"} onClick={handleAskAi}>
                  Ask AI
                </Button>
              </Group>
            </Paper>
          </>
        )}

        <SimpleGrid cols={2}>
          {monitors.map((monitor) => (
            <MonitorCard
              key={monitor.id}
              monitor={monitor}
              busy={busy === monitor.url}
              onCheck={() => run(monitor.url, () => send("POST", "/api/monitors", { url: monitor.url }))}
              onDelete={() => run("", () => send("DELETE", `/api/monitors/${monitor.id}`))}
            />
          ))}
        </SimpleGrid>
      </Stack>
    </Container>
  );
}
