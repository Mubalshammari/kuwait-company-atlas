using Atlas.Api;

await AtlasHost.Build(args).RunAsync();

namespace Atlas.Api
{
    public static class AtlasHost
    {
        public static WebApplication Build(string[] args)
        {
            var builder = WebApplication.CreateBuilder(new WebApplicationOptions
            {
                Args = args,
                ContentRootPath = AppContext.BaseDirectory,
                WebRootPath = "wwwroot"
            });
            builder.Services.AddProblemDetails();
            builder.WebHost.ConfigureKestrel(options => options.AddServerHeader = false);

            var webRoot = builder.Environment.WebRootPath;
            var database = Path.GetFullPath(
                builder.Configuration["Atlas:Database"] ?? "App_Data/atlas.db",
                builder.Environment.ContentRootPath);
            var relative = Path.GetRelativePath(webRoot, database);
            if (!Path.IsPathRooted(relative) && !relative.StartsWith(".." + Path.DirectorySeparatorChar))
                throw new InvalidOperationException("Keep the Atlas database outside wwwroot.");

            var store = new AtlasStore(database);
            store.Import(Path.Combine(webRoot, "data", "atlas.json"));
            builder.Services.AddSingleton(store);

            var app = builder.Build();
            app.UseExceptionHandler();
            // Route before static files so /index.html never bypasses the API marker.
            app.UseRouting();
            app.UseStaticFiles();
            var index = File.ReadAllText(Path.Combine(webRoot, "index.html")).Replace(
                """<meta name="atlas-data" content="static">""",
                """<meta name="atlas-data" content="api">""", StringComparison.Ordinal);
            var methods = new[] { HttpMethods.Get, HttpMethods.Head };
            foreach (var route in new[] { "/", "/index.html" })
                app.MapMethods(route, methods, () => Results.Content(index, "text/html"));
            foreach (var route in new[] { "/web", "/web/index.html" })
                app.MapMethods(route, methods, (HttpRequest request) =>
                    Results.LocalRedirect("/" + request.QueryString));

            app.MapGroup("/api/v1").MapAtlas();
            return app;
        }
    }
}
