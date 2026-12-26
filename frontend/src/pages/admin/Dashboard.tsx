import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import {
  Mail,
  CheckCircle,
  AlertCircle,
  Building2,
  RefreshCw,
  Inbox,
  UtensilsCrossed,
  Image as ImageIcon,
  FileText,
  FileEdit,
  Settings,
  Plus,
  ShoppingBag,
} from 'lucide-react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { AdminPage } from '../../components/ui/AdminPage';
import { StatCard } from '../../components/ui/StatCard';
import { Pill } from '../../components/ui/Pill';
import type { PillTone } from '../../components/ui/Pill';
import { SectionCard } from '../../components/ui/SectionCard';
import { EmptyState } from '../../components/ui/EmptyState';
import { SkeletonCards, SkeletonTable } from '../../components/ui/Skeleton';

interface Demande {
  id: number;
  reference: string;
  nom_complet: string;
  email: string;
  telephone: string;
  filiale?: number | null;
  filiale_nom?: string | null;
  type_demande: string;
  statut: string;
  created_at: string;
}

interface Filiale {
  id: number;
  nom: string;
  statut: string;
}

interface Commande {
  id: number;
  reference: string;
  nom_client: string;
  total_gnf: number;
  statut: string;
  statut_paiement?: string;
  created_at: string;
  items?: unknown[];
}

const demandeStatutTones: Record<string, PillTone> = {
  nouveau: 'blue',
  en_cours: 'amber',
  traite: 'emerald',
  archive: 'slate',
};

const demandeStatutLabels: Record<string, string> = {
  nouveau: 'Nouveau',
  en_cours: 'En cours',
  traite: 'Traité',
  archive: 'Archivé',
};

const commandeStatutTones: Record<string, PillTone> = {
  en_attente: 'amber',
  confirmee: 'blue',
  en_preparation: 'orange',
  en_livraison: 'sky',
  livree: 'emerald',
  annulee: 'slate',
};

const commandeStatutLabels: Record<string, string> = {
  en_attente: 'En attente',
  confirmee: 'Confirmée',
  en_preparation: 'En préparation',
  en_livraison: 'En livraison',
  livree: 'Livrée',
  annulee: 'Annulée',
};

