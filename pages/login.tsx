import { Button, Card, Container, PasswordInput, Stack, Text, TextInput, Title } from "@mantine/core";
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
    <Container size="xs" py="xl">
      <Card withBorder bg="grape.0">
        <Title c="grape">API Doctor</Title>
        <Text>Check a website, get a score and an AI report.</Text>
        <Title order={3} my="md">{isRegister ? "Register" : "Login"}</Title>

        <form onSubmit={handleSubmit}>
          <Stack>
            {isRegister && (
              <TextInput label="Name" value={name} onChange={(event) => setName(event.target.value)} required />
            )}
            <TextInput label="Email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
            <PasswordInput label="Password" value={password} onChange={(event) => setPassword(event.target.value)} required />
            {error && <Text c="red">{error}</Text>}
            <Button type="submit">{isRegister ? "Register" : "Login"}</Button>
            <Button variant="default" onClick={switchForm}>
              {isRegister ? "I already have an account" : "Create a new account"}
            </Button>
          </Stack>
        </form>
      </Card>
    </Container>
  );
}
