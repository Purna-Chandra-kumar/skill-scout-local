import { zodResolver } from "@hookform/resolvers/zod";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Eye, EyeOff, Loader2 } from "lucide-react";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { app } from "@/integrations/app/index";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

type Tab = "customer" | "worker";
type Mode = "login" | "register";

export const Route = createFileRoute("/auth")({
  validateSearch: (search: Record<string, unknown>) => ({
    mode: search.mode === "register" ? ("register" as const) : ("login" as const),
    tab: search.tab === "worker" ? ("worker" as const) : ("customer" as const),
  }),
  head: () => ({
    meta: [
      { title: "Sign in or create your SkillLink AI account" },
      {
        name: "description",
        content:
          "Log in or register as a customer or service professional to book and manage hyperlocal services on SkillLink AI.",
      },
      { property: "og:title", content: "SkillLink AI — Sign in" },
      {
        property: "og:description",
        content: "Access your SkillLink AI customer or professional dashboard.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email").max(255),
  password: z.string().min(6, "Password must be at least 6 characters").max(72),
  remember: z.boolean().optional(),
});

const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, "Enter your full name").max(100),
    email: z.string().trim().email("Enter a valid email").max(255),
    phone: z.string().trim().min(6, "Enter a valid phone number").max(20),
    location: z.string().trim().min(2, "Enter your location").max(120),
    password: z.string().min(6, "Password must be at least 6 characters").max(72),
    confirmPassword: z.string(),
  })
  .refine((v) => v.password === v.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

function AuthPage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>(search.mode);
  const [tab, setTab] = useState<Tab>(search.tab);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) navigate({ to: "/dashboard", replace: true });
    });
  }, [navigate]);

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Brand panel */}
      <aside
        className="relative hidden overflow-hidden p-12 lg:flex lg:flex-col lg:justify-between"
        style={{ backgroundImage: "var(--gradient-hero)" }}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-24 -left-16 size-96 rounded-full opacity-25 blur-3xl"
          style={{ backgroundColor: "var(--accent)" }}
        />
        <div className="relative">
          <Logo />
        </div>
        <div className="relative">
          <h2 className="text-primary-foreground text-4xl leading-tight font-bold tracking-tight">
            Trusted local professionals, one tap away.
          </h2>
          <p className="text-primary-foreground/75 mt-4 max-w-md">
            Verified workers, honest ratings and live chat — SkillLink AI connects customers and
            professionals across the city.
          </p>
          <ul className="text-primary-foreground/80 mt-8 space-y-3 text-sm">
            <li>✓ Identity-verified professionals</li>
            <li>✓ Ratings from real completed bookings</li>
            <li>✓ Secure, tracked payments</li>
          </ul>
        </div>
        <p className="text-primary-foreground/60 relative text-xs">
          © {new Date().getFullYear()} SkillLink AI
        </p>
      </aside>

      {/* Form panel */}
      <div className="bg-background flex items-center justify-center px-4 py-10 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="w-full max-w-md"
        >
          <div className="mb-6 flex justify-center lg:hidden">
            <Logo />
          </div>
          <div className="bg-card rounded-3xl border p-6 shadow-xl sm:p-8">
            <div className="text-center">
              <h1 className="text-2xl font-bold tracking-tight">
                {mode === "login" ? "Welcome back" : "Create your account"}
              </h1>
              <p className="text-muted-foreground mt-1.5 text-sm">
                {mode === "login"
                  ? "Sign in to continue to SkillLink AI"
                  : "Join the intelligent hyperlocal marketplace"}
              </p>
            </div>

            <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)} className="mt-6">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="customer">Customer</TabsTrigger>
                <TabsTrigger value="worker">Worker</TabsTrigger>
              </TabsList>
            </Tabs>

            <motion.div
              key={`${mode}-${tab}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="mt-6"
            >
              {mode === "login" ? (
                <LoginForm role={tab} />
              ) : (
                <RegisterForm role={tab} onDone={() => setMode("login")} />
              )}
            </motion.div>

            <p className="text-muted-foreground mt-6 text-center text-sm">
              {mode === "login" ? "Don't have an account?" : "Already have an account?"}{" "}
              <button
                type="button"
                className="text-accent font-semibold hover:underline"
                onClick={() => setMode(mode === "login" ? "register" : "login")}
              >
                {mode === "login" ? "Create one" : "Sign in"}
              </button>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}


function GoogleButton({ label }: { label: string }) {
  const [loading, setLoading] = useState(false);
  return (
    <Button
      type="button"
      variant="outline"
      className="w-full"
      disabled={loading}
      onClick={async () => {
        setLoading(true);
        const result = await app.auth.signInWithOAuth("google", {
          redirect_uri: window.location.origin,
        });
        if (result.error) {
          toast.error("Google sign-in failed. Please try again.");
          setLoading(false);
          return;
        }
        if (!("redirected" in result && result.redirected)) {
          window.location.href = "/dashboard";
        }
      }}
    >
      {loading ? (
        <Loader2 className="size-4 animate-spin" />
      ) : (
        <svg className="size-4" viewBox="0 0 24 24" aria-hidden>
          <path
            fill="#4285F4"
            d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.7v3h3.9c2.3-2.1 3.5-5.2 3.5-8.9Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.9-3c-1.1.7-2.4 1.2-4 1.2-3.1 0-5.7-2.1-6.6-4.9H1.4v3.1A12 12 0 0 0 12 24Z"
          />
          <path fill="#FBBC05" d="M5.4 14.4a7.2 7.2 0 0 1 0-4.6V6.7H1.4a12 12 0 0 0 0 10.8l4-3.1Z" />
          <path
            fill="#EA4335"
            d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.4 6.7l4 3.1C6.3 6.9 8.9 4.8 12 4.8Z"
          />
        </svg>
      )}
      {label}
    </Button>
  );
}

function LoginForm({ role }: { role: Tab }) {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", remember: true },
  });

  return (
    <form
      className="space-y-4"
      onSubmit={handleSubmit(async (values) => {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: values.email,
          password: values.password,
        });
        if (error) {
          toast.error(error.message);
          return;
        }
        if (data.user && !data.user.email_confirmed_at) {
          await supabase.auth.signOut();
          toast.error("Please verify your email first. Check your inbox for the link.");
          return;
        }
        toast.success(`Signed in as ${role === "worker" ? "professional" : "customer"}`);
        navigate({ to: "/dashboard", replace: true });
      })}

    >
      <div className="space-y-1.5">
        <Label htmlFor="login-email">Email</Label>
        <Input id="login-email" type="email" placeholder="you@example.com" {...register("email")} />
        {errors.email && <p className="text-destructive text-xs">{errors.email.message}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="login-password">Password</Label>
        <div className="relative">
          <Input
            id="login-password"
            type={showPassword ? "text" : "password"}
            placeholder="••••••••"
            className="pr-10"
            {...register("password")}
          />
          <button
            type="button"
            aria-label={showPassword ? "Hide password" : "Show password"}
            onClick={() => setShowPassword((s) => !s)}
            className="text-muted-foreground absolute top-1/2 right-3 -translate-y-1/2"
          >
            {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
        {errors.password && <p className="text-destructive text-xs">{errors.password.message}</p>}
      </div>

      <div className="flex items-center justify-between">
        <label className="flex items-center gap-2 text-sm">
          <Checkbox
            checked={Boolean(watch("remember"))}
            onCheckedChange={(c) => setValue("remember", Boolean(c))}
          />
          Remember me
        </label>
        <Link to="/forgot-password" className="text-primary text-sm font-medium hover:underline">
          Forgot password?
        </Link>
      </div>

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting && <Loader2 className="size-4 animate-spin" />}
        Sign in
      </Button>

      <Divider />
      <GoogleButton label="Continue with Google" />
    </form>
  );
}

function RegisterForm({ role, onDone }: { role: Tab; onDone: () => void }) {
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
  });

  return (
    <form
      className="space-y-4"
      onSubmit={handleSubmit(async (values) => {
        const { error } = await supabase.auth.signUp({
          email: values.email,
          password: values.password,
          options: {
            emailRedirectTo: window.location.origin,
            data: {
              full_name: values.fullName,
              phone: values.phone,
              location: values.location,
              role,
              avatar_url: avatarPreview ?? undefined,
            },
          },
        });
        if (error) {
          toast.error(error.message);
          return;
        }
        toast.success("Account created. Check your email to verify, then sign in.");
        onDone();
      })}
    >
      <div className="flex items-center gap-4">
        <div
          className={cn(
            "bg-muted flex size-14 items-center justify-center overflow-hidden rounded-full border",
          )}
        >
          {avatarPreview ? (
            <img src={avatarPreview} alt="" className="size-full object-cover" />
          ) : (
            <span className="text-muted-foreground text-xs">Photo</span>
          )}
        </div>
        <div>
          <Label htmlFor="avatar" className="text-sm">
            Profile image
          </Label>
          <Input
            id="avatar"
            type="file"
            accept="image/*"
            className="mt-1 text-xs"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              if (file.size > 2 * 1024 * 1024) {
                toast.error("Image must be smaller than 2MB");
                return;
              }
              const reader = new FileReader();
              reader.onload = () => setAvatarPreview(String(reader.result));
              reader.readAsDataURL(file);
            }}
          />
        </div>
      </div>

      <Field label="Full name" error={errors.fullName?.message}>
        <Input placeholder="Jane Doe" {...register("fullName")} />
      </Field>
      <Field label="Email" error={errors.email?.message}>
        <Input type="email" placeholder="you@example.com" {...register("email")} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Phone" error={errors.phone?.message}>
          <Input placeholder="+91 90000 00000" {...register("phone")} />
        </Field>
        <Field label="Location" error={errors.location?.message}>
          <Input placeholder="MVP Colony" {...register("location")} />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Password" error={errors.password?.message}>
          <Input type="password" placeholder="••••••••" {...register("password")} />
        </Field>
        <Field label="Confirm password" error={errors.confirmPassword?.message}>
          <Input type="password" placeholder="••••••••" {...register("confirmPassword")} />
        </Field>
      </div>

      <p className="text-muted-foreground text-xs">
        Registering as{" "}
        <span className="text-foreground font-semibold">
          {role === "worker" ? "a service professional" : "a customer"}
        </span>
        .
      </p>

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting && <Loader2 className="size-4 animate-spin" />}
        Create account
      </Button>

      <Divider />
      <GoogleButton label="Sign up with Google" />
    </form>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
      {error && <p className="text-destructive text-xs">{error}</p>}
    </div>
  );
}

function Divider() {
  return (
    <div className="flex items-center gap-3">
      <span className="bg-border h-px flex-1" />
      <span className="text-muted-foreground text-xs">or</span>
      <span className="bg-border h-px flex-1" />
    </div>
  );
}
