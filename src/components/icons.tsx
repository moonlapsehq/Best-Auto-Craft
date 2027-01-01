const PATHS = {
  pin: <><path d="M12 21s7-6.200 7-11.500a7 7 0 0 0-14 0C5 14.800 12 21 12 21z" /><circle cx="12" cy="9.500" r="2.500" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.500 2" /></>,
  mail: <path d="M3 5.500h18v13H3zM3 6.500l9 7 9-7" />,
  phone: <path d="M5 3.500h4l1.700 4.600-2.300 1.700a12 12 0 0 0 5.800 5.800l1.700-2.300 4.600 1.700v4a1.500 1.500 0 0 1-1.500 1.500C10.700 20.500 3.500 13.300 3.500 5A1.500 1.500 0 0 1 5 3.500z" />,
  cal: <path d="M4 6h16v14H4zM4 10.500h16M8 3.500V8M16 3.500V8" />
};
export const Icon = ({ name }: { name: keyof typeof PATHS }) => <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">{PATHS[name]}</svg>;
