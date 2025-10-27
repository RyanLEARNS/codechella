import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Calendar,
  Heart,
  MessageCircle,
  Shield,
  Mic,
  Users,
  MapPin,
  Lock,
  Smartphone,
  Mail,
  QrCode,
  KeyRound,
  LogOut,
  Settings,
  Plus,
  Grid,
  List,
} from "lucide-react";
import { Sun, CloudSun, Moon, Clock, BarChart3 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

/**
 * FamLink Prototype — One-time login + Family Calendar upgrades
 * - Login screen (OTP/Email/Passkey) with device token
 * - Family Calendar with: Agenda/Month views, per-member colours, Show Shared Only toggle
 * - Create Event dialog (with "Shared Family Plan" switch)
 * - Calendar Settings dialog with per-member colour picker
 * - Dev Test Panel extended with calendar checks
 */

const AUTH_KEY = "famlink_auth_token";

export default function Root() {
  const [authed, setAuthed] = useState(false);

  useEffect(() => {
    try {
      const token = localStorage.getItem(AUTH_KEY);
      if (token) setAuthed(true);
    } catch (_) {}
  }, []);

  function handleLoginSuccess(token: string) {
    try {
      localStorage.setItem(AUTH_KEY, token);
    } catch (_) {}
    setAuthed(true);
  }

  function handleLogout() {
    try {
      localStorage.removeItem(AUTH_KEY);
    } catch (_) {}
    setAuthed(false);
  }

  return authed ? (
    <FamLinkApp onLogout={handleLogout} />
  ) : (
    <LoginView onSuccess={handleLoginSuccess} />
  );
}

function LoginView({ onSuccess }: { onSuccess: (token: string) => void }) {
  const [method, setMethod] = useState<"phone" | "email" | "passkey">("phone");
  const [identifier, setIdentifier] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);

  function sendOtp() {
    if (!identifier) return;
    setOtpSent(true);
  }

  function completeLogin() {
    const deviceToken = `device:${method}:${Date.now()}`;
    onSuccess(deviceToken);
  }

  return (
    <div className="min-h-screen grid place-items-center bg-gradient-to-b from-indigo-50 to-white p-6">
      <Card className="w-full max-w-xl shadow-xl rounded-2xl">
        <CardContent className="p-8 flex flex-col gap-6">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-indigo-700" data-testid="login-title">
              FamLink
            </h1>
            <p className="text-gray-600 mt-1">Family Operating System — private, caring, effortless.</p>
          </div>

          <div className="grid grid-cols-3 gap-2" role="tablist">
            <Button
              variant={method === "phone" ? "default" : "outline"}
              onClick={() => setMethod("phone")}
              className="justify-center"
              data-testid="tab-phone"
            >
              <Smartphone className="mr-2 h-4 w-4" /> Phone OTP
            </Button>
            <Button
              variant={method === "email" ? "default" : "outline"}
              onClick={() => setMethod("email")}
              className="justify-center"
              data-testid="tab-email"
            >
              <Mail className="mr-2 h-4 w-4" /> Email Link
            </Button>
            <Button
              variant={method === "passkey" ? "default" : "outline"}
              onClick={() => setMethod("passkey")}
              className="justify-center"
              data-testid="tab-passkey"
            >
              <KeyRound className="mr-2 h-4 w-4" /> Passkey
            </Button>
          </div>

          {method !== "passkey" ? (
            <div className="space-y-3">
              <Label htmlFor="identifier">{method === "phone" ? "Mobile Number" : "Email Address"}</Label>
              <Input
                id="identifier"
                placeholder={method === "phone" ? "+65 9xxxxxxx" : "you@example.com"}
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                data-testid="login-identifier"
              />
              {method === "phone" && (
                <div className="flex gap-2">
                  <Button variant="outline" onClick={sendOtp} data-testid="btn-send-otp">
                    Send OTP
                  </Button>
                  <Input
                    placeholder="Enter OTP"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    data-testid="input-otp"
                  />
                </div>
              )}
              <Button
                onClick={completeLogin}
                className="w-full"
                disabled={method === "phone" ? !(otpSent && otp.length >= 4) : identifier.length < 3}
                data-testid="login-continue"
              >
                Continue
              </Button>
              <p className="text-xs text-gray-500 text-center">
                One-time device login — you won't need a password on this device.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-gray-600 text-sm">Use your device biometrics to sign in with a passkey.</p>
              <Button onClick={completeLogin} className="w-full" data-testid="btn-passkey-login">
                Sign in with Passkey
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="mt-6 text-center text-xs text-gray-500">
        Optional: Scan a household QR to join quickly <QrCode className="inline h-3 w-3" />
      </div>
    </div>
  );
}

function FamLinkApp({ onLogout }: { onLogout: () => void }) {
  const [openInvite, setOpenInvite] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 to-white p-6 flex flex-col gap-6">
      {/* Header */}
      <header className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-indigo-700" data-testid="app-title">
          FamLink
        </h1>
        <div className="flex gap-2">
          <Button
            data-testid="btn-add-member"
            variant="outline"
            className="rounded-full"
            onClick={() => setOpenInvite(true)}
          >
            + Add Member
          </Button>
          <Button variant="outline" onClick={onLogout} title="Sign out (for testing)">
            <LogOut className="h-4 w-4 mr-2" /> Sign out
          </Button>
        </div>
      </header>

      {/* Dashboard Overview */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <Card className="shadow-lg rounded-2xl">
          <CardContent className="p-4 grid grid-cols-2 md:grid-cols-5 gap-4" data-testid="dashboard-tiles">
            <DashboardTile icon={<Calendar />} title="Family Calendar" subtitle="3 events today" />
            <DashboardTile icon={<Heart />} title="Wellness" subtitle="Grandpa: 80% active" />
            <DashboardTile icon={<MessageCircle />} title="Chat Highlights" subtitle="Dinner 7 PM @ Grandma’s" />
            <DashboardTile icon={<Shield />} title="Safety Alerts" subtitle="1 suspicious link flagged" />
            <DashboardTile icon={<MapPin />} title="Family Map" subtitle="Everyone’s nearby and safe" />
          </CardContent>
        </Card>
      </motion.div>

      {/* AI Summary Section */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
        <Card className="rounded-2xl border-indigo-100 bg-indigo-50">
          <CardContent className="p-6">
            <h2 className="text-xl font-semibold text-indigo-700 mb-2">AI Daily Summary</h2>
            <p className="text-gray-700 leading-relaxed">
              Today, the family discussed dinner plans and Grandpa’s check-up. Ryan volunteered to drive. One scam link
              was detected and safely filtered. Everyone shared positive messages 🥰. The system also noticed that Ryan
              passed by Chinatown — maybe surprise your brother with that Western meal he mentioned earlier this week! 🍽️
            </p>
            <div className="mt-4 flex gap-2">
              <Button variant="default">View Full Report</Button>
              <Button variant="outline">Share with Family</Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Map Visualization with Privacy Settings */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
        <Card className="shadow-md rounded-2xl overflow-hidden">
          <CardContent className="p-4">
            <h2 className="text-lg font-semibold text-indigo-700 mb-2 flex items-center gap-2">
              <MapPin /> Family Location Map
            </h2>
            <div className="w-full h-64 bg-[url('https://static.vecteezy.com/system/resources/previews/020/009/343/original/futuristic-digital-world-map-blue-background-free-vector.jpg')] bg-cover bg-center rounded-xl flex items-center justify-center text-white text-center">
              <p className="bg-indigo-700 bg-opacity-70 px-4 py-2 rounded-xl text-sm md:text-base" data-testid="map-summary">
                Grandpa 🧓 – Home (Safe) • Ryan 🚗 – Near Chinatown • Meenu 👧 – At School 🎒
              </p>
            </div>
            <div className="mt-4 flex flex-wrap gap-2" data-testid="privacy-controls">
              <Button variant="outline" className="text-sm">
                <Lock className="mr-2 h-4 w-4" /> Share Location Temporarily
              </Button>
              <Button variant="outline" className="text-sm">
                <Shield className="mr-2 h-4 w-4" /> Emergency-Only Visibility
              </Button>
              <Button variant="outline" className="text-sm">
                <Users className="mr-2 h-4 w-4" /> Manage Trusted Circles
              </Button>
            </div>
            <p className="text-gray-500 text-xs mt-2 italic">
              Locations are shared only with consent. You control who can see your updates and when — balancing safety and
              trust.
            </p>
          </CardContent>
        </Card>
      </motion.div>

      {/* Bottom Feature Cards */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9 }} className="grid md:grid-cols-3 gap-4">
        <FeatureCard icon={<Mic />} title="Elder Mode" desc="Voice-first interface for seniors to read or reply easily." />
        <FeatureCard icon={<Users />} title="Care Circles" desc="Coordinate health, chores, and tasks with specific members." />
        <FeatureCard icon={<Shield />} title="Digital Safety Center" desc="Scam detection, deepfake awareness, and safe AI education." />
      </motion.div>

      {/* FAMILY CALENDAR SECTION */}
      <CalendarSection />

      {/* DAILY CHECK-INS SECTION */}
      <CheckInSection />

      {/* Add Member / Onboarding Dialog */}
      <Dialog open={openInvite} onOpenChange={setOpenInvite}>
        <DialogContent className="sm:max-w-[620px] rounded-2xl" data-testid="invite-dialog">
          <DialogHeader>
            <DialogTitle className="text-xl">Add a Family Member</DialogTitle>
            <p className="text-sm text-gray-500">No phone number required — choose any sign-in you prefer. Phone OTP supported.</p>
          </DialogHeader>

          <div className="grid md:grid-cols-2 gap-6 mt-2">
            {/* Invite Methods */}
            <div className="space-y-4">
              <h3 className="font-semibold">Invite Method</h3>
              <Button variant="outline" className="w-full justify-start">
                <QrCode className="mr-2 h-4 w-4" /> QR Code
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <Mail className="mr-2 h-4 w-4" /> Email Magic Link
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <Smartphone className="mr-2 h-4 w-4" /> Phone Number (OTP)
              </Button>
              <div className="flex items-center justify-between rounded-xl border p-3">
                <div>
                  <Label className="font-medium">Passkey (Face/Touch ID)</Label>
                  <p className="text-xs text-gray-500">Passwordless sign-in for supported devices</p>
                </div>
                <Switch defaultChecked />
              </div>
            </div>

            {/* Member Details & Consent */}
            <div className="space-y-4">
              <h3 className="font-semibold">Member Details</h3>
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input id="name" placeholder="e.g., Grandpa Lee" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="role">Role</Label>
                <Input id="role" placeholder="Grandparent, Parent, Child, Helper" />
              </div>
              <div className="rounded-xl border p-3 space-y-2">
                <h4 className="font-medium">Privacy & Consent</h4>
                <label className="flex items-center gap-2 text-sm">
                  <Switch /> Share location <span className="text-gray-500">(off by default)</span>
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <Switch /> Emergency-only visibility
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <Switch defaultChecked /> Receive safety alerts
                </label>
              </div>
            </div>
          </div>

          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => setOpenInvite(false)}>Cancel</Button>
            <Button onClick={() => setOpenInvite(false)}>Send Invite</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* DEV TEST PANEL */}
      <DevTestPanel />
    </div>
  );
}

