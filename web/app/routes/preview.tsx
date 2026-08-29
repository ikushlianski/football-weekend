import { Form, Link, useNavigation } from "react-router";
import { marked } from "marked";
import type { Route } from "./+types/preview";
import { defaultLeagueKeys, getPreview, leagueOptions } from "../preview/preview.server";

export function meta() {
  return [{ title: "Football Weekend" }];
}

function readRequest(url: URL) {
  const leagueKeys = url.searchParams.getAll("league");
  const onlyWatchlist = url.searchParams.get("onlyWatchlist") === "on";

  return {
    leagueKeys: leagueKeys.length > 0 ? leagueKeys : defaultLeagueKeys(),
    onlyWatchlist,
    refresh: false,
  };
}

export async function loader({ request }: Route.LoaderArgs) {
  const preview = await getPreview(readRequest(new URL(request.url)));

  return { ...preview, html: preview.markdown ? await marked.parse(preview.markdown) : null, leagueOptions };
}

export async function action({ request }: Route.ActionArgs) {
  const form = await request.formData();
  const leagueKeys = form.getAll("league").map(String);
  const preview = await getPreview({
    leagueKeys: leagueKeys.length > 0 ? leagueKeys : defaultLeagueKeys(),
    onlyWatchlist: form.get("onlyWatchlist") === "on",
    refresh: true,
  });

  return { ...preview, html: preview.markdown ? await marked.parse(preview.markdown) : null, leagueOptions };
}

export default function Preview({ loaderData, actionData }: Route.ComponentProps) {
  const data = actionData ?? loaderData;
  const navigation = useNavigation();
  const researching = navigation.state === "submitting";

  return (
    <main className="mx-auto max-w-3xl p-6 space-y-6">
      <header className="flex items-baseline justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Football Weekend</h1>
          <p className="text-sm text-gray-500">
            {data.window.fromIso} → {data.window.toIso} · all times MSK · no results, ever
          </p>
        </div>
        <Link className="text-sm underline" to="/watchlist">
          Watchlist
        </Link>
      </header>

      <Form method="post" className="space-y-3 rounded border border-gray-200 p-4">
        <fieldset className="flex flex-wrap gap-3">
          {data.leagueOptions.map((league) => (
            <label key={league.key} className="text-sm">
              <input
                type="checkbox"
                name="league"
                value={league.key}
                defaultChecked={data.leagueKeys.includes(league.key)}
              />{" "}
              {league.name}
            </label>
          ))}
        </fieldset>
        <label className="block text-sm">
          <input type="checkbox" name="onlyWatchlist" defaultChecked={data.onlyWatchlist} /> Watchlist only
        </label>
        <button
          type="submit"
          disabled={researching}
          className="rounded bg-black px-3 py-1.5 text-sm text-white disabled:opacity-50"
        >
          {researching ? "Researching…" : data.markdown ? "Refresh" : "Build this week's preview"}
        </button>
      </Form>

      {data.spoilers.length > 0 && (
        <div className="rounded border border-amber-400 bg-amber-50 p-3 text-sm">
          <strong>{data.spoilers.length} line(s) may contain a result.</strong>
          <ul className="mt-1 list-disc pl-5">
            {data.spoilers.map((spoiler) => (
              <li key={spoiler.number}>L{spoiler.number}: {spoiler.line}</li>
            ))}
          </ul>
        </div>
      )}

      {data.html ? (
        <article className="prose" dangerouslySetInnerHTML={{ __html: data.html }} />
      ) : (
        <p className="text-sm text-gray-500">
          Nothing researched for this window yet. Press the button — it takes a couple of minutes.
        </p>
      )}
    </main>
  );
}
