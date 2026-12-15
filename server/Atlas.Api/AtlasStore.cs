using System.Text.Json;
using Microsoft.Data.Sqlite;

namespace Atlas.Api;

/// <summary>
/// One document per editorial item. Indexed SQL columns are derived from that
/// document, keeping publication order, exact decimal literals and PDF links intact.
/// </summary>
public sealed class AtlasStore(string path)
{
    private const string Company = "companies";

    private SqliteConnection Open(bool write = false)
    {
        var connection = new SqliteConnection(new SqliteConnectionStringBuilder
        {
            DataSource = path,
            Mode = write ? SqliteOpenMode.ReadWriteCreate : SqliteOpenMode.ReadOnly,
            Pooling = false
        }.ToString());
        connection.Open();
        return connection;
    }

    public void Import(string source)
    {
        using var snapshot = JsonDocument.Parse(File.ReadAllText(source));
        SnapshotChecks.Validate(snapshot.RootElement);

        Directory.CreateDirectory(Path.GetDirectoryName(path)!);
        using var db = Open(write: true);
        using var tx = db.BeginTransaction();
        using var cmd = db.CreateCommand();
        cmd.Transaction = tx;
        // Replace the complete snapshot atomically. A rejected import cannot
        // leave positions or chart values mixed across two editions.
        cmd.CommandText = """
            CREATE TABLE IF NOT EXISTS atlas_items (
                kind TEXT NOT NULL,
                position INTEGER NOT NULL,
                document TEXT NOT NULL CHECK (json_valid(document)),
                id TEXT COLLATE NOCASE AS (document ->> '$.id') NOT NULL,
                ticker TEXT COLLATE NOCASE AS (document ->> '$.ticker'),
                sector_en TEXT COLLATE NOCASE AS (document ->> '$.sectorEn'),
                sector_ar TEXT AS (document ->> '$.sectorAr'),
                PRIMARY KEY (kind, position),
                UNIQUE (kind, id),
                UNIQUE (kind, ticker)
            ) STRICT;
            DELETE FROM atlas_items;
            INSERT INTO atlas_items (kind, position, document)
            SELECT groups.key, items.key, items.value
            FROM json_each($snapshot) AS groups, json_each(groups.value) AS items;
            """;
        cmd.Parameters.AddWithValue("$snapshot", snapshot.RootElement.GetRawText());
        cmd.ExecuteNonQuery();
        tx.Commit();
    }

    public int CompanyCount()
    {
        using var db = Open();
        using var cmd = db.CreateCommand();
        cmd.CommandText = "SELECT COUNT(*) FROM atlas_items WHERE kind = 'companies'";
        return Convert.ToInt32(cmd.ExecuteScalar());
    }

    public Dictionary<string, List<JsonElement>> Snapshot()
    {
        using var db = Open();
        using var cmd = db.CreateCommand();
        cmd.CommandText = "SELECT kind, document FROM atlas_items ORDER BY kind, position";
        using var rows = cmd.ExecuteReader();
        var result = new Dictionary<string, List<JsonElement>>();
        while (rows.Read())
        {
            var kind = rows.GetString(0);
            if (!result.TryGetValue(kind, out var items)) result[kind] = items = [];
            items.Add(JsonElement.Parse(rows.GetString(1)));
        }
        return result;
    }

    public List<JsonElement> Companies(string? sector, string? search)
    {
        using var db = Open();
        using var cmd = db.CreateCommand();
        cmd.CommandText = """
            SELECT document FROM atlas_items
            WHERE kind = $kind
              AND ($sector = '' OR sector_en = $sector OR sector_ar = $sector)
              AND ($search = ''
                   OR instr(lower(id), lower($search))
                   OR instr(lower(ticker), lower($search))
                   OR instr(lower(document ->> '$.en'), lower($search))
                   OR instr(document ->> '$.ar', $search))
            ORDER BY position
            """;
        cmd.Parameters.AddWithValue("$kind", Company);
        cmd.Parameters.AddWithValue("$sector", sector?.Trim() ?? "");
        cmd.Parameters.AddWithValue("$search", search?.Trim() ?? "");
        using var rows = cmd.ExecuteReader();
        var results = new List<JsonElement>();
        while (rows.Read()) results.Add(JsonElement.Parse(rows.GetString(0)));
        return results;
    }

    public List<JsonElement> Find(string[] keys)
    {
        using var db = Open();
        using var cmd = db.CreateCommand();
        cmd.CommandText = """
            SELECT document FROM json_each($keys) AS requested
            JOIN atlas_items AS atlas ON atlas.kind = $kind
              AND (atlas.id = requested.value OR atlas.ticker = requested.value)
            ORDER BY requested.key
            """;
        cmd.Parameters.AddWithValue("$kind", Company);
        cmd.Parameters.AddWithValue("$keys", JsonSerializer.Serialize(keys));
        using var rows = cmd.ExecuteReader();
        var results = new List<JsonElement>();
        while (rows.Read()) results.Add(JsonElement.Parse(rows.GetString(0)));
        return results;
    }
}