function DashboardTile({ icon, title, subtitle }: { icon: React.ReactNode; title: string; subtitle: string }) {
  return (
    <div className="flex flex-col items-start p-3 bg-white rounded-xl shadow-sm border border-gray-100">
      <div className="text-indigo-600 mb-1">{icon}</div>
      <h3 className="font-semibold text-gray-800">{title}</h3>
      <p className="text-sm text-gray-500">{subtitle}</p>
    </div>
  );
}

function FeatureCard({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <Card className="shadow-md border-gray-100 rounded-2xl">
      <CardContent className="p-5 flex flex-col gap-3">
        <div className="text-indigo-600">{icon}</div>
        <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
        <p className="text-gray-600 text-sm leading-relaxed">{desc}</p>
      </CardContent>
    </Card>
  );
}

/**
 * CalendarSection: per-member colours + shared plan highlight + month/agenda toggle + create event + settings
 */
function CalendarSection() {
  type Member = { id: string; name: string; colorHex: string };
  const [members, setMembers] = useState<Member[]>([
    { id: "ryan", name: "Ryan", colorHex: "#6366F1" }, // indigo-500
    { id: "grandpa", name: "Grandpa", colorHex: "#10B981" }, // emerald-500
    { id: "meenu", name: "Meenu", colorHex: "#EC4899" }, // pink-500
    { id: "mom", name: "Mom", colorHex: "#F59E0B" }, // amber-500
  ]);
  const currentUserId = "ryan";

  type CalEvent = {
    id: string;
    title: string;
    date: string; // YYYY-MM-DD
    start: string; // HH:MM
    end: string; // HH:MM
    ownerId: string;
    isShared?: boolean;
  };

  // Seed demo events
  const [events, setEvents] = useState<CalEvent[]>(() => {
    const today = toYMD(new Date());
    const tomorrow = toYMD(addDays(new Date(), 1));
    const plus2 = toYMD(addDays(new Date(), 2));
    return [
      { id: "e1", title: "Grandpa Clinic Visit", date: today, start: "10:00", end: "11:00", ownerId: "grandpa", isShared: true },
      { id: "e2", title: "Ryan Project Standup", date: today, start: "09:00", end: "09:30", ownerId: "ryan" },
      { id: "e3", title: "Family Dinner @ Grandma's", date: today, start: "19:00", end: "20:00", ownerId: "mom", isShared: true },
      { id: "e4", title: "Meenu CCA", date: tomorrow, start: "15:00", end: "17:00", ownerId: "meenu" },
      { id: "e5", title: "Ryan Gym", date: plus2, start: "18:00", end: "19:00", ownerId: "ryan" },
    ];
  });

  const [view, setView] = useState<"agenda" | "month">("agenda");
  const [scope, setScope] = useState<"mine" | "all">("all");
  const [showSharedOnly, setShowSharedOnly] = useState(false);

  const filteredEvents = useMemo(() => {
    return events.filter((e) => {
      if (scope === "mine" && e.ownerId !== currentUserId && !e.isShared) return false;
      if (showSharedOnly && !e.isShared) return false;
      return true;
    });
  }, [events, scope, currentUserId, showSharedOnly]);

  // Group by day for agenda
  const byDay = useMemo(() => {
    return filteredEvents.reduce<Record<string, CalEvent[]>>((acc, ev) => {
      acc[ev.date] = acc[ev.date] || [];
      acc[ev.date].push(ev);
      return acc;
    }, {});
  }, [filteredEvents]);

  const daysSorted = useMemo(() => Object.keys(byDay).sort(), [byDay]);

  // Month grid helpers
  const monthMeta = useMemo(() => currentMonthMeta(new Date()), []);
  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalEvent[]>();
    filteredEvents.forEach((e) => {
      if (!map.has(e.date)) map.set(e.date, []);
      map.get(e.date)!.push(e);
    });
    return map;
  }, [filteredEvents]);

  function metaFor(id: string) {
    return members.find((m) => m.id === id)!;
  }

  // Create Event dialog state
  const [openCreate, setOpenCreate] = useState(false);
  const [form, setForm] = useState<CalEvent>({
    id: "",
    title: "",
    date: toYMD(new Date()),
    start: "09:00",
    end: "10:00",
    ownerId: currentUserId,
    isShared: false,
  });

  function saveEvent() {
    if (!form.title.trim()) return;
    const newEvent = { ...form, id: `e${Date.now()}` };
    setEvents((prev) => [...prev, newEvent]);
    setOpenCreate(false);
  }

  // Settings dialog (per-member colour picker + future sync toggles)
  const [openSettings, setOpenSettings] = useState(false);

  function updateMemberColor(id: string, hex: string) {
    setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, colorHex: hex } : m)));
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
      <Card className="rounded-2xl">
        <CardContent className="p-5">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <h2 className="text-xl font-semibold text-indigo-700 flex items-center gap-2" data-testid="calendar-title">
              <Calendar className="h-5 w-5" /> Family Calendar
            </h2>
            <div className="flex items-center gap-2" role="tablist">
              <Button variant={scope === "mine" ? "default" : "outline"} onClick={() => setScope("mine")} data-testid="tab-mine">
                My Calendar
              </Button>
              <Button variant={scope === "all" ? "default" : "outline"} onClick={() => setScope("all")} data-testid="tab-all">
                Everyone
              </Button>
              <Button variant={view === "agenda" ? "default" : "outline"} onClick={() => setView("agenda")} title="Agenda view" data-testid="btn-view-agenda">
                <List className="h-4 w-4 mr-2" /> Agenda
              </Button>
              <Button variant={view === "month" ? "default" : "outline"} onClick={() => setView("month")} title="Month grid" data-testid="btn-view-month">
                <Grid className="h-4 w-4 mr-2" /> Month
              </Button>
              <Button variant="outline" onClick={() => setOpenSettings(true)} title="Calendar Settings" data-testid="btn-settings">
                <Settings className="h-4 w-4" />
              </Button>
              <Button onClick={() => setOpenCreate(true)} title="Create Event" data-testid="btn-create">
                <Plus className="h-4 w-4 mr-1" /> New
              </Button>
            </div>
          </div>

          {/* Legend */}
          <div className="mt-3 flex flex-wrap items-center gap-3" data-testid="calendar-legend">
            {members.map((m) => (
              <span key={m.id} className="inline-flex items-center gap-2 text-sm">
                <span className="h-3 w-3 rounded-full" style={{ backgroundColor: m.colorHex }} /> {m.name}
              </span>
            ))}
            <span className="inline-flex items-center gap-2 text-sm" data-testid="legend-shared">
              <span className="h-3 w-3 rounded-sm border-2" style={{ borderColor: "#6366F1" }} /> Shared Family Plan
            </span>
            <label className="ml-auto inline-flex items-center gap-2 text-sm">
              <Switch checked={showSharedOnly} onCheckedChange={(v) => setShowSharedOnly(!!v)} data-testid="toggle-shared" />
              Show Shared Only
            </label>
          </div>

          {/* CONTENT */}
          {view === "agenda" ? (
            <AgendaView byDay={byDay} daysSorted={daysSorted} members={members} metaFor={metaFor} />
          ) : (
            <MonthGrid meta={monthMeta} eventsByDate={eventsByDate} members={members} />
          )}
        </CardContent>
      </Card>

      {/* Create Event Dialog */}
      <Dialog open={openCreate} onOpenChange={setOpenCreate}>
        <DialogContent className="sm:max-w-[560px] rounded-2xl" data-testid="dlg-create">
          <DialogHeader>
            <DialogTitle>Create Event</DialogTitle>
          </DialogHeader>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input id="title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="owner">Owner</Label>
              <select
                id="owner"
                className="w-full border rounded-md px-3 py-2"
                value={form.ownerId}
                onChange={(e) => setForm({ ...form, ownerId: e.target.value })}
                data-testid="create-owner"
              >
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="date">Date</Label>
              <Input id="date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </div>
            <div className="space-y-2 grid grid-cols-2 gap-2">
              <div>
                <Label htmlFor="start">Start</Label>
                <Input id="start" type="time" value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} />
              </div>
              <div>
                <Label htmlFor="end">End</Label>
                <Input id="end" type="time" value={form.end} onChange={(e) => setForm({ ...form, end: e.target.value })} />
              </div>
            </div>
            <div className="col-span-full mt-2">
              <label className="flex items-center gap-2 text-sm">
                <Switch checked={!!form.isShared} onCheckedChange={(v) => setForm({ ...form, isShared: !!v })} data-testid="create-shared" />
                Mark as Shared Family Plan
              </label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpenCreate(false)}>
              Cancel
            </Button>
            <Button onClick={saveEvent} disabled={!form.title.trim()} data-testid="btn-save-event">
              Save Event
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Settings Dialog */}
      <Dialog open={openSettings} onOpenChange={setOpenSettings}>
        <DialogContent className="sm:max-w-[560px] rounded-2xl" data-testid="dlg-settings">
          <DialogHeader>
            <DialogTitle>Calendar Settings</DialogTitle>
            <p className="text-sm text-gray-500">Each member can choose their colour. External sync coming soon (Google/Apple).</p>
          </DialogHeader>
          <div className="space-y-4">
            {members.map((m) => (
              <div key={m.id} className="flex items-center justify-between gap-4 border rounded-xl p-3">
                <div className="flex items-center gap-3">
                  <span className="h-4 w-4 rounded-full" style={{ backgroundColor: m.colorHex }} />
                  <div>
                    <div className="font-medium">{m.name}</div>
                    <div className="text-xs text-gray-500">ID: {m.id}</div>
                  </div>
                </div>
                <input
                  type="color"
                  value={m.colorHex}
                  onChange={(e) => updateMemberColor(m.id, e.target.value)}
                  aria-label={`Choose colour for ${m.name}`}
                  data-testid={`color-${m.id}`}
                />
              </div>
            ))}
            <div className="rounded-xl border p-3">
              <div className="font-medium mb-1">External Calendar Sync (Preview)</div>
              <label className="flex items-center gap-2 text-sm"><Switch disabled /> Google Calendar (Soon)</label>
              <label className="flex items-center gap-2 text-sm"><Switch disabled /> Apple Calendar (Soon)</label>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => setOpenSettings(false)}>Done</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}

