import { useEffect, useMemo, useState } from 'react';
import {
  Banknote,
  CalendarDays,
  ChevronDown,
  ClipboardList,
  Clock,
  Eye,
  ImageOff,
  MapPin,
  MessageCircle,
  Phone,
  RefreshCw,
  Search,
  Trash2,
  Truck,
  User,
} from 'lucide-react';
import { api } from '../../lib/api';
import { AdminPage } from '../../components/ui/AdminPage';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { Modal } from '../../components/ui/Modal';
import { StatCard } from '../../components/ui/StatCard';
import { Pill } from '../../components/ui/Pill';
import type { PillTone } from '../../components/ui/Pill';
import { Pagination } from '../../components/ui/Pagination';
import { EmptyState } from '../../components/ui/EmptyState';
import { inputClass, btnGhost } from '../../components/ui/AdminInput';

type OrderItem = {
  nom: string;
  image_url?: string;
  quantite: number;
};

type Order = {
  id: number;
  reference: string;
  nom_client: string;
  telephone: string;
  quartier: string;
  ville: string;
  adresse_livraison?: string;
  total_gnf: number;
  acompte_gnf: number;
  reste_gnf: number;
  statut: string;
  statut_paiement: string;
  created_at: string;
  mode_paiement?: string;
  items?: OrderItem[];
};

type PillConf = { label: string; pill: string; dot: string };

const ORDER_STATUSES: Record<string, PillConf> = {
  en_attente: {
    label: 'En attente',
    pill: 'border-amber-500/20 bg-amber-500/10 text-amber-400',
    dot: 'bg-amber-400',
  },
  confirmee: {
    label: 'Confirmée',
    pill: 'border-blue-500/20 bg-blue-500/10 text-blue-400',
    dot: 'bg-blue-400',
  },
  en_preparation: {
    label: 'En préparation',
    pill: 'border-orange-500/20 bg-orange-500/10 text-orange-400',
    dot: 'bg-orange-400',
  },
  en_livraison: {
    label: 'En livraison',
    pill: 'border-sky-500/20 bg-sky-500/10 text-sky-400',
    dot: 'bg-sky-400',
  },
  livree: {
    label: 'Livrée',
    pill: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400',
    dot: 'bg-emerald-400',
  },
  annulee: {
    label: 'Annulée',
    pill: 'border-slate-500/20 bg-slate-500/10 text-slate-400',
    dot: 'bg-slate-400',
  },
};

const PAYMENT_STATUSES: Record<string, PillConf> = {
  a_payer: {
    label: 'À payer',
    pill: 'border-slate-500/20 bg-slate-500/10 text-slate-400',
    dot: 'bg-slate-400',
  },
  en_attente: {
    label: 'En cours',
    pill: 'border-amber-500/20 bg-amber-500/10 text-amber-400',
    dot: 'bg-amber-400',
  },
  partiel: {
    label: 'Partiel',
    pill: 'border-purple-500/20 bg-purple-500/10 text-purple-400',
    dot: 'bg-purple-400',
  },
  paye: {
    label: 'Payé',
    pill: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400',
    dot: 'bg-emerald-400',
  },
  echec: {
    label: 'Échec',
    pill: 'border-red-500/20 bg-red-500/10 text-red-400',
    dot: 'bg-red-400',
  },
};

const ORDER_STATUS_TONES: Record<string, PillTone> = {
  en_attente: 'amber',
  confirmee: 'blue',
  en_preparation: 'orange',
  en_livraison: 'sky',
  livree: 'emerald',
  annulee: 'slate',
};

const PAYMENT_STATUS_TONES: Record<string, PillTone> = {
  a_payer: 'slate',
  en_attente: 'amber',
  partiel: 'purple',
  paye: 'emerald',
  echec: 'red',
};

const pillConf = (map: Record<string, PillConf>, value: string): PillConf =>
  map[value] || { label: value, pill: 'border-slate-500/20 bg-slate-500/10 text-slate-400', dot: 'bg-slate-400' };

const ITEMS_PER_PAGE = 10;

const formatMoney = (value: number) => `${(value ?? 0).toLocaleString('fr-FR')} GNF`;

const formatDate = (dateStr: string) => {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return '—';
  const day = date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
  const time = date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  return `${day}, ${time}`;
};

const formatFullDate = (dateStr: string) => {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return '—';
  const day = date.toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const time = date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  return `${day} à ${time}`;
};

