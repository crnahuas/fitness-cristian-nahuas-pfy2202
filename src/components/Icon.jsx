export default function Icon({ name = "pulse", ...props }) {
  const paths = {
    pulse: "M2 12h5l3-8 4 16 3-8h5",
    arrow: "M5 12h14m-6-6 6 6-6 6",
    search: "m21 21-4.3-4.3M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0",
    loading: "M21 12a9 9 0 1 1-9-9",
    clock: "M12 7v5l3 2M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0",
    check: "m5 12 4 4L19 6",
    plus: "M12 5v14M5 12h14",
    weight: "m5 7 12 12M3 9l6-6m6 18 6-6M1 7l6-6m10 22 6-6",
  };
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path d={paths[name]} />
    </svg>
  );
}
