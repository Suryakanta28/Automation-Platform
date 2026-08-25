import { useEffect } from 'react';
import Head from 'next/head';
import '../styles/globals.css';
import 'reactflow/dist/style.css';
import useThemeStore from '../store/themeStore';

export default function App({ Component, pageProps }) {
  const initTheme = useThemeStore((state) => state.initTheme);

  useEffect(() => {
    initTheme();
  }, [initTheme]);

  return (
    <>
      <Head>
        <title>Agentflow AI - AI Operations Automation Platform</title>
        <meta
          name="description"
          content="Agentic AI operations automation platform with multi-agent orchestration, React Flow visual builder, live Socket.IO timeline, and Gmail, Slack, Discord, Google Sheets integrations."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <Component {...pageProps} />
    </>
  );
}
