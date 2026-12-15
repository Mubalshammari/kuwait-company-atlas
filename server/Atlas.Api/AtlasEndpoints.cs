using System.Text.Json;

namespace Atlas.Api;

internal static class AtlasEndpoints
{
    public static void MapAtlas(this RouteGroupBuilder api)
    {
        api.MapGet("/health", (AtlasStore store) => new { status = "ok", companies = store.CompanyCount() });
        api.MapGet("/atlas", (AtlasStore store) => store.Snapshot());
        api.MapGet("/companies", (AtlasStore store, string? sector, string? search) =>
            store.Companies(sector, search));
        api.MapGet("/companies/{key}", (AtlasStore store, string key) =>
        {
            var matches = store.Find([key]);
            return matches.Count == 1 ? Results.Ok(matches[0]) : UnknownCompany();
        });
        api.MapGet("/compare", Compare);
    }

    private static IResult UnknownCompany() =>
        Results.Problem(statusCode: 404, title: "Unknown company ID or ticker.");

    private static IResult Compare(AtlasStore store, string? ids, string? period)
    {
        period = period?.Trim().ToLowerInvariant() ?? "m9";
        if (!SnapshotChecks.ProfitPeriods.Contains(period))
            return Results.Problem(statusCode: 400, title: "Choose a cumulative period of q1, h1 or m9.");

        var keys = ids?.Split(',', StringSplitOptions.TrimEntries) ?? [];
        if (keys.Length is < 2 or > 10 || keys.Any(string.IsNullOrEmpty))
            return Results.Problem(statusCode: 400, title: "Specify 2 to 10 comma-separated company IDs or tickers.");

        var companies = store.Find(keys);
        if (companies.Count != keys.Length) return UnknownCompany();
        if (companies.DistinctBy(c => c.GetProperty("id").GetString()).Count() != keys.Length)
            return Results.Problem(statusCode: 400, title: "Select each company only once.");

        return Results.Ok(new
        {
            period,
            unit = "KWD millions",
            companies = companies.Select(c => ComparisonRow(c, period))
        });
    }

    private static object ComparisonRow(JsonElement company, string period)
    {
        var profit = company.GetProperty("profits").GetProperty(period);
        var current = profit.GetProperty("current").GetDecimal();
        var previous = profit.GetProperty("previous").GetDecimal();
        var change = current - previous;
        // Mirror the web app: a nonpositive baseline has no meaningful growth rate.
        decimal? yoyPercent = previous > 0
            ? Math.Round(change / previous * 100m, 2, MidpointRounding.AwayFromZero)
            : null;
        return new
        {
            id = company.GetProperty("id"),
            ticker = company.GetProperty("ticker"),
            ar = company.GetProperty("ar"),
            en = company.GetProperty("en"),
            current, previous, change, yoyPercent,
            url = profit.GetProperty("url")
        };
    }
}
