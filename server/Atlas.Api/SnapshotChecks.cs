using System.Globalization;
using System.Text.Json;

namespace Atlas.Api;

internal static class SnapshotChecks
{
    internal static readonly string[] ProfitPeriods = ["q1", "h1", "m9"];

    public static void Validate(JsonElement snapshot)
    {
        string[] collections = ["companies", "periods", "assets", "projects"];
        if (snapshot.EnumerateObject().Count() != collections.Length)
            throw new InvalidDataException("Expected companies, periods, assets and projects.");

        foreach (var key in collections)
        {
            var values = snapshot.GetProperty(key);
            if (values.GetArrayLength() == 0) throw new InvalidDataException($"Missing {key}.");
            foreach (var item in values.EnumerateArray())
            {
                Text(item, "id");
                Text(item, "ar");
                Text(item, "en");
            }
        }

        var aliases = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);
        foreach (var company in snapshot.GetProperty("companies").EnumerateArray())
        {
            var id = Text(company, "id");
            foreach (var alias in new[] { id, Text(company, "ticker") })
            {
                if (aliases.TryGetValue(alias, out var owner) && owner != id)
                    throw new InvalidDataException($"Ambiguous company identifier {alias}.");
                aliases[alias] = id;
            }
            Text(company, "sectorAr");
            Text(company, "sectorEn");
            foreach (var period in ProfitPeriods)
            {
                var profit = company.GetProperty("profits").GetProperty(period);
                profit.GetProperty("current").GetDecimal();
                profit.GetProperty("previous").GetDecimal();
                CheckSource(profit);
            }
            var annual = company.GetProperty("fy25");
            annual.GetProperty("value").GetDecimal();
            CheckSource(annual);
        }

        var periods = snapshot.GetProperty("periods");
        var previous = DateOnly.MinValue;
        foreach (var period in periods.EnumerateArray())
        {
            CheckSource(period);
            var date = DateOnly.ParseExact(Text(period, "date"), "yyyy-MM-dd", CultureInfo.InvariantCulture);
            if (date <= previous) throw new InvalidDataException("Periods must be chronological.");
            previous = date;
        }
        foreach (var asset in snapshot.GetProperty("assets").EnumerateArray())
        {
            var occupancy = asset.GetProperty("occupancy");
            var pages = asset.GetProperty("pages");
            if (occupancy.GetArrayLength() != periods.GetArrayLength() ||
                pages.GetArrayLength() != periods.GetArrayLength() ||
                pages.EnumerateArray().Any(p => p.GetInt32() < 1) ||
                occupancy.EnumerateArray().Any(o => o.ValueKind != JsonValueKind.Null && o.GetDecimal() is < 0 or > 100))
                throw new InvalidDataException($"Invalid observation series for {asset.GetProperty("id")}.");
        }
        foreach (var project in snapshot.GetProperty("projects").EnumerateArray())
            if (project.GetProperty("page").GetInt32() < 1 || project.GetProperty("progress").GetDecimal() is < 0 or > 100)
                throw new InvalidDataException($"Invalid project data for {project.GetProperty("id")}.");
    }

    private static string Text(JsonElement item, string key)
    {
        var value = item.GetProperty(key).GetString();
        return !string.IsNullOrWhiteSpace(value) ? value : throw new InvalidDataException($"Empty {key}.");
    }

    private static void CheckSource(JsonElement item)
    {
        if (!Uri.TryCreate(Text(item, "url"), UriKind.Absolute, out var source) || source.Scheme != Uri.UriSchemeHttps)
            throw new InvalidDataException("A disclosure needs an absolute HTTPS URL.");
    }
}