const waLink = (telephone: string) => `https://wa.me/${(telephone || '').replace(/[\s+]/g, '')}`;

function Thumb({ src, alt, size = 40 }: { src?: string; alt: string; size?: number }) {
  const [broken, setBroken] = useState(false);
  const style = { width: size, height: size };
  if (!src || broken) {
    return (
      <div
        style={style}
        className="flex items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-slate-600"
      >
        <ImageOff size={size * 0.45} />
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      style={style}
      onError={() => setBroken(true)}
      className="rounded-lg object-cover"
    />
  );
}

/**
 * Pill cliquable : rendu visuel canonique (Pill) + `<select>` natif invisible
 * superposé (robuste et accessible). Le changement appelle `onChange` (updateOrder).
 */
function PillSelect({
  value,
  options,
  tones,
  onChange,
  title,
}: {
  value: string;
  options: Record<string, PillConf>;
  tones: Record<string, PillTone>;
  onChange: (value: string) => void;
  title: string;
}) {
  const label = pillConf(options, value).label;
  return (
    <span className="relative inline-flex" title={title}>
      <Pill
        tone={tones[value] ?? 'slate'}
        label={label}
        className="cursor-pointer pr-5 hover:brightness-125"
      />
      <ChevronDown className="pointer-events-none absolute right-1.5 top-1/2 h-3 w-3 -translate-y-1/2 opacity-60" />
      <select
        aria-label={title}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="absolute inset-0 h-full w-full cursor-pointer appearance-none rounded-full border-0 bg-transparent text-transparent opacity-0 focus:outline-none"
      >
        {Object.entries(options).map(([key, option]) => (
          <option key={key} value={key} className="bg-[#0e1626] text-slate-200">
            {option.label}
          </option>
        ))}
      </select>
    </span>
  );
}

function OrderItemsPreview({ items }: { items?: OrderItem[] }) {
  if (!items || items.length === 0) {
    return <span className="text-slate-600">—</span>;
  }
  const shown = items.slice(0, 3);
  const extra = items.length - shown.length;
  return (
    <div className="flex items-center gap-3 min-w-56">
      <div className="flex items-center -space-x-2 shrink-0">
        {shown.map((item, i) => (
          <div key={i} className="rounded-lg ring-2 ring-[#0b1220]" title={`${item.nom} × ${item.quantite}`}>
            <Thumb src={item.image_url} alt={item.nom} />
          </div>
        ))}
        {extra > 0 && (
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-xs text-slate-400 ring-2 ring-[#0b1220]">
            +{extra}
          </div>
        )}
      </div>
      <div className="min-w-0 space-y-1">
        {shown.map((item, i) => (
          <div
            key={`${item.nom}-${i}`}
            className="truncate text-slate-200"
            title={`${item.nom} × ${item.quantite}`}
          >
            {item.nom} <span className="text-slate-400">× {item.quantite}</span>
          </div>
        ))}
        {extra > 0 && <div className="text-xs text-slate-400">+ {extra} autre(s)</div>}
      </div>
    </div>
  );
}

export default function CommandesManager() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [page, setPage] = useState(1);

  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [orderToDelete, setOrderToDelete] = useState<number | null>(null);

  const load = async (): Promise<Order[]> => {
    const response = await api.get('/api/v1/admin/restauration/commandes');
    const data = response.data.data || [];
    setOrders(data);
    return data;
  };

  useEffect(() => {
    load().catch(() => setOrders([])).finally(() => setLoading(false));
  }, []);

  const refresh = () => {
    // Recharge en tâche de fond : le contenu affiché reste visible pendant le refresh
    load().catch(() => setOrders([]));
  };

  const updateOrder = async (id: number, field: 'statut' | 'statut_paiement', value: string) => {
    try {
      await api.put(`/api/v1/admin/restauration/commandes/${id}/${field === 'statut' ? 'statut' : 'paiement'}`, {
        [field]: value,
      });
    } finally {
      // Recharge même en cas d'échec pour resynchroniser les selects contrôlés
      await load().catch(() => undefined);
    }
  };

  const confirmRemoveOrder = async () => {
    if (!orderToDelete) return;
    try {
      await api.delete(`/api/v1/admin/restauration/commandes/${orderToDelete}`);
      setOrderToDelete(null);
      await load();
    } catch {
      // Toast déjà affiché par l'intercepteur — on laisse la modale ouverte
    }
  };

  const selectedOrder = selectedId === null ? null : orders.find((o) => o.id === selectedId) ?? null;

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== 'all' && order.statut !== statusFilter) return false;
      if (paymentFilter !== 'all' && order.statut_paiement !== paymentFilter) return false;
      if (!q) return true;
      return (
        order.reference?.toLowerCase().includes(q) ||
        order.nom_client?.toLowerCase().includes(q) ||
        order.telephone?.toLowerCase().includes(q)
      );
    });
  }, [orders, search, statusFilter, paymentFilter]);

  // Pagination client — retour en page 1 dès que les filtres changent
  useEffect(() => {
    setPage(1);
  }, [search, statusFilter, paymentFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / ITEMS_PER_PAGE));
  const paginatedOrders = filteredOrders.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  const isToday = (dateStr: string) => {
    if (!dateStr) return false;
    const date = new Date(dateStr);
    return !Number.isNaN(date.getTime()) && date.toDateString() === new Date().toDateString();
  };

  const todayOrders = useMemo(() => orders.filter((o) => isToday(o.created_at)), [orders]);

  const stats = [
    {
      label: "Aujourd'hui",
      value: String(todayOrders.length),
      icon: CalendarDays,
      tone: 'blue' as const,
    },
    {
      label: 'En attente',
      value: String(orders.filter((o) => o.statut === 'en_attente').length),
      icon: Clock,
      tone: 'amber' as const,
    },
    {
      label: 'En livraison',
      value: String(orders.filter((o) => o.statut === 'en_livraison').length),
      icon: Truck,
      tone: 'gold' as const,
    },
    {
      label: 'CA du jour',
      value: formatMoney(todayOrders.filter((o) => o.statut !== 'annulee').reduce((sum, o) => sum + (o.total_gnf || 0), 0)),
      icon: Banknote,
      tone: 'emerald' as const,
    },
  ];

  const selectClasses = `${inputClass} cursor-pointer appearance-none pl-10 pr-9`;

  return (
    <AdminPage loading={loading}>
      <div className="space-y-8">
        {/* En-tête */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#cda434]/80">
              Restauration SEBA
            </p>
            <h2 className="mt-1.5 text-2xl font-bold text-slate-100">Commandes</h2>
            <p className="mt-1 text-sm text-slate-500">
              Livraison, paiement et suivi opérationnel des commandes du menu.
            </p>
          </div>
          <button
            onClick={refresh}
            className="inline-flex w-fit items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-slate-300 transition-all duration-300 hover:border-[#cda434]/30 hover:bg-[#cda434]/10 hover:text-[#e0b83d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cda434]/40"
          >
            <RefreshCw className="h-4 w-4" />
            Actualiser
          </button>
        </div>

        {/* Cartes de synthèse */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((card) => (
            <StatCard
              key={card.label}
              icon={card.icon}
              value={
                <span className={card.value.length > 12 ? 'text-2xl' : undefined}>{card.value}</span>
              }
              label={card.label}
              tone={card.tone}
            />
          ))}
        </div>

        {/* Filtres */}
        <section className="rounded-2xl border border-white/[0.06] bg-slate-900/60 p-5 backdrop-blur">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-[220px] flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Rechercher (référence, nom, téléphone)…"
                className={`${inputClass} pl-10`}
              />
            </div>
            <div className="relative">
              <ClipboardList className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filtrer par statut"
                className={selectClasses}
              >
                <option value="all" className="bg-[#0e1626] text-slate-200">Tous les statuts</option>
                {Object.entries(ORDER_STATUSES).map(([key, conf]) => (
                  <option key={key} value={key} className="bg-[#0e1626] text-slate-200">
                    {conf.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            </div>
            <div className="relative">
              <Banknote className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <select
                value={paymentFilter}
                onChange={(e) => setPaymentFilter(e.target.value)}
                aria-label="Filtrer par paiement"
                className={selectClasses}
              >
                <option value="all" className="bg-[#0e1626] text-slate-200">Tous les paiements</option>
                {Object.entries(PAYMENT_STATUSES).map(([key, conf]) => (
                  <option key={key} value={key} className="bg-[#0e1626] text-slate-200">
                    {conf.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            </div>
          </div>
        </section>

        {/* Table des commandes */}
        <section className="overflow-hidden rounded-2xl border border-white/[0.06] bg-slate-900/60 backdrop-blur">
          <div className="flex flex-col gap-3 border-b border-white/[0.06] px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-base font-semibold text-slate-100">Commandes reçues</h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Cliquez sur un statut ou un paiement pour le faire évoluer.
              </p>
            </div>
            <span className="inline-flex w-fit items-center rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs font-medium text-slate-400">
              {filteredOrders.length} sur {orders.length} commande{orders.length > 1 ? 's' : ''}
            </span>
          </div>

          <div className="overflow-x-auto scroll-thin">
            <table className="w-full text-left text-sm">
              <thead className="bg-white/[0.03] text-[11px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3.5 font-medium">Date</th>
                  <th className="px-6 py-3.5 font-medium">Client</th>
                  <th className="px-6 py-3.5 font-medium">Articles</th>
                  <th className="px-6 py-3.5 font-medium">Livraison</th>
                  <th className="px-6 py-3.5 font-medium">Montant</th>
                  <th className="px-6 py-3.5 font-medium">Statut</th>
                  <th className="px-6 py-3.5 font-medium">Paiement</th>
                  <th className="px-6 py-3.5 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedOrders.map((order) => {
                  const deletable = order.statut === 'livree' && order.statut_paiement === 'paye';
                  return (
                    <tr key={order.id} className="border-b border-white/[0.04] transition-colors duration-300 hover:bg-white/[0.02]">
                      <td className="px-6 py-4">
                        <div className="whitespace-nowrap text-slate-400">{formatDate(order.created_at)}</div>
                        <div className="mt-0.5 font-mono text-xs text-[#e0b83d]">{order.reference}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-medium text-slate-200">{order.nom_client}</div>
                        <a
                          href={`tel:${order.telephone}`}
                          className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-slate-400 transition-colors duration-300 hover:text-[#e0b83d]"
                        >
                          <Phone className="h-3 w-3" />
                          {order.telephone}
                        </a>
                      </td>
                      <td className="px-6 py-4">
                        <OrderItemsPreview items={order.items} />
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-slate-300">{order.quartier}</div>
                        <div className="mt-0.5 text-xs text-slate-400">{order.ville}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="whitespace-nowrap font-semibold text-slate-100">
                          {formatMoney(order.total_gnf)}
                        </div>
                        <div className="mt-0.5 whitespace-nowrap text-xs text-slate-400">
                          Acompte {formatMoney(order.acompte_gnf)} · Reste {formatMoney(order.reste_gnf)}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <PillSelect
                          value={order.statut}
                          options={ORDER_STATUSES}
                          tones={ORDER_STATUS_TONES}
                          onChange={(value) => updateOrder(order.id, 'statut', value)}
                          title="Changer le statut de la commande"
                        />
                      </td>
                      <td className="px-6 py-4">
                        <PillSelect
                          value={order.statut_paiement}
                          options={PAYMENT_STATUSES}
                          tones={PAYMENT_STATUS_TONES}
                          onChange={(value) => updateOrder(order.id, 'statut_paiement', value)}
                          title="Changer le statut du paiement"
                        />
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedId(order.id)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-300 transition-all duration-300 hover:border-[#cda434]/30 hover:bg-[#cda434]/10 hover:text-[#e0b83d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cda434]/40"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Détails
                          </button>
                          {deletable ? (
                            <button
                              type="button"
                              onClick={() => setOrderToDelete(order.id)}
                              title="Supprimer la commande"
                              className="inline-flex items-center justify-center rounded-lg p-2 text-slate-400 transition-colors duration-150 hover:bg-red-500/10 hover:text-red-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cda434]/40"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled
                              title="Suppression possible uniquement lorsque la commande est livrée et payée"
                              className="inline-flex items-center justify-center rounded-lg p-2 text-slate-500/60 transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filteredOrders.length === 0 && !loading && (
                  <tr>
                    <td colSpan={8} className="px-6 py-16">
                      <EmptyState
                        icon={ClipboardList}
                        title={orders.length === 0 ? 'Aucune commande' : 'Aucun résultat'}
                        hint={
                          orders.length === 0
                            ? 'Les commandes passées sur le menu SEBA apparaîtront ici dès leur réception.'
                            : 'Aucune commande ne correspond à votre recherche ou à vos filtres.'
                        }
                      />
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination client */}
          {filteredOrders.length > 0 && (
            <Pagination page={page} totalPages={totalPages} onChange={setPage} />
          )}
        </section>
      </div>

      {/* Modale détail commande */}
      {selectedOrder && (
        <Modal
          open
          onClose={() => setSelectedId(null)}
          title="Détail de la commande"
          size="xl"
          footer={
            <>
              <div className="mr-auto flex items-center gap-3">
                <label
                  htmlFor="order-status-select"
                  className="text-xs font-medium uppercase tracking-wider text-slate-400"
                >
                  Changer le statut
                </label>
                <div className="relative">
                  <select
                    id="order-status-select"
                    value={selectedOrder.statut}
                    onChange={(e) => updateOrder(selectedOrder.id, 'statut', e.target.value)}
                    className="appearance-none rounded-xl border border-white/10 bg-white/[0.04] py-2 pl-4 pr-9 text-sm font-medium text-slate-200 transition-all duration-300 focus:border-[#cda434]/50 focus:outline-none focus:ring-2 focus:ring-[#cda434]/20"
                  >
                    {Object.entries(ORDER_STATUSES).map(([key, conf]) => (
                      <option key={key} value={key} className="bg-[#0e1626] text-slate-200">
                        {conf.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                </div>
              </div>
              <a
                href={`tel:${selectedOrder.telephone}`}
                className={`${btnGhost} inline-flex items-center gap-2`}
              >
                <Phone className="h-4 w-4" />
                Appeler
              </a>
              <a
                href={waLink(selectedOrder.telephone)}
                target="_blank"
                rel="noreferrer"
                className={`${btnGhost} inline-flex items-center gap-2`}
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp
              </a>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                className={btnGhost}
              >
                Fermer
              </button>
            </>
          }
        >
          <div className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-mono text-lg font-bold text-[#e0b83d]">{selectedOrder.reference}</p>
                <p className="mt-1 text-xs capitalize text-slate-400">
                  {formatFullDate(selectedOrder.created_at)}
                </p>
              </div>
              <Pill
                tone={ORDER_STATUS_TONES[selectedOrder.statut] ?? 'slate'}
                label={pillConf(ORDER_STATUSES, selectedOrder.statut).label}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
                <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <User className="h-3.5 w-3.5" />
                  Client
                </p>
                <p className="mt-2.5 text-sm font-medium text-slate-200">{selectedOrder.nom_client}</p>
                <p className="mt-1.5 text-xs text-slate-400">{selectedOrder.telephone}</p>
              </div>
              <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
                <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <MapPin className="h-3.5 w-3.5" />
                  Livraison
                </p>
                {selectedOrder.adresse_livraison ? (
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-200">
                    {selectedOrder.adresse_livraison}
                  </p>
                ) : (
                  <p className="mt-2.5 text-sm text-slate-600">Adresse non renseignée</p>
                )}
                <p className="mt-1.5 text-xs text-slate-400">{selectedOrder.quartier}</p>
                <p className="text-xs text-slate-400">{selectedOrder.ville}</p>
              </div>
            </div>

            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Articles</p>
              {selectedOrder.items && selectedOrder.items.length > 0 ? (
                <ul className="mt-1 divide-y divide-white/[0.04]">
                  {selectedOrder.items.map((item, i) => (
                    <li key={`${item.nom}-${i}`} className="flex items-center gap-3 py-2.5">
                      <Thumb src={item.image_url} alt={item.nom} size={36} />
                      <span className="min-w-0 flex-1 truncate text-sm text-slate-200">{item.nom}</span>
                      <span className="text-xs font-medium text-slate-400">× {item.quantite}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-slate-600">Aucun article renseigné.</p>
              )}
            </div>

            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Montants</p>
              <dl className="mt-2 space-y-2.5 text-sm">
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-slate-400">Total</dt>
                  <dd className="font-medium text-slate-200">{formatMoney(selectedOrder.total_gnf)}</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-slate-400">Acompte</dt>
                  <dd className="font-medium text-slate-200">{formatMoney(selectedOrder.acompte_gnf)}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 border-t border-white/[0.06] pt-2.5">
                  <dt className="text-slate-400">Reste à payer</dt>
                  <dd
                    className={`font-semibold ${
                      selectedOrder.reste_gnf > 0 ? 'text-[#e0b83d]' : 'text-emerald-400'
                    }`}
                  >
                    {formatMoney(selectedOrder.reste_gnf)}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </Modal>
      )}

      <ConfirmDialog
        isOpen={orderToDelete !== null}
        title="Supprimer la commande"
        message="Êtes-vous sûr de vouloir supprimer cette commande ? Cette action est irréversible."
        confirmText="Supprimer"
        isDangerous
        onConfirm={confirmRemoveOrder}
        onCancel={() => setOrderToDelete(null)}
      />
    </AdminPage>
  );
}
