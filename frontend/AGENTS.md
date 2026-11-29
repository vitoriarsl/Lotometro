<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Application rules
- Keep external image analysis in the browser-only analysis service with runtime-validated multipart inputs and JSON responses; this phase has no backend, authentication, persistence, or simulated results.
- Keep analysis types, validation, API calls and presentation separate under the feature module; this makes the future external API integration replaceable without changing the UI.
- Keep analysis results in a root-scoped in-memory React context and revoke local image URLs; navigating preserves the result without persisting photographs.
- Keep semantic visual tokens and reusable presentation styles in the global stylesheet; route heads own page-specific Portuguese metadata.
- The analysis request sends only the fields the FastAPI /analyze contract accepts; location fields stay as UI metadata for future persistence. Why: the backend contract must not change.
- Explore and Map pages stay informational placeholders until a shared-records data source exists. Why: no fictional establishments may be shown as real.
