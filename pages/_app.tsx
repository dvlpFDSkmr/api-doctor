import "@mantine/core/styles.css";
import "@mantine/charts/styles.css";
import "@mantine/notifications/styles.css";
import "@/styles/globals.css";
import { MantineProvider } from "@mantine/core";
import { Notifications } from "@mantine/notifications";
import type { AppProps } from "next/app";
import Head from "next/head";

export default function App({ Component, pageProps }: AppProps) {
  return (
    <MantineProvider theme={{ primaryColor: "grape", primaryShade: 8 }}>
      <Head><title>API Doctor</title></Head>
      <Notifications className="no-print" />
      <Component {...pageProps} />
    </MantineProvider>
  );
}
