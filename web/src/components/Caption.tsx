/** The room's name and a line about it, above the picture so that it covers nothing in it. */
export function Caption({ name, text }: { name: string; text: string }) {
  return <div className="caption"><h2>{name}</h2><p>{text}</p></div>;
}
