import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";

function SettingsPage() {
  return (
    <Card className="border-slate-200/80 bg-card/95 backdrop-blur dark:border-slate-800/80">
      <CardHeader>
        <CardTitle>Settings</CardTitle>
        <CardDescription>No `/settings` CRUD endpoint found in current backend.</CardDescription>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">
        This page is ready for future backend settings API integration.
      </CardContent>
    </Card>
  );
}

export default SettingsPage;
