using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Nodes;
using Atlas.Api;
using Microsoft.AspNetCore.Builder;
using Xunit;

namespace Atlas.Api.Tests;

// Use a real loopback port and a private SQLite file. No mocks or external APIs.
public sealed class AtlasApiTests : IAsyncLifetime
{
    private readonly string database = Path.Combine(AppContext.BaseDirectory, $"{Guid.NewGuid():N}.db");
    private readonly HttpClient http = new(new HttpClientHandler { AllowAutoRedirect = false });
    private WebApplication host = null!;

    public async Task InitializeAsync()
    {
        host = AtlasHost.Build([
            "--urls", "http://127.0.0.1:0",
            "--Atlas:Database", database,
            "--Logging:LogLevel:Default", "Warning"
        ]);
        await host.StartAsync();
        http.BaseAddress = new Uri(host.Urls.Single());
    }

    public async Task DisposeAsync()
    {
        http.Dispose();
        await host.DisposeAsync();
        File.Delete(database);
    }

    [Fact]
    public async Task LandingPageAndStylesLoadAlongsideTheApi()
    {
        Assert.Contains("<html", await http.GetStringAsync("/"));
        using var css = await http.GetAsync("/atlas.css");
        Assert.Equal("text/css", css.Content.Headers.ContentType?.MediaType);
        var health = await Get("health");
        Assert.Equal("ok", health.GetProperty("status").GetString());
        Assert.True(health.GetProperty("companies").GetInt32() > 0);
    }

    [Theory]
    [InlineData("/")]
    [InlineData("/index.html")]
    public async Task HostedAppUsesTheApi(string route)
    {
        var html = await http.GetStringAsync(route);
        Assert.Contains("""<meta name="atlas-data" content="api">""", html);
        Assert.DoesNotContain("""<meta name="atlas-data" content="static">""", html);
    }

    [Theory]
    [InlineData("/web")]
    [InlineData("/web/")]
    [InlineData("/web/index.html")]
    public async Task RedirectsStaticEntrypointsToHostedApp(string route)
    {
        using var response = await http.GetAsync(route + "?lang=en");
        Assert.Equal(HttpStatusCode.Redirect, response.StatusCode);
        Assert.Equal("/?lang=en", response.Headers.Location?.OriginalString);
    }

    [Fact]
    public async Task SqliteSnapshotRoundTripsAllPublicDataIncludingNullsAndSources()
    {
        var file = await http.GetFromJsonAsync<JsonElement>("/data/atlas.json");
        Assert.True(JsonElement.DeepEquals(file, await Get("atlas")));
        Assert.True(JsonElement.DeepEquals(file.GetProperty("companies"), await Get("companies")));
    }

    [Theory]
    [InlineData("sector=Banking&search=الوطني", "nbk")]
    [InlineData("sector=البنوك&search=FINANCE", "kfh")]
    [InlineData("search=nBk", "nbk")]
    public async Task DirectoryFiltersInArabicAndEnglish(string query, string expected)
    {
        var company = Assert.Single((await Get("companies?" + query)).EnumerateArray());
        Assert.Equal(expected, company.GetProperty("id").GetString());
        Assert.True(JsonElement.DeepEquals(company, await Get("companies/" + expected.ToUpperInvariant())));
    }

    [Fact]
    public async Task UnmatchedSectorGivesAnEmptyList() =>
        Assert.Empty((await Get("companies?sector=Example")).EnumerateArray());

    [Fact]
    public async Task ComparisonPreservesOrderAndUsesCurrentFilingComparatives()
    {
        var result = await Get("compare?ids=kfh,NBK");
        Assert.Equal("m9", result.GetProperty("period").GetString());
        Assert.Equal("KWD millions", result.GetProperty("unit").GetString());
        var companies = result.GetProperty("companies");
        Assert.Equal("kfh", companies[0].GetProperty("id").GetString());
        var nbk = companies[1];
        Assert.Equal("nbk", nbk.GetProperty("id").GetString());
        Assert.Equal(481.663m, nbk.GetProperty("current").GetDecimal());
        Assert.Equal(467.357m, nbk.GetProperty("previous").GetDecimal());
        Assert.Equal(14.306m, nbk.GetProperty("change").GetDecimal());
        Assert.Equal(3.06m, nbk.GetProperty("yoyPercent").GetDecimal());
        var expected = (await Get("companies/NBK")).GetProperty("profits").GetProperty("m9");
        Assert.Equal(expected.GetProperty("url").GetString(), nbk.GetProperty("url").GetString());
    }