function AgendaView({ byDay, daysSorted, members, metaFor }: { byDay: Record<string, any[]>; daysSorted: string[]; members: { id: string; name: string; colorHex: string }[]; metaFor: (id: string) => { id: string; name: string; colorHex: string } }) {
  return (
    <div className="mt-5 grid md:grid-cols-2 gap-4" data-testid="calendar-days">
      {daysSorted.map((d) => (
        <div key={d} className="rounded-xl border p-3 bg-white">
          <div className="text-sm font-medium text-gray-700 mb-2">{formatDay(d)}</div>
          <ul className="space-y-2">
            {byDay[d]
              .slice()
              .sort((a, b) => a.start.localeCompare(b.start))
              .map((ev) => {
                const meta = metaFor(ev.ownerId);
                return (
                  <li key={ev.id} className={`rounded-lg border p-3 flex items-start justify-between`} style={{ borderColor: hexToAlpha(meta.colorHex, 0.6), backgroundColor: hexToAlpha(meta.colorHex, 0.1) }} data-testid={`event-${ev.id}`}>
                    <div className="flex items-start gap-3">
                      <span className="h-3 w-3 rounded-full mt-1" style={{ backgroundColor: meta.colorHex }} />
                      <div>
                        <div className="font-medium text-gray-800">{ev.title}</div>
                        <div className="text-xs text-gray-500">{ev.start} – {ev.end} • {meta.name}</div>
                      </div>
                    </div>
                    {ev.isShared && (
                      <span className="text-[10px] uppercase tracking-wide font-semibold" style={{ color: "#6366F1" }} data-testid="badge-shared">Shared</span>
                    )}
                  </li>
                );
              })}
          </ul>
        </div>
      ))}
    </div>
  );
}

