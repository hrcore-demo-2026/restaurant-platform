type Name = "phone" | "chat" | "table" | "list" | "menu" | "clock" | "camera";

const paths: Record<Name, React.ReactNode> = {
  phone: <path d="M4 5c0-.6.4-1 1-1h2.2c.5 0 .9.3 1 .8l.8 3c.1.4-.1.9-.5 1.1L7 10c.9 2 2.4 3.5 4.4 4.4l1.1-1.5c.2-.4.7-.6 1.1-.5l3 .8c.5.1.8.5.8 1V16c0 .6-.4 1-1 1h-1C9.6 17 4 11.4 4 4.5V5Z" />,
  chat: <path d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H9l-5 3V6Z" />,
  table: <path d="M3 9h18M5 9v9M19 9v9M8 9v4M16 9v4M12 4v5" />,
  list: <path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" />,
  menu: <path d="M6 3v18M10 3v7a2 2 0 0 0 2 2M18 3c-1.5 2-2 4-2 6s.5 3 2 4v8" />,
  clock: <path d="M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />,
  camera: <path d="M4 8h3l1.5-2h7L17 8h3v11H4V8Zm8 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z" />,
};

export default function Icon({ name }: { name: Name }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden focusable="false">
      {paths[name]}
    </svg>
  );
}
