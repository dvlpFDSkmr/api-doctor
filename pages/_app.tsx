import "@mantine/core/styles.css";
import "@/styles/globals.css";
import { MantineProvider } from "@mantine/core";
import type { AppProps } from "next/app";
import Head from "next/head";

export default function App({ Component, pageProps }: AppProps) {
  return (
    <MantineProvider theme={{ primaryColor: "grape", primaryShade: 8, defaultRadius: "sm" }}>
      <Head>
        <title>API Doctor</title>
      </Head>
      <Component {...pageProps} />
    </MantineProvider>
  );
}
