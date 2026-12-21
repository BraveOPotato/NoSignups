export async function fetchChangelog(url: string): Promise<string | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Failed to get the changelog from ${url}`);
    return await res.text();
  } catch (err) {
    console.error(`Couldn't load the changelog from: ${url}`, err);
    return null;
  }
}