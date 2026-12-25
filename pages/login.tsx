import { Button, Container, Paper, PasswordInput, Text, TextInput, Title } from "@mantine/core";
import { IconLock, IconLogin, IconMail, IconUser } from "@tabler/icons-react";
import { useRouter } from "next/router";
import { useState, type FormEvent } from "react";
import { send } from "@/lib/client";

export default function LoginPage() {
  const router = useRouter();
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    try {
      if (isRegister) {
        await send("POST", "/api/auth/register", { name, email, password });
      } else {
        await send("POST", "/api/auth/login", { email, password });
      }
      router.push("/");
    } catch (problem) {
      setError((problem as Error).message);
    }
  }

  function switchForm() {
    setIsRegister(!isRegister);
    setError("");
  }

  return (
    <Container size="xs" py={60}>
      <Title ta="center">API Doctor</Title>
      <Text ta="center" mb="lg">
        Check a website, get a score and an AI report.
      </Text>

      <Paper withBorder p="lg">
        <Title order={3} mb="md">
          {isRegister ? "Register" : "Login"}
        </Title>
        <form onSubmit={handleSubmit}>
          {isRegister && (
            <TextInput
              mb="sm"
              label="Name"
              leftSection={<IconUser size={16} />}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          )}
          <TextInput
            mb="sm"
            label="Email"
            type="email"
            leftSection={<IconMail size={16} />}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <PasswordInput
            mb="sm"
            label="Password"
            leftSection={<IconLock size={16} />}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {error && (
            <Text c="red" mb="sm">
              {error}
            </Text>
          )}
          <Button type="submit" fullWidth leftSection={<IconLogin size={16} />}>
            {isRegister ? "Register" : "Login"}
          </Button>
        </form>
        <Button variant="subtle" fullWidth mt="sm" onClick={switchForm}>
          {isRegister ? "I already have an account" : "Create a new account"}
        </Button>
      </Paper>
    </Container>
  );
}