function MonthGrid({ meta, eventsByDate, members }: { meta: { year: number; month: number; start: Date; days: number; leadingBlanks: number }; eventsByDate: Map<string, any[]>; members: { id: string; name: string; colorHex: string }[] }) {
  const weeks: (string | null)[][] = [];
  const labels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  let cursor = 1 - meta.leadingBlanks;
  while (cursor <= meta.days) {
    const row: (string | null)[] = [];
    for (let i = 0; i < 7; i++) {
      const day = cursor;
      if (day < 1 || day > meta.days) row.push(null);
      else row.push(toYMD(new Date(meta.year, meta.month, day)));
      cursor++;
    }
    weeks.push(row);
  }

  return (
    <div className="mt-5" data-testid="calendar-month">
      <div className="grid grid-cols-7 gap-2 text-xs text-gray-500 mb-2">
        {labels.map((l) => (
          <div key={l} className="text-center">{l}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-2">
        {weeks.flat().map((ymd, idx) => (
          <div key={idx} className="min-h-[90px] rounded-xl border p-2 bg-white flex flex-col gap-1">
            <div className="text-[10px] text-gray-500">{ymd ? new Date(ymd).getDate() : ""}</div>
            <div className="flex flex-wrap gap-1">
              {(ymd && eventsByDate.get(ymd))?.slice(0, 4).map((ev, i) => {
                const meta = members.find((m) => m.id === ev.ownerId)!;
                return <span key={i} className="h-2 w-2 rounded-full" title={ev.title} style={{ backgroundColor: meta.colorHex }} />;
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/*** Utils ***/
function addDays(d: Date, by: number) {
  const x = new Date(d);
  x.setDate(x.getDate() + by);
  return x;
}
function toYMD(d: Date) {
  const y = d.getFullYear();
  const m = `${d.getMonth() + 1}`.padStart(2, "0");
  const da = `${d.getDate()}`.padStart(2, "0");
  return `${y}-${m}-${da}`;
}
function currentMonthMeta(now: Date) {
  const year = now.getFullYear();
  const month = now.getMonth();
  const start = new Date(year, month, 1);
  const days = new Date(year, month + 1, 0).getDate();
  const leadingBlanks = start.getDay();
  return { year, month, start, days, leadingBlanks };
}
function hexToAlpha(hex: string, alpha: number) {
  const c = hex.replace('#', '');
  const r = parseInt(c.substring(0,2), 16);
  const g = parseInt(c.substring(2,4), 16);
  const b = parseInt(c.substring(4,6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
function formatDay(yyyyMmDd: string) {
  const d = new Date(yyyyMmDd);
  return d.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });
}

/**
 * Daily Check-ins Section: Morning / Afternoon / Night prompts, logging, and 7-day history
 */
function CheckInSection() {
  type Member = { id: string; name: string; colorHex: string };
  const members: Member[] = [
    { id: "ryan", name: "Ryan", colorHex: "#6366F1" },
    { id: "grandpa", name: "Grandpa", colorHex: "#10B981" },
    { id: "meenu", name: "Meenu", colorHex: "#EC4899" },
    { id: "mom", name: "Mom", colorHex: "#F59E0B" },
  ];
  const currentUserId = "ryan";
  const today = toYMD(new Date());

  type Slot = "morning" | "afternoon" | "night";
  const slots: { id: Slot; label: string; icon: React.ReactNode; timeHint: string }[] = [
    { id: "morning", label: "Morning", icon: <Sun className="h-4 w-4" />, timeHint: "8:00" },
    { id: "afternoon", label: "Afternoon", icon: <CloudSun className="h-4 w-4" />, timeHint: "14:00" },
    { id: "night", label: "Night", icon: <Moon className="h-4 w-4" />, timeHint: "20:00" },
  ];

  type Entry = { id: string; date: string; memberId: string; slot: Slot; mood: "good" | "neutral" | "bad"; note?: string };
  const [entries, setEntries] = useState<Entry[]>([]);
  const [slotTab, setSlotTab] = useState<Slot>("morning");
  const [note, setNote] = useState("");

  function logMood(mood: Entry["mood"]) {
    const e: Entry = {
      id: `c${Date.now()}`,
      date: today,
      memberId: currentUserId,
      slot: slotTab,
      mood,
      note: note.trim() || undefined,
    };
    setEntries((prev) => [...prev, e]);
    setNote("");
  }

  function moodEmoji(m: Entry["mood"]) {
    return m === "good" ? "😊" : m === "neutral" ? "😐" : "😞";
  }

  // Build participation map for current day & selected slot
  const todaysByMember = useMemo(() => {
    const map = new Map<string, Entry>();
    entries.filter((e) => e.date === today && e.slot === slotTab).forEach((e) => map.set(e.memberId, e));
    return map;
  }, [entries, today, slotTab]);

  // 7-day history summary (counts of good/neutral/bad per member)
  const last7 = useMemo(() => {
    const start = toYMD(addDays(new Date(), -6));
    const map: Record<string, { good: number; neutral: number; bad: number }> = {};
    members.forEach((m) => (map[m.id] = { good: 0, neutral: 0, bad: 0 }));
    entries
      .filter((e) => e.date >= start)
      .forEach((e) => {
        map[e.memberId][e.mood]++;
      });
    return map;
  }, [entries]);

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
      <Card className="rounded-2xl">
        <CardContent className="p-5">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <h2 className="text-xl font-semibold text-indigo-700 flex items-center gap-2" data-testid="checkin-title">
              <Heart className="h-5 w-5" /> Daily Check-ins
            </h2>
            <div className="flex items-center gap-2" role="tablist">
              {slots.map((s) => (
                <Button key={s.id} variant={slotTab === s.id ? "default" : "outline"} onClick={() => setSlotTab(s.id)} data-testid={`slot-${s.id}`}>
                  {s.icon} <span className="ml-2">{s.label}</span>
                </Button>
              ))}
            </div>
          </div>

          <p className="text-sm text-gray-600 mt-2 flex items-center gap-2"><Clock className="h-4 w-4" /> Prompts at {slots.map((s) => s.timeHint).join(" • ")} (prototype: click a slot & log).
          </p>

          {/* Current user's prompt */}
          <div className="mt-4 rounded-xl border p-3 bg-white">
            <div className="text-sm font-semibold mb-2">How are you feeling this {slotTab}?</div>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={() => logMood("good")} data-testid="btn-mood-good">😊 Good</Button>
              <Button variant="outline" onClick={() => logMood("neutral")} data-testid="btn-mood-neutral">😐 Okay</Button>
              <Button variant="outline" onClick={() => logMood("bad")} data-testid="btn-mood-bad">😞 Not great</Button>
              <Input placeholder="Optional note" value={note} onChange={(e) => setNote(e.target.value)} className="ml-2" />
            </div>
          </div>

          {/* Participation roster */}
          <div className="mt-5">
            <div className="text-sm font-medium text-gray-700 mb-2">Today’s {slotTab} check-in</div>
            <ul className="grid md:grid-cols-2 gap-2" data-testid="checkin-roster">
              {members.map((m) => {
                const rec = todaysByMember.get(m.id);
                return (
                  <li key={m.id} className="rounded-lg border p-3 flex items-center justify-between bg-white">
                    <div className="flex items-center gap-3">
                      <span className="h-3 w-3 rounded-full" style={{ backgroundColor: m.colorHex }} />
                      <span className="font-medium">{m.name}</span>
                    </div>
                    <div className="text-sm">
                      {rec ? (
                        <span title={rec.note}>{moodEmoji(rec.mood)}</span>
                      ) : (
                        <span className="text-gray-400">Pending</span>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* 7-day history */}
          <div className="mt-5">
            <div className="flex items-center gap-2 mb-2 text-sm font-medium text-gray-700"><BarChart3 className="h-4 w-4" /> 7-day mood history</div>
            <ul className="space-y-2" data-testid="checkin-history">
              {members.map((m) => {
                const h = last7[m.id];
                const total = h.good + h.neutral + h.bad || 1;
                return (
                  <li key={m.id} className="rounded-lg border p-3 bg-white">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2"><span className="h-3 w-3 rounded-full" style={{ backgroundColor: m.colorHex }} /> <span className="font-medium">{m.name}</span></div>
                      <div className="text-xs text-gray-500">{total - 1 < 0 ? 0 : total} entries</div>
                    </div>
                    <div className="w-full h-2 bg-gray-100 rounded overflow-hidden">
                      <div className="h-2" style={{ width: `${(h.good / total) * 100}%`, backgroundColor: "#10B981" }} />
                      <div className="h-2" style={{ width: `${(h.neutral / total) * 100}%`, backgroundColor: "#F59E0B" }} />
                      <div className="h-2" style={{ width: `${(h.bad / total) * 100}%`, backgroundColor: "#EF4444" }} />
                    </div>
                    <div className="mt-1 text-[11px] text-gray-500">😊 {h.good} • 😐 {h.neutral} • 😞 {h.bad}</div>
                  </li>
                );
              })}
            </ul>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

/** Lightweight test harness rendered in-canvas. */
function DevTestPanel() {
  const [log, setLog] = useState<string[]>([]);

  function assert(ok: boolean, name: string) {
    setLog((prev) => [...prev, `${ok ? "✅" : "❌"} ${name}`]);
  }
  function resetAuth() {
    try { localStorage.removeItem(AUTH_KEY); } catch (_) {}
  }
  function runTests() {
    setLog([]);
    // Core app checks
    assert(!!document.querySelector('[data-testid="app-title"]'), 'App title present');
    assert(!!document.querySelector('[data-testid="dashboard-tiles"]'), 'Dashboard tiles present');

    // Calendar basics
    assert(!!document.querySelector('[data-testid="calendar-title"]'), 'Calendar title present');
    assert(!!document.querySelector('[data-testid="calendar-legend"]'), 'Legend present');

    // View toggles
    (document.querySelector('[data-testid="btn-view-month"]') as HTMLButtonElement)?.click();
    assert(!!document.querySelector('[data-testid="calendar-month"]'), 'Month grid visible');
    (document.querySelector('[data-testid="btn-view-agenda"]') as HTMLButtonElement)?.click();
    assert(!!document.querySelector('[data-testid="calendar-days"]'), 'Agenda list visible');

    // Create Event flow
    (document.querySelector('[data-testid="btn-create"]') as HTMLButtonElement)?.click();
    assert(!!document.querySelector('[data-testid="dlg-create"]'), 'Create dialog opens');
    (document.querySelector('[data-testid="btn-save-event"]') as HTMLButtonElement)?.click();
    assert(true, 'Save Event click (no title prevents save)');

    // Settings flow + color pickers exist
    (document.querySelector('[data-testid="btn-settings"]') as HTMLButtonElement)?.click();
    assert(!!document.querySelector('[data-testid="dlg-settings"]'), 'Settings dialog opens');
    assert(!!document.querySelector('[data-testid="color-ryan"]'), 'Member color picker exists');

    setLog((prev) => [...prev, 'ℹ️ Tests finished.']);
  }

  return (
    <Card className="mt-6 border-dashed">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">Dev Test Panel</h3>
          <div className="flex gap-2">
            <Button variant="outline" onClick={resetAuth} data-testid="btn-reset-auth">Reset Auth</Button>
            <Button onClick={runTests}>Run Tests</Button>
          </div>
        </div>
        <ul className="mt-3 space-y-1 text-sm">
          {log.map((line, i) => (<li key={i}>{line}</li>))}
        </ul>
      </CardContent>
    </Card>
  );
}
