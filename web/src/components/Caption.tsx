import { useEffect, useState } from 'react';

/** The room's name and a line about it, for long enough to read. */
export function Caption({ name, text }: { name: string; text: string }) {
  const [read, setRead] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setRead(true), 7000);
    return () => clearTimeout(timer);
  }, []);
  return (
    <div className="caption">
      <h2>{name}</h2>
      {!read && <p>{text}</p>}
    </div>
  );
}
