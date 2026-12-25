import "@fontsource/geist-sans/400.css";
import "@fontsource/geist-sans/700.css";
import "@mantine/core/styles.css";
import "@mantine/charts/styles.css";
import "@mantine/notifications/styles.css";
import "@/styles/globals.css";
import { MantineProvider } from "@mantine/core";
import { Notifications } from "@mantine/notifications";
import type { AppProps } from "next/app";
import Head from "next/head";

const theme = { primaryColor: "indigo", defaultRadius: "md", fontFamily: "Geist Sans, system-ui, sans-serif" };

export default function App({ Component, pageProps }: AppProps) {
  return (
    <MantineProvider theme={theme}>
      <Head>
        <title>API Doctor</title>
      </Head>
      <Notifications className="no-print" />
      <Component {...pageProps} />
    </MantineProvider>
  );
}