    [Fact]
    public async Task ComparisonPreservesLossesAndDecimalPrecision()
    {
        var result = await Get("compare?ids=jazeera,nbk&period=q1");
        var first = result.GetProperty("companies")[0];
        Assert.Equal(-1.060741m, first.GetProperty("current").GetDecimal());
        Assert.Equal(-5.776441m, first.GetProperty("change").GetDecimal());
    }

    [Theory]
    [InlineData("companies/unlisted", 404)]
    [InlineData("compare?ids=nbk,unlisted", 404)]
    [InlineData("compare", 400)]
    [InlineData("compare?ids=nbk", 400)]
    [InlineData("compare?ids=nbk,,kfh", 400)]
    [InlineData("compare?ids=nbk,NBK", 400)]
    [InlineData("compare?ids=nbk,kfh&period=q2", 400)]
    public async Task InvalidRequestsReturnProblemDetails(string route, int status)
    {
        using var response = await http.GetAsync("/api/v1/" + route);
        Assert.Equal((HttpStatusCode)status, response.StatusCode);
        Assert.Equal("application/problem+json", response.Content.Headers.ContentType?.MediaType);
    }

    [Theory]
    [InlineData("nbk")]
    [InlineData("kfh")]
    [InlineData("mabanee")]
    [InlineData("missing-quarter")]
    [InlineData("misdated-quarter")]
    [InlineData("one-reading")]
    public async Task ImportRejectsIncompleteViewsAndKeepsTheLastSnapshot(string missing)
    {
        var original = await Get("atlas");
        var next = JsonNode.Parse(original.GetRawText())!;
        var periods = next["periods"]!.AsArray();
        var assets = next["assets"]!.AsArray();
        switch (missing)
        {
            case "missing-quarter":
                // Even matching series lengths cannot supply the Q3 2026 report.
                periods.RemoveAt(6);
                foreach (var asset in assets)
                {
                    asset!["occupancy"]!.AsArray().RemoveAt(6);
                    asset["pages"]!.AsArray().RemoveAt(6);
                }
                break;
            case "misdated-quarter":
                periods[6]!["date"] = "2026-12-31";
                break;
            case "one-reading":
                var series = assets[0]!["occupancy"]!.AsArray();
                for (var i = 0; i < series.Count - 1; i++) series[i] = null;
                break;
            default:
                var companies = next["companies"]!.AsArray();
                companies.Remove(companies.Single(c => c!["id"]!.GetValue<string>() == missing));
                break;
        }
        var path = Path.ChangeExtension(database, ".json");
        try
        {
            await File.WriteAllTextAsync(path, next.ToJsonString());
            Assert.Throws<InvalidDataException>(() => new AtlasStore(database).Import(path));
            Assert.True(JsonElement.DeepEquals(original, await Get("atlas")));
        }
        finally
        {
            File.Delete(path);
        }
    }

    [Theory]
    [InlineData(0)]
    [InlineData(-1)]
    public async Task RefreshIsAtomicAndSupportsNonPositiveBaselines(int baseline)
    {
        var next = await http.GetFromJsonAsync<JsonObject>("/data/atlas.json");
        var companies = next!["companies"]!.AsArray();
        var nbk = companies.Single(c => c!["id"]!.GetValue<string>() == "nbk");
        nbk!["ticker"] = "NATIONAL";
        nbk["profits"]!["h1"]!["previous"] = baseline;
        var store = new AtlasStore(database);
        var path = Path.ChangeExtension(database, ".json");
        try
        {
            await File.WriteAllTextAsync(path, next.ToJsonString());
            store.Import(path);
            var result = await Get("compare?ids=NATIONAL,kfh&period=h1");
            var row = result.GetProperty("companies")[0];
            Assert.Equal(baseline, row.GetProperty("previous").GetInt32());
            Assert.Equal(row.GetProperty("current").GetDecimal() - baseline, row.GetProperty("change").GetDecimal());
            Assert.Equal(JsonValueKind.Null, row.GetProperty("yoyPercent").ValueKind);

            // A repeated ID fails during the replacement transaction.
            companies.Add(nbk.DeepClone());
            await File.WriteAllTextAsync(path, next.ToJsonString());
            Assert.Throws<Microsoft.Data.Sqlite.SqliteException>(() => store.Import(path));
            Assert.Equal("nbk", (await Get("companies/NATIONAL")).GetProperty("id").GetString());
        }
        finally
        {
            File.Delete(path);
        }
    }

    private Task<JsonElement> Get(string route) => http.GetFromJsonAsync<JsonElement>("/api/v1/" + route);
}
