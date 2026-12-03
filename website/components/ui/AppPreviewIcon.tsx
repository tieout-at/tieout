const paths = {
  projects: "M3 7h6l2 2h10v10H3z",
  inbox: "M3 13 6 5h12l3 8v6H3z M3 13h5l2 3h4l2-3h5",
  agent: "M4 5h16v11H9l-5 4z M8 10h.01 M12 10h.01 M16 10h.01",
  evidence: "M7 3h7l4 4v14H7z M14 3v5h4 M10 13h5 M10 17h5",
  invoice: "M6 3h12v18l-3-2-3 2-3-2-3 2z M9 8h6 M9 12h6 M9 16h3",
  search: "M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0z M15 15l5 5",
  email: "M3 5h18v14H3z M3 6l9 7 9-7",
  location: "M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0z M14 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0z",
  clock: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z M12 7v5l3 2",
  plan: "m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z M9 3v15 M15 6v15",
  ruler: "m3 15 12-12 6 6L9 21z M12 6l2 2 M9 9l2 2 M6 12l2 2",
  check: "m5 12 4 4L19 6",
} as const;

export type AppPreviewIconName = keyof typeof paths;

export function AppPreviewIcon({ name, size = 15 }: { name: AppPreviewIconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}
