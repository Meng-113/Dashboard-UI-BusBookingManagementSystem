import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";

function LoginPage() {
  const { user, login, loading } = useAuth();
  const [credentials, setCredentials] = useState({
    email: "",
    password: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setError("");
  }, [credentials]);

  if (!loading && user) {
    return <Navigate to="/admin" replace />;
  }

  const onInputChange = (event) => {
    const { name, value } = event.target;
    setCredentials((previous) => ({ ...previous, [name]: value }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    try {
      setSubmitting(true);
      setError("");
      await login(credentials);
    } catch (requestError) {
      const message =
        requestError?.response?.data?.message ||
        requestError?.response?.data?.error ||
        "Login failed. Please check your credentials.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-md border-slate-200/80 bg-card/95 shadow-lg backdrop-blur dark:border-slate-800/80">
        <CardHeader className="space-y-3 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950/70">
            <ShieldCheck className="h-6 w-6 text-emerald-600" />
          </div>
          <CardTitle>Admin Login</CardTitle>
          <CardDescription>Sign in with your backend session account.</CardDescription>
        </CardHeader>

        <CardContent>
          <form className="space-y-4" onSubmit={onSubmit}>
            <div className="space-y-1">
              <label className="text-sm font-semibold">Email</label>
              <Input
                type="email"
                name="email"
                placeholder="admin@email.com"
                value={credentials.email}
                onChange={onInputChange}
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-sm font-semibold">Password</label>
              <Input
                type="password"
                name="password"
                placeholder="Your password"
                value={credentials.password}
                onChange={onInputChange}
                required
              />
            </div>

            {error && <p className="rounded-md border border-red-300 bg-red-50 p-2 text-sm text-red-700">{error}</p>}

            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? "Signing in..." : "Sign In"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export default LoginPage;
