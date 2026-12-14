import { Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import {
  Activity,
  ArrowDownLeft,
  ArrowRight,
  Bell,
  CalendarDays,
  Check,
  ChevronDown,
  CreditCard,
  Euro,
  FlaskConical,
  LayoutDashboard,
  LogOut,
  Menu,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Settings,
  Sparkles,
  Trash2,
  Wallet,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useSubscriptions } from "./subscription-provider";
import {
  categories,
  dateLabel,
  daysUntil,
  frequencyLabels,
  isFrequency,
  money,
  monthlyPrice,
  type Subscription,
} from "@/lib/subscriptions";

export type View = "dashboard" | "subscriptions" | "payments" | "settings";
const navigation = [
  { to: "/", label: "Tableau de bord", icon: LayoutDashboard, view: "dashboard" },
  { to: "/abonnements", label: "Mes abonnements", icon: CreditCard, view: "subscriptions" },
  { to: "/paiements", label: "Paiements à venir", icon: CalendarDays, view: "payments" },
  { to: "/parametres", label: "Paramètres", icon: Settings, view: "settings" },
] as const;
const titles = {
  dashboard: "Tableau de bord",
  subscriptions: "Mes abonnements",
  payments: "Paiements à venir",
  settings: "Paramètres",
};
function Brand({ name }: { name: string }) {
  const key = name.toLowerCase().split(" ")[0]?.replace("+", "") ?? "";
  return (
    <span className={`brand-mark brand-${key}`} aria-hidden="true">
      {key === "spotify" ? (
        <Activity size={24} />
      ) : key === "icloud" ? (
        <span>☁</span>
      ) : key === "youtube" ? (
        <span>▶</span>
      ) : key === "xbox" ? (
        <X size={24} />
      ) : (
        name.slice(0, 1)
      )}
    </span>
  );
}

export function SubTrackr({ view }: { view: View }) {
  const store = useSubscriptions();
  const [collapsed, setCollapsed] = useState(true);
  const [desktopCollapsed, setDesktopCollapsed] = useState(false);
  const [editing, setEditing] = useState<Subscription | "new" | null>(null);
  const [deleting, setDeleting] = useState<Subscription | null>(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Toutes les catégories");
  const [notifications, setNotifications] = useState(false);
  const [chartPeriod, setChartPeriod] = useState("6");
  const [settingsName, setSettingsName] = useState(store.displayName);
  const [settingsCurrency, setSettingsCurrency] = useState(store.currency);
  const current = store.subscriptions.filter((s) => s.currency === store.currency);
  const total = current.reduce((sum, s) => sum + monthlyPrice(s), 0);
  const upcoming = store.subscriptions
    .filter((s) => daysUntil(s.renewal) >= 0)
    .sort((a, b) => a.renewal.localeCompare(b.renewal));
  const filtered = store.subscriptions.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) &&
      (category === "Toutes les catégories" || s.category === category),
  );
  const byRenewal = [...store.subscriptions].sort((a, b) => a.renewal.localeCompare(b.renewal));
  const collapseClass = desktopCollapsed ? "collapsed" : "";
  return (
    <div className={`app-shell ${collapseClass} ${collapsed ? "max-md:collapsed" : ""}`}>
      <aside className={`app-sidebar ${collapsed ? "mobile-closed" : ""}`}>
        <div className="flex h-24 items-center gap-3 px-6">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Wallet size={21} />
          </div>
          <span className="sidebar-label text-xl font-extrabold">
            SubTrackr<span className="text-brand-purple">.</span>
          </span>
        </div>
        <div className="sidebar-details mx-5 mb-7 flex items-center gap-3 rounded-md border border-border p-3">
          <span className="grid size-8 place-items-center rounded-md bg-accent text-sm font-bold text-primary">
            {store.displayName.slice(0, 1)}
          </span>
          <div className="min-w-0 flex-1">
            <div className="truncate text-xs font-bold">Espace personnel</div>
            <div className="mt-1 truncate text-[11px] text-muted-foreground">{store.user.email}</div>
          </div>
          <ChevronDown size={14} />
        </div>
        <div className="sidebar-details px-7 pb-3 text-[10px] font-bold uppercase text-muted-foreground">
          Votre espace
        </div>
        <nav className="px-4" aria-label="Navigation principale">
          {navigation.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`nav-item ${view === item.view ? "active" : ""}`}
              onClick={() => setCollapsed(true)}
              title={item.label}
            >
              <item.icon size={18} />
              <span className="sidebar-label">{item.label}</span>
              {item.view === "subscriptions" && (
                <span className="sidebar-label ml-auto rounded bg-card px-1.5 py-0.5 text-[10px]">
                  {store.subscriptions.length}
                </span>
              )}
            </Link>
          ))}
        </nav>
        <div className="sidebar-details mx-5 mt-auto mb-5 rounded-lg border border-border bg-background p-4">
          <span className="mb-3 flex size-8 items-center justify-center rounded-md bg-accent text-brand-purple">
            <Sparkles size={17} />
          </span>
          <div className="text-xs font-bold">Moins d’oublis. Plus de contrôle.</div>
          <p className="mt-2 text-[11px] leading-5 text-muted-foreground">
            Gardez un œil sur vos abonnements et votre budget.
          </p>
        </div>
        <div className="flex items-center gap-3 border-t border-border px-5 py-5">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent text-xs font-bold">
            {store.displayName
              .split(" ")
              .map((n) => n[0])
              .join("")
              .slice(0, 2)}
          </span>
          <div className="sidebar-label min-w-0 flex-1">
            <p className="truncate text-xs font-bold">{store.displayName}</p>
            <p className="mt-1 text-[10px] text-muted-foreground">Espace personnel</p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="sidebar-label text-muted-foreground"
            aria-label="Se déconnecter"
            title="Se déconnecter"
            onClick={() => {
              setCollapsed(true);
              void store.signOut();
            }}
          >
            <LogOut size={18} />
          </Button>
        </div>
      </aside>
      <div className="app-main">
        <header className="flex h-[72px] items-center justify-between border-b border-border bg-card px-5 md:px-9">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              className="hidden md:inline-flex"
              title="Réduire le menu"
              aria-label="Réduire le menu"
              onClick={() => setDesktopCollapsed(!desktopCollapsed)}
            >
              <Menu size={18} />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              aria-label="Ouvrir le menu"
              onClick={() => setCollapsed(!collapsed)}
            >
              <Menu />
            </Button>
            <span className="text-xs text-muted-foreground">
              Mon espace <span className="mx-3">/</span>
              <span className="font-medium text-foreground">{titles[view]}</span>
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-1.5 rounded-md border border-border px-2 py-1 text-[10px] font-semibold text-muted-foreground sm:flex">
              <FlaskConical size={12} />
              DÉMO
            </span>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Afficher les notifications"
              onClick={() => setNotifications(true)}
            >
              <Bell size={18} />
            </Button>
            <Link
              to="/parametres"
              className="grid size-8 place-items-center rounded-full bg-accent text-xs font-bold"
              aria-label="Mon compte"
            >
              {store.displayName.slice(0, 1)}
            </Link>
          </div>
        </header>
        <main className="mx-auto max-w-[1440px] px-5 py-7 md:px-9 md:py-9">
          <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="mb-1 text-xs text-muted-foreground">
                {view === "dashboard"
                  ? `Bonjour ${store.displayName.split(" ")[0]} 👋`
                  : "Votre espace personnel"}
              </div>
              <h1 className="text-2xl font-extrabold md:text-[28px]">{titles[view]}</h1>
              <p className="mt-2 text-xs text-muted-foreground">
                {view === "dashboard"
                  ? "Tous vos abonnements. Une vue d’ensemble, l’esprit tranquille."
                  : view === "subscriptions"
                    ? "Retrouvez et gérez tous vos abonnements en un seul endroit."
                    : view === "payments"
                      ? "Anticipez vos prochains prélèvements, sans mauvaise surprise."
                      : "Un espace qui vous ressemble."}
              </p>
            </div>
            {view !== "settings" && (
              <Button onClick={() => setEditing("new")}>
                <Plus size={16} />
                Ajouter un abonnement
              </Button>
            )}
          </div>
          <div className="mb-6 flex items-center gap-2 text-[11px] text-muted-foreground">
            <FlaskConical size={14} />
            <span>
              {store.loading ? "Chargement de vos abonnements…" : "Vos abonnements sont enregistrés dans votre compte."}
            </span>
          </div>
          {view === "dashboard" && (
            <>
              <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <Stat
                  label="Dépenses mensuelles"
                  value={money(total, store.currency)}
                  icon={Euro}
                  note="Équivalent mensuel"
                />
                <Stat
                  label="Dépenses annuelles"
                  value={money(total * 12, store.currency)}
                  icon={Wallet}
                  note="Projection sur 12 mois"
                />
                <Stat
                  label="Total des abonnements"
                  value={String(store.subscriptions.length).padStart(2, "0")}
                  icon={CreditCard}
                  note={`${new Set(store.subscriptions.map((s) => s.category)).size} catégories différentes`}
                />
                <Stat
                  label="Prochain renouvellement"
                  value={upcoming[0] ? upcoming[0].name : "—"}
                  icon={CalendarDays}
                  note={
                    upcoming[0]
                      ? `${dateLabel(upcoming[0].renewal)} · ${money(upcoming[0].price, upcoming[0].currency)}`
                      : "Aucun renouvellement prévu"
                  }
                />
              </div>
              <div className="mb-6 grid gap-5 xl:grid-cols-[1.7fr_1fr]">
                <section className="surface p-5 md:p-6">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h2 className="text-sm font-bold">Évolution des dépenses</h2>
                      <p className="mt-1.5 text-[11px] text-muted-foreground">
                        Projection mensuelle de vos abonnements actuels
                      </p>
                    </div>
                    <label className="field">
                      <span className="sr-only">Période du graphique</span>
                      <select value={chartPeriod} onChange={(e) => setChartPeriod(e.target.value)}>
                        <option value="6">6 mois</option>
                        <option value="12">12 mois</option>
                      </select>
                    </label>
                  </div>
                  <div className="mt-5 flex items-center gap-3">
                    <span className="text-2xl font-extrabold">{money(total, store.currency)}</span>
                    <span className="rounded bg-positive-soft px-2 py-1 text-[10px] font-semibold text-positive">
                      Budget mensuel
                    </span>
                  </div>
                  <SpendingChart
                    total={total}
                    period={Number(chartPeriod)}
                    currency={store.currency}
                  />
                  <div className="flex items-center justify-center gap-2 text-[10px] text-muted-foreground">
                    <span className="size-2 rounded-full bg-brand-purple" />
                    Dépenses prévues · {store.currency}
                  </div>
                </section>
                <section className="surface p-5 md:p-6">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold">Par catégorie</h2>
                    <MoreHorizontal size={17} className="text-muted-foreground" />
                  </div>
                  <p className="mt-1.5 text-[11px] text-muted-foreground">
                    La répartition de votre budget mensuel
                  </p>
                  <div className="mt-7 space-y-5">
                    {categories.map((cat) => {
                      const value = current
                        .filter((s) => s.category === cat)
                        .reduce((sum, s) => sum + monthlyPrice(s), 0);
                      return (
                        <div key={cat}>
                          <div className="mb-2 flex justify-between text-xs">
                            <span className="font-medium">{cat}</span>
                            <span className="font-semibold">
                              {money(value, store.currency)}{" "}
                              <span className="ml-2 font-normal text-muted-foreground">
                                {total ? Math.round((value / total) * 100) : 0}%
                              </span>
                            </span>
                          </div>
                          <div className="category-track">
                            <div
                              className="category-bar"
                              data-category={cat}
                              style={{ width: `${total ? (value / total) * 100 : 0}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              </div>
              <div className="grid gap-5 xl:grid-cols-[1.7fr_1fr]">
                <section className="surface overflow-hidden">
                  <div className="flex items-center justify-between gap-2 p-5 md:p-6">
                    <div>
                      <h2 className="text-sm font-bold">Mes abonnements</h2>
                      <p className="mt-1.5 text-[11px] text-muted-foreground">
                        Vos abonnements, du prochain renouvellement au plus lointain
                      </p>
                    </div>
                    <Button asChild variant="ghost" size="sm">
                      <Link to="/abonnements">
                        Tout voir <ArrowRight size={14} />
                      </Link>
                    </Button>
                  </div>
                  <SubscriptionTable
                    subscriptions={byRenewal.slice(0, 6)}
                    onEdit={setEditing}
                    onDelete={setDeleting}
                    compact
                  />
                </section>
                <section className="surface p-5 md:p-6">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold">À venir cette semaine</h2>
                    <CalendarDays size={17} className="text-muted-foreground" />
                  </div>
                  <div className="mt-5 space-y-5">
                    {upcoming
                      .filter((s) => daysUntil(s.renewal) <= 7)
                      .slice(0, 3)
                      .map((s) => (
                        <PaymentRow key={s.id} subscription={s} />
                      ))}
                    {upcoming.filter((s) => daysUntil(s.renewal) <= 7).length === 0 && (
                      <p className="py-8 text-center text-xs text-muted-foreground">
                        Aucun paiement cette semaine.
                      </p>
                    )}
                  </div>
                  <Button asChild variant="outline" className="mt-6 w-full" size="sm">
                    <Link to="/paiements">
                      Tous les paiements <ArrowRight size={14} />
                    </Link>
                  </Button>
                </section>
              </div>
            </>
          )}
          {view === "subscriptions" && (
            <section className="surface overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 p-5">
                <div className="flex items-center gap-2 rounded-md border border-input px-3">
                  <Search size={16} className="text-muted-foreground" />
                  <input
                    className="w-full min-w-0 bg-transparent py-2.5 text-xs outline-none"
                    aria-label="Rechercher un abonnement"
                    placeholder="Rechercher un abonnement…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
                <label className="field">
                  <span className="sr-only">Filtrer par catégorie</span>
                  <select value={category} onChange={(e) => setCategory(e.target.value)}>
                    <option>Toutes les catégories</option>
                    {categories.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </label>
              </div>
              <SubscriptionTable
                subscriptions={filtered}
                onEdit={setEditing}
                onDelete={setDeleting}
              />
            </section>
          )}
          {view === "payments" && (
            <section className="surface p-5 md:p-7">
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-sm font-bold">Vos prochaines échéances</h2>
                <span className="text-xs text-muted-foreground">{upcoming.length} paiements</span>
              </div>
              <div className="grid gap-5 md:grid-cols-2">
                {upcoming.map((s) => (
                  <div key={s.id} className="border-b border-border pb-5">
                    <PaymentRow subscription={s} />
                    <div className="mt-3 flex justify-between text-[11px] text-muted-foreground">
                      <span>
                        {new Date(s.renewal + "T12:00:00").toLocaleDateString("fr-FR", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}
                      </span>
                      <span>
                        Facturation{" "}
                        {
                          {
                            weekly: "hebdomadaire",
                            monthly: "mensuelle",
                            quarterly: "trimestrielle",
                            yearly: "annuelle",
                          }[s.frequency]
                        }
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              {!upcoming.length && (
                <p className="py-12 text-center text-sm text-muted-foreground">
                  Aucun paiement à venir.
                </p>
              )}
            </section>
          )}
          {view === "settings" && (
            <div className="max-w-2xl">
              <form
                className="surface p-6"
                onSubmit={(e) => {
                  e.preventDefault();
                  store.setPreferences(settingsName.trim(), settingsCurrency);
                  toast.success("Préférences mises à jour.");
                }}
              >
                <h2 className="text-sm font-bold">Profil et préférences</h2>
                <p className="mt-2 text-xs text-muted-foreground">
                  Les préférences sont conservées pendant votre visite uniquement.
                </p>
                <div className="mt-6 space-y-5">
                  <label className="field">
                    Nom d’affichage
                    <input
                      required
                      maxLength={50}
                      value={settingsName}
                      onChange={(e) => setSettingsName(e.target.value)}
                      pattern=".*\S.*"
                    />
                  </label>
                  <label className="field">
                    Devise préférée
                    <select
                      value={settingsCurrency}
                      onChange={(e) => setSettingsCurrency(e.target.value)}
                    >
                      <option value="EUR">Euro (EUR)</option>
                      <option value="USD">Dollar américain (USD)</option>
                      <option value="GBP">Livre sterling (GBP)</option>
                      <option value="CHF">Franc suisse (CHF)</option>
                    </select>
                  </label>
                  <p className="text-xs leading-5 text-muted-foreground">
                    Les totaux incluent uniquement les abonnements dans la devise choisie. Aucun
                    taux de change n’est appliqué.
                  </p>
                  <Button type="submit">
                    <Check size={16} />
                    Enregistrer les préférences
                  </Button>
                </div>
              </form>
              <section className="surface mt-5 p-6">
                <h2 className="text-sm font-bold">Votre compte</h2>
                <div className="mt-5 flex items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-full bg-accent font-bold">
                    {store.displayName.slice(0, 1)}
                  </span>
                  <div>
                    <p className="text-sm font-semibold">{store.displayName}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {store.user.email}
                    </p>
                  </div>
                </div>
                <Button variant="outline" className="mt-5" onClick={() => void store.signOut()}>
                  Se déconnecter
                </Button>
              </section>
            </div>
          )}
          {view === "dashboard" && (
            <p className="mt-5 text-[10px] text-muted-foreground">
              Totaux en {store.currency} uniquement, sans conversion. Les projections ne constituent
              pas un historique de paiements.
            </p>
          )}
          <footer className="mt-8 flex items-center justify-between border-t border-border pt-5 text-[10px] text-muted-foreground">
            <span>© 2026 SubTrackr</span>
            <span>Un peu moins d’abonnements, un peu plus de sérénité.</span>
          </footer>
        </main>
      </div>
      <SubscriptionForm editing={editing} onClose={() => setEditing(null)} />
      <Dialog
        open={!!deleting}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
      >
        <DialogContent className="max-w-[calc(100%-2rem)] sm:max-w-md">
          <DialogTitle>Supprimer cet abonnement ?</DialogTitle>
          <DialogDescription>
            {deleting?.name} sera définitivement supprimé de votre compte.
          </DialogDescription>
          <div className="mt-2 flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDeleting(null)}>
              Annuler
            </Button>
            <Button
              variant="destructive"
              onClick={async () => {
                if (!deleting) return;
                const error = await store.remove(deleting.id);
                setDeleting(null);
                if (error) toast.error(error);
                else toast.success("Abonnement supprimé.");
              }}
            >
              Supprimer
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      <Dialog open={notifications} onOpenChange={setNotifications}>
        <DialogContent className="max-w-[calc(100%-2rem)] sm:max-w-md">
          <DialogTitle>Vos notifications</DialogTitle>
          <DialogDescription>Les échéances des 7 prochains jours.</DialogDescription>
          <div className="space-y-5">
            {upcoming
              .filter((s) => daysUntil(s.renewal) <= 7)
              .map((s) => (
                <PaymentRow key={s.id} subscription={s} />
              ))}
            {!upcoming.some((s) => daysUntil(s.renewal) <= 7) && (
              <p className="text-sm text-muted-foreground">
                Vous êtes à jour, aucun paiement imminent.
              </p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Stat({
  label,
  value,
  icon: Icon,
  note,
}: {
  label: string;
  value: string;
  icon: typeof Euro;
  note: string;
}) {
  return (
    <section className="surface p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-[11px] font-semibold text-muted-foreground">{label}</h2>
        <span className="grid size-8 place-items-center rounded-md bg-accent text-primary">
          <Icon size={16} />
        </span>
      </div>
      <p className="mt-3 text-[28px] font-extrabold">{value}</p>
      <p className="mt-2 flex items-center gap-1.5 text-[10px] text-muted-foreground">
        <ArrowDownLeft size={12} className="text-positive" />
        {note}
      </p>
    </section>
  );
}
function SpendingChart({
  total,
  period,
  currency,
}: {
  total: number;
  period: number;
  currency: string;
}) {
  const max = Math.max(150, Math.ceil(total / 50) * 50);
  const y = 170 - (total / max) * 140;
  const months = Array.from({ length: period }, (_, i) =>
    new Date(2026, 11 + i, 1).toLocaleDateString("fr-FR", { month: "short" }),
  );
  return (
    <div className="mt-3">
      <svg
        viewBox="0 0 600 215"
        className="w-full"
        role="img"
        aria-label={`Projection stable sur ${period} mois, ${total.toFixed(2)} par mois`}
      >
        <title>Projection des dépenses mensuelles</title>
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <line x1="42" x2="580" y1={30 + i * 47} y2={30 + i * 47} className="chart-grid" />
            <text x="0" y={34 + i * 47} fill="var(--muted-foreground)" fontSize="10">
              {Math.round(max - (i * max) / 3)} {currency}
            </text>
          </g>
        ))}
        <path d={`M42 ${y} L580 ${y} L580 171 L42 171 Z`} className="chart-area" />
        <path d={`M42 ${y} L580 ${y}`} className="chart-line" />
        {months.map((month, i) => (
          <g key={i}>
            <circle cx={42 + (i * 538) / (period - 1)} cy={y} r="4" className="chart-dot" />
            <text
              x={42 + (i * 538) / (period - 1)}
              y="199"
              textAnchor="middle"
              fontSize="10"
              fill="var(--muted-foreground)"
            >
              {month}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
function PaymentRow({ subscription: s }: { subscription: Subscription }) {
  const days = daysUntil(s.renewal);
  return (
    <div className="flex items-center gap-3">
      <Brand name={s.name} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-bold">{s.name}</p>
        <p className="mt-1 text-[10px] text-muted-foreground">
          {dateLabel(s.renewal)} <span className="mx-1">·</span>
          {days === 0 ? "Aujourd’hui" : days === 1 ? "Demain" : `Dans ${days} jours`}
        </p>
      </div>
      <span className="text-xs font-bold">{money(s.price, s.currency)}</span>
    </div>
  );
}
function SubscriptionTable({
  subscriptions,
  onEdit,
  onDelete,
  compact = false,
}: {
  subscriptions: Subscription[];
  onEdit: (s: Subscription) => void;
  onDelete: (s: Subscription) => void;
  compact?: boolean;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead className="border-y border-border bg-background text-[10px] font-medium text-muted-foreground">
          <tr>
            <th className="px-5 py-3">Abonnement</th>
            <th className="hidden px-3 py-3 sm:table-cell">Catégorie</th>
            <th className="px-3 py-3">Montant</th>
            <th className="hidden px-3 py-3 lg:table-cell">Prochain paiement</th>
            <th className="px-3 py-3">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {subscriptions.map((s) => (
            <tr key={s.id} className="border-b border-border last:border-b-0">
              <td className="px-5 py-4">
                <div className="flex items-center gap-3">
                  <Brand name={s.name} />
                  <div>
                    <p className="max-w-[150px] break-words font-bold">{s.name}</p>
                    <p className="mt-1 text-[10px] text-muted-foreground">
                      {s.description || "Abonnement personnel"}
                    </p>
                  </div>
                </div>
              </td>
              <td className="hidden px-3 py-4 sm:table-cell">
                <span className="rounded bg-muted px-2 py-1 text-[10px] text-muted-foreground">
                  {s.category}
                </span>
              </td>
              <td className="whitespace-nowrap px-3 py-4">
                <p className="font-bold">{money(s.price, s.currency)}</p>
                <p className="mt-1 text-[10px] text-muted-foreground">
                  / {frequencyLabels[s.frequency]}
                </p>
              </td>
              <td className="hidden px-3 py-4 text-muted-foreground lg:table-cell">
                {dateLabel(s.renewal)}
              </td>
              <td className="px-2 py-4">
                <div className="flex">
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={`Modifier ${s.name}`}
                    title={`Modifier ${s.name}`}
                    onClick={() => onEdit(s)}
                  >
                    <Pencil size={14} />
                  </Button>
                  {!compact && (
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label={`Supprimer ${s.name}`}
                      title={`Supprimer ${s.name}`}
                      onClick={() => onDelete(s)}
                    >
                      <Trash2 size={14} />
                    </Button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {subscriptions.length === 0 && (
        <div className="py-14 text-center">
          <CreditCard className="mx-auto mb-3 text-muted-foreground" size={26} />
          <p className="text-sm font-semibold">Aucun abonnement trouvé</p>
          <p className="mt-2 text-xs text-muted-foreground">
            Ajoutez un abonnement ou modifiez vos filtres.
          </p>
        </div>
      )}
    </div>
  );
}
function SubscriptionForm({
  editing,
  onClose,
}: {
  editing: Subscription | "new" | null;
  onClose: () => void;
}) {
  const { save, currency } = useSubscriptions();
  const item = editing && editing !== "new" ? editing : null;
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name")).trim();
    if (!name) return void toast.error("Indiquez le nom du service.");
    const price = Number(data.get("price"));
    if (!Number.isFinite(price) || price <= 0)
      return void toast.error("Indiquez un prix supérieur à 0.");
    const frequency = data.get("frequency");
    if (!isFrequency(frequency)) return void toast.error("Choisissez une fréquence de paiement.");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(data.get("renewal"))))
      return void toast.error("Indiquez la date du prochain renouvellement.");
    const error = await save({
      id: item?.id ?? "",
      name,
      price,
      category: String(data.get("category")),
      currency: String(data.get("currency")),
      frequency,
      renewal: String(data.get("renewal")),
      description: String(data.get("description")).trim(),
      created: item?.created ?? "",
    }, !item);
    if (error) {
      toast.error(error);
      return;
    }
    toast.success(item ? "Abonnement mis à jour." : "Abonnement ajouté.");
    onClose();
  }
  return (
    <Dialog
      open={editing !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-h-[90dvh] max-w-[calc(100%-2rem)] overflow-y-auto sm:max-w-lg">
        <DialogTitle>{item ? "Modifier l’abonnement" : "Ajouter un abonnement"}</DialogTitle>
        <DialogDescription>Renseignez les détails de votre abonnement.</DialogDescription>
        <form key={item?.id ?? "new"} onSubmit={submit} className="mt-2 space-y-4">
          <label className="field">
            Nom du service
            <input
              name="name"
              placeholder="Ex. Netflix, Spotify…"
              defaultValue={item?.name}
              required
              maxLength={60}
              pattern=".*\S.*"
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="field">
              Catégorie
              <select name="category" defaultValue={item?.category ?? "Streaming"}>
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label className="field">
              Fréquence
              <select name="frequency" defaultValue={item?.frequency ?? "monthly"}>
                <option value="weekly">Hebdomadaire</option>
                <option value="monthly">Mensuelle</option>
                <option value="quarterly">Trimestrielle</option>
                <option value="yearly">Annuelle</option>
              </select>
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="field">
              Prix
              <input
                type="number"
                name="price"
                min="0.01"
                max="999999"
                step="0.01"
                required
                placeholder="0,00"
                defaultValue={item?.price}
              />
            </label>
            <label className="field">
              Devise
              <select name="currency" defaultValue={item?.currency ?? currency}>
                <option value="EUR">EUR · Euro</option>
                <option value="USD">USD · Dollar</option>
                <option value="GBP">GBP · Livre</option>
                <option value="CHF">CHF · Franc</option>
              </select>
            </label>
          </div>
          <label className="field">
            Prochaine date de renouvellement
            <input
              type="date"
              name="renewal"
              required
              defaultValue={item?.renewal ?? new Date().toLocaleDateString("sv-SE")}
            />
          </label>
          <label className="field">
            Description <span className="font-normal text-muted-foreground">(facultative)</span>
            <textarea
              name="description"
              rows={2}
              maxLength={300}
              placeholder="Forfait, détails…"
              defaultValue={item?.description}
            />
          </label>
          <div className="flex justify-end gap-2 pt-3">
            <Button type="button" variant="outline" onClick={onClose}>
              Annuler
            </Button>
            <Button type="submit">{item ? "Enregistrer" : "Ajouter l’abonnement"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
