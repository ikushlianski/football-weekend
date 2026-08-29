import { Form, Link } from "react-router";
import type { Route } from "./+types/watchlist";
import {
  addToWatchlist,
  loadWatchlist,
  removeFromWatchlist,
  type Watchlist,
} from "../watchlist/watchlist.server";

const KINDS = [
  { kind: "team", key: "teams", title: "Clubs" },
  { kind: "player", key: "players", title: "Players" },
  { kind: "nation", key: "nations", title: "National teams" },
] as const;

export function meta() {
  return [{ title: "Watchlist — Football Weekend" }];
}

export async function loader() {
  return { watchlist: (await loadWatchlist()) as Watchlist };
}

export async function action({ request }: Route.ActionArgs) {
  const form = await request.formData();
  const intent = String(form.get("intent"));
  const kind = String(form.get("kind"));
  const name = String(form.get("name") ?? "").trim();

  if (!name) {
    return { watchlist: (await loadWatchlist()) as Watchlist, error: "Give it a name first." };
  }

  const mutate = intent === "remove" ? removeFromWatchlist : addToWatchlist;
  const { watchlist } = await mutate(kind, name);

  return { watchlist: watchlist as Watchlist, error: null };
}

export default function WatchlistRoute({ loaderData, actionData }: Route.ComponentProps) {
  const watchlist = actionData?.watchlist ?? loaderData.watchlist;

  return (
    <main className="mx-auto max-w-3xl p-6 space-y-6">
      <header className="flex items-baseline justify-between">
        <h1 className="text-2xl font-semibold">Watchlist</h1>
        <Link className="text-sm underline" to="/">
          Back to the preview
        </Link>
      </header>

      <p className="text-sm text-gray-500">
        These come first in every report and get the deepest treatment. National teams also decide
        what an international break looks like.
      </p>

      {actionData?.error && <p className="text-sm text-red-600">{actionData.error}</p>}

      {KINDS.map(({ kind, key, title }) => (
        <section key={kind} className="space-y-2">
          <h2 className="font-medium">{title}</h2>
          <ul className="space-y-1">
            {watchlist[key].map((name) => (
              <li key={name} className="flex items-center gap-2 text-sm">
                <span>{name}</span>
                <Form method="post">
                  <input type="hidden" name="kind" value={kind} />
                  <input type="hidden" name="name" value={name} />
                  <button name="intent" value="remove" className="text-xs underline text-gray-500">
                    remove
                  </button>
                </Form>
              </li>
            ))}
          </ul>
          <Form method="post" className="flex gap-2">
            <input type="hidden" name="kind" value={kind} />
            <input
              name="name"
              placeholder={`Add a ${kind}`}
              className="rounded border border-gray-300 px-2 py-1 text-sm"
            />
            <button name="intent" value="add" className="rounded bg-black px-3 py-1 text-sm text-white">
              Add
            </button>
          </Form>
        </section>
      ))}
    </main>
  );
}