export default function Dashboard() {
  const queryClient = useQueryClient();
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const { data, isLoading: loading } = useQuery({
    queryKey: ['dashboardData'],
    queryFn: async () => {
      const [demandesRes, filialesRes, statsRes, commandesRes] = await Promise.all([
        api.get('/api/v1/admin/demandes?limit=100'),
        api.get('/api/v1/admin/filiales'),
        api.get('/api/v1/admin/dashboard/stats'),
        api.get('/api/v1/admin/restauration/commandes').catch(() => null),
      ]);
      return { demandesRes, filialesRes, statsRes, commandesRes };
    },

  });

  const demandes = data?.demandesRes?.data?.success
    ? (Array.isArray(data.demandesRes.data.data) ? data.demandesRes.data.data : (data.demandesRes.data.data.items || []))
    : [];
  const filiales = data?.filialesRes?.data?.success ? data.filialesRes.data.data || [] : [];
  const stats = data?.statsRes?.data?.success ? data.statsRes.data.data : null;
  const commandes: Commande[] = data?.commandesRes?.data?.success
    ? (Array.isArray(data.commandesRes.data.data)
        ? data.commandesRes.data.data
        : data.commandesRes.data.data?.items || [])
    : [];

  const kpi = {
    total: stats?.total_demandes ?? demandes.length,
    // Comptage SQL exhaustif (le front n'affiche que les 100 dernières demandes)
    traite: stats?.total_traitees ?? demandes.filter((d: Demande) => d.statut === 'traite').length,
    nouveau: stats?.nouvelles_demandes ?? demandes.filter((d: Demande) => d.statut === 'nouveau').length,
    filialesActives: filiales.filter((f: Filiale) => f.statut === 'actif').length,
  };

  const handleStatusUpdate = async (id: number, newStatus: string) => {
    setUpdatingId(id);
    try {
      await api.put(`/api/v1/admin/demandes/${id}/status`, { status: newStatus });
      queryClient.invalidateQueries({ queryKey: ['dashboardData'] });
    } catch (err) {
      console.error('Erreur mise à jour statut:', err);
      toast.error('Échec de la mise à jour du statut');
    } finally {
      setUpdatingId(null);
    }
  };

  const cycleStatus = (demande: Demande) => {
    const order = ['nouveau', 'en_cours', 'traite', 'archive'];
    const idx = order.indexOf(demande.statut);
    const next = order[(idx + 1) % order.length];
    handleStatusUpdate(demande.id, next);
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const formatDateTime = (dateStr: string) => {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return `${date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })} ${date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`;
  };

  const formatGnf = (value: number | null | undefined) =>
    value == null ? '—' : `${new Intl.NumberFormat('fr-FR').format(value)} GNF`;

  const recentDemandes = [...demandes]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 10);

  const recentCommandes = [...commandes]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 5);

  const quickLinks = [
    { label: 'Produit', to: '/admin/menu/produits', icon: UtensilsCrossed },
    { label: 'Réalisation', to: '/admin/realisations', icon: ImageIcon },
    { label: 'Catalogue', to: '/admin/catalogues', icon: FileText },
    { label: 'Contenus', to: '/admin/pages', icon: FileEdit },
    { label: 'Paramètres', to: '/admin/settings', icon: Settings },
  ];

  const kpiCards = [
    {
      label: 'Total demandes',
      value: kpi.total,
      to: '/admin/demandes',
      icon: Mail,
      tone: 'blue' as const,
    },
    {
      label: 'Traitées',
      value: kpi.traite,
      to: '/admin/demandes',
      icon: CheckCircle,
      tone: 'emerald' as const,
    },
    {
      label: 'Nouvelles demandes',
      value: kpi.nouveau,
      to: '/admin/demandes',
      icon: AlertCircle,
      tone: 'amber' as const,
    },
    {
      label: 'Filiales actives',
      value: kpi.filialesActives,
      to: '/admin/filiales',
      icon: Building2,
      tone: 'gold' as const,
    },
  ];

  return (
    <AdminPage loading={loading} className="space-y-8">
      {loading ? (
        <>
          <SkeletonCards count={4} />
          <SkeletonTable rows={6} />
        </>
      ) : (
        <>
          {/* En-tête de page */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#cda434]/80">
                MACOF Holding
              </p>
              <h2 className="mt-1.5 text-2xl font-bold text-slate-100">Vue d'ensemble</h2>
              <p className="mt-1 text-sm text-slate-500">
                Suivez l'activité des demandes et de vos filiales en un coup d'œil.
              </p>
            </div>
            <button
              onClick={() => queryClient.invalidateQueries({ queryKey: ['dashboardData'] })}
              className="inline-flex w-fit items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-slate-300 transition-all duration-300 hover:border-[#cda434]/30 hover:bg-[#cda434]/10 hover:text-[#e0b83d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cda434]/40"
            >
              <RefreshCw className="h-4 w-4" />
              Actualiser
            </button>
          </div>

          {/* Cartes statistiques */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {kpiCards.map((card) => (
              <StatCard
                key={card.label}
                icon={card.icon}
                value={card.value}
                label={card.label}
                tone={card.tone}
                to={card.to}
              />
            ))}
          </div>

          {/* Accès rapides */}
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#cda434]/80">
              Accès rapides
            </span>
            {quickLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-xs font-medium text-slate-300 transition-all duration-300 hover:border-[#cda434]/30 hover:bg-[#cda434]/10 hover:text-[#e0b83d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cda434]/40"
                >
                  <Plus className="h-3.5 w-3.5 text-[#e0b83d]" />
                  <Icon className="h-4 w-4" />
                  {link.label}
                </Link>
              );
            })}
          </div>

          {/* Demandes récentes */}
          <SectionCard
            icon={Mail}
            title="Demandes récentes"
            hint="Cliquez sur un statut pour le faire évoluer"
            count={`${recentDemandes.length} sur ${demandes.length} demandes`}
          >
            <div className="overflow-x-auto scroll-thin">
              <table className="w-full text-left text-sm">
                <thead className="bg-white/[0.03] text-[11px] uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-6 py-3.5 font-medium">Réf.</th>
                    <th className="px-6 py-3.5 font-medium">Nom</th>
                    <th className="px-6 py-3.5 font-medium">Filiale</th>
                    <th className="px-6 py-3.5 font-medium">Statut</th>
                    <th className="px-6 py-3.5 font-medium">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentDemandes.map((d) => (
                    <tr
                      key={d.id}
                      className="border-b border-white/[0.04] transition-colors duration-150 last:border-0 hover:bg-white/[0.02]"
                    >
                      <td className="whitespace-nowrap px-6 py-4 font-mono text-xs text-[#e0b83d]">
                        {d.reference || `#${d.id}`}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 font-medium text-slate-200">
                        {d.nom_complet}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-slate-400">{d.filiale_nom || '—'}</td>
                      <td className="whitespace-nowrap px-6 py-4">
                        {updatingId === d.id ? (
                          <RefreshCw className="h-4 w-4 animate-spin text-slate-400" />
                        ) : (
                          <Pill
                            tone={demandeStatutTones[d.statut] ?? 'slate'}
                            label={demandeStatutLabels[d.statut] ?? d.statut}
                            onClick={() => cycleStatus(d)}
                            title="Cliquer pour changer le statut"
                          />
                        )}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-slate-500">
                        {formatDate(d.created_at)}
                      </td>
                    </tr>
                  ))}
                  {recentDemandes.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-16">
                        <div className="mx-auto flex max-w-xs flex-col items-center text-center">
                          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white/[0.04] ring-1 ring-white/[0.08]">
                            <Inbox className="h-6 w-6 text-slate-500" />
                          </div>
                          <p className="mt-4 text-sm font-medium text-slate-300">
                            Aucune demande reçue
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-slate-500">
                            Les nouvelles demandes de contact apparaîtront ici en temps réel.
                          </p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </SectionCard>

          {/* Dernières commandes */}
          <SectionCard
            icon={ShoppingBag}
            title="Dernières commandes"
            hint="Restauration SEBA, activité la plus récente"
            count={`${recentCommandes.length} sur ${commandes.length} commandes`}
            action={
              <Link
                to="/admin/commandes"
                className="inline-flex w-fit items-center gap-1 text-sm font-medium text-[#e0b83d] transition-colors duration-300 hover:text-[#cda434] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cda434]/40"
              >
                Voir tout
                <span aria-hidden="true">→</span>
              </Link>
            }
          >
            <div className="overflow-x-auto scroll-thin">
              <table className="w-full text-left text-sm">
                <thead className="bg-white/[0.03] text-[11px] uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-6 py-3.5 font-medium">Date</th>
                    <th className="px-6 py-3.5 font-medium">Réf.</th>
                    <th className="px-6 py-3.5 font-medium">Client</th>
                    <th className="px-6 py-3.5 font-medium">Montant</th>
                    <th className="px-6 py-3.5 font-medium">Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {recentCommandes.map((c) => (
                    <tr
                      key={c.id}
                      className="border-b border-white/[0.04] transition-colors duration-150 last:border-0 hover:bg-white/[0.02]"
                    >
                      <td className="whitespace-nowrap px-6 py-4 text-slate-500">
                        {formatDateTime(c.created_at)}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 font-mono text-xs text-[#e0b83d]">
                        {c.reference || `#${c.id}`}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 font-medium text-slate-200">
                        {c.nom_client || '—'}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-slate-300">
                        {formatGnf(c.total_gnf)}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <Pill
                          tone={commandeStatutTones[c.statut] ?? 'slate'}
                          label={commandeStatutLabels[c.statut] ?? c.statut}
                        />
                      </td>
                    </tr>
                  ))}
                  {recentCommandes.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-10">
                        <EmptyState
                          icon={ShoppingBag}
                          title="Aucune commande enregistrée pour le moment."
                        />
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </SectionCard>
        </>
      )}
    </AdminPage>
  );
}
