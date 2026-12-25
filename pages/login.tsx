import {
  Button,
  Container,
  List,
  Paper,
  PasswordInput,
  SegmentedControl,
  SimpleGrid,
  Stack,
  Text,
  TextInput,
  ThemeIcon,
  Title,
} from "@mantine/core";
import { IconCheck } from "@tabler/icons-react";
import { useRouter } from "next/router";
import { useState, type FormEvent } from "react";
import { send } from "@/lib/client";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState("login"); // "login" or "register"
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await send("POST", `/api/auth/${mode}`, { name, email, password });
      router.push("/");
    } catch (problem) {
      setError((problem as Error).message);
    }
  }

  return (
    <Container size="md" py={100}>
      <SimpleGrid cols={2} spacing={60}>
        <Stack justify="center">
          <Title fz={44}>Find out what is wrong with your website.</Title>
          <Text c="dimmed" fz="lg">
            API Doctor checks it, scores it, and explains it.
          </Text>
          <List
            spacing="sm"
            icon={
              <ThemeIcon size={22} radius="xl">
                <IconCheck size={14} />
              </ThemeIcon>
            }>
            <List.Item>Real measurements and a score out of 100</List.Item>
            <List.Item>An AI explains the cause and the fix</List.Item>
            <List.Item>A PDF report that you can share</List.Item>
          </List>
        </Stack>

        <Paper withBorder shadow="sm" p="xl">
          <form onSubmit={handleSubmit}>
            <Stack>
              <SegmentedControl
                value={mode}
                onChange={setMode}
                data={[
                  { value: "login", label: "Log in" },
                  { value: "register", label: "Register" },
                ]}
              />
              {mode === "register" && (
                <TextInput label="Name" value={name} onChange={(e) => setName(e.target.value)} required />
              )}
              <TextInput label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              <PasswordInput label="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
              {error && <Text c="red">{error}</Text>}
              <Button type="submit">{mode === "register" ? "Create account" : "Log in"}</Button>
            </Stack>
          </form>
        </Paper>
      </SimpleGrid>
    </Container>
  );
}
