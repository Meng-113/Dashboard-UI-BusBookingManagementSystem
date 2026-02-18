import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";

function TripsPage() {
  return (
    <Card className="border-slate-200/80 bg-card/95 backdrop-blur dark:border-slate-800/80">
      <CardHeader>
        <CardTitle>Trips</CardTitle>
        <CardDescription>Backend currently exposes trip search endpoint only.</CardDescription>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">
        Use `GET /trips/search` with query params:
        <br />
        `origin_id`, `destination_id`, `date`, and optional filters.
      </CardContent>
    </Card>
  );
}

export default TripsPage;
